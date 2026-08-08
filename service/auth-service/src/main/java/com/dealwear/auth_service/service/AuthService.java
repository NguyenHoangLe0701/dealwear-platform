package com.dealwear.auth_service.service;

import com.dealwear.auth_service.dto.*;
import com.dealwear.auth_service.entity.*;
import com.dealwear.common_lib.exception.AuthErrorCode;
import com.dealwear.auth_service.repository.*;
import com.dealwear.auth_service.security.CustomUserDetails;
import com.dealwear.auth_service.security.JwtService;
import com.dealwear.auth_service.mapper.AuthMapper;
import com.dealwear.common_lib.exception.AppException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Propagation;


import io.hypersistence.tsid.TSID;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.redis.core.StringRedisTemplate;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private static final String MFA_TYPE_EMAIL = "EMAIL";

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final UserSessionRepository userSessionRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthMapper authMapper;
    private final DeviceService deviceService;
    private final Optional<SessionRedisService> sessionRedisService;
    private final OtpService otpService;
    private final MfaService mfaService;
    private final EncryptionService encryptionService;
    private final StringRedisTemplate redisTemplate;
    private AuthService self;

    @org.springframework.beans.factory.annotation.Autowired
    public void setSelf(@org.springframework.context.annotation.Lazy AuthService self) {
        this.self = self;
    }

    @Value("${jwt.expiration}")
    private long jwtExpiration;

    @Value("${jwt.refresh.expiration}")
    private long refreshExpiration;

    @Transactional
    public void markUserOffline(String email) {
        userRepository.findByEmail(email).ifPresent(user -> 
            userRepository.updateLastActiveAtDirectly(user.getId(), java.time.LocalDateTime.now(java.time.ZoneId.systemDefault()).minusMinutes(3))
        );
    }

    @Transactional
    public AuthResponse register(AuthRequest request) {
        if (com.dealwear.auth_service.controller.SystemSettingsController.isMaintenanceActive()) {
            throw new AppException(AuthErrorCode.SYSTEM_ERROR, "Hệ thống đang bảo trì định kỳ. Vui lòng quay lại sau.");
        }
        validateEmailNotTaken(request.getEmail());

        // Validate OTP
        if (request.getOtp() == null || request.getOtp().isBlank()) {
            throw new AppException(AuthErrorCode.INVALID_OTP);
        }
        otpService.verifyOtp(request.getEmail(), request.getOtp());

        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role("USER")
                .fullName(request.getName())
                .phoneNumber(request.getPhone())
                .build();
        
        userRepository.save(user);
        return self.buildAuthResponse(user, TSID.fast().toString());
    }

    @Transactional
    public AuthResponse login(AuthRequest request, String ipAddress, String userAgent) {
        String lockKey = "AUTH:LOCKOUT:" + request.getEmail();
        String failKey = "AUTH:FAIL:" + request.getEmail();

        checkLockout(lockKey);

        User user = userRepository.findByEmail(request.getEmail()).orElse(null);

        if (user == null || !passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            handleFailedLogin(failKey, lockKey);
        }

        validateUserStatus(user);

        redisTemplate.delete(failKey);

        if (user.isMfaEnabled()) {
            return processMfaLogin(user);
        }

        String sessionId = TSID.fast().toString();
        self.recordSession(user, ipAddress, userAgent, sessionId);
        
        return self.buildAuthResponse(user, sessionId);
    }

    private void checkLockout(String lockKey) {
        if (Boolean.TRUE.equals(redisTemplate.hasKey(lockKey))) {
            throw new AppException(AuthErrorCode.ACCOUNT_LOCKED, "Tài khoản bị khoá tạm thời do nhập sai nhiều lần. Vui lòng thử lại sau 15 phút.");
        }
    }

    private void handleFailedLogin(String failKey, String lockKey) {
        Long fails = redisTemplate.opsForValue().increment(failKey);
        if (fails != null && fails == 1) {
            redisTemplate.expire(failKey, java.time.Duration.ofMinutes(15));
        }
        if (fails != null && fails >= 5) {
            redisTemplate.opsForValue().set(lockKey, "LOCKED", java.time.Duration.ofMinutes(15));
            redisTemplate.delete(failKey);
            throw new AppException(AuthErrorCode.ACCOUNT_LOCKED, "Nhập sai quá 5 lần. Tài khoản bị khoá tạm thời 15 phút.");
        }
        throw new AppException(AuthErrorCode.INVALID_CREDENTIALS);
    }

    private void validateUserStatus(User user) {
        if (user == null) {
            return;
        }

        boolean isAdmin = user.getRole() != null && (
            "ADMIN".equalsIgnoreCase(user.getRole()) || 
            "ROLE_ADMIN".equalsIgnoreCase(user.getRole())
        );

        if (com.dealwear.auth_service.controller.SystemSettingsController.isMaintenanceActive() && !isAdmin) {
            throw new AppException(AuthErrorCode.SYSTEM_ERROR, "Hệ thống đang bảo trì định kỳ. Vui lòng quay lại sau.");
        }

        if ("SUSPENDED".equalsIgnoreCase(user.getStatus())) {
            throw new AppException(AuthErrorCode.ACCOUNT_LOCKED);
        }
        
        if ("DELETED".equalsIgnoreCase(user.getStatus())) {
            throw new AppException(AuthErrorCode.ACCOUNT_DELETED);
        }
    }

    private AuthResponse processMfaLogin(User user) {
        String tempSessionId = "TEMP_MFA_" + TSID.fast().toString();
        CustomUserDetails tempDetails = new CustomUserDetails(user);
        String tempToken = jwtService.generateToken(tempDetails, tempSessionId);

        if (MFA_TYPE_EMAIL.equals(user.getMfaType())) {
            otpService.generateAndSendOtp(user.getEmail(), "Mã xác thực 2 bước (2FA) DealWear");
        }

        return AuthResponse.builder()
                .requiresMfa(true)
                .mfaType(user.getMfaType())
                .tempToken(tempToken)
                .build();
    }

    public void verifyPassword(String email, String password) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(AuthErrorCode.NOT_FOUND));
        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new AppException(AuthErrorCode.INVALID_CREDENTIALS);
        }
    }

    @Transactional
    public AuthResponse verifyMfa(MfaVerifyRequest request, String ipAddress, String userAgent) {
        String email = jwtService.extractUsername(request.getTempToken());
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(AuthErrorCode.NOT_FOUND));

        if (MFA_TYPE_EMAIL.equals(user.getMfaType())) {
            otpService.verifyOtp(user.getEmail(), request.getCode());
        } else if ("APP".equals(user.getMfaType())) {
            String decryptedSecret = encryptionService.decrypt(user.getMfaSecret());
            if (!mfaService.verifyTotpCode(decryptedSecret, request.getCode())) {
                throw new AppException(AuthErrorCode.INVALID_OTP);
            }
        } else {
            throw new AppException(AuthErrorCode.INVALID_OTP);
        }

        String sessionId = TSID.fast().toString();
        self.recordSession(user, ipAddress, userAgent, sessionId);
        
        return self.buildAuthResponse(user, sessionId);
    }

    @Transactional
    public MfaSetupResponse setupMfaApp(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(AuthErrorCode.NOT_FOUND));
        
        String secret = mfaService.generateSecret();
        String qrCodeUri = mfaService.generateQrCodeImageUri(secret, user.getEmail());
        
        return MfaSetupResponse.builder()
                .secret(secret)
                .qrCodeImageUri(qrCodeUri)
                .build();
    }

    public void setupMfaEmail(String email) {
        otpService.generateAndSendOtp(email, "Xác thực cài đặt 2FA - DealWear");
    }

    @Transactional
    public void enableMfa(String email, MfaEnableRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(AuthErrorCode.NOT_FOUND));
        
        if (MFA_TYPE_EMAIL.equals(request.getType())) {
            if (request.getCode() == null || request.getCode().isBlank()) {
                throw new AppException(AuthErrorCode.INVALID_OTP);
            }
            otpService.verifyOtp(email, request.getCode());
            user.setMfaEnabled(true);
            user.setMfaType(MFA_TYPE_EMAIL);
        } else if ("APP".equals(request.getType())) {
            if (!mfaService.verifyTotpCode(request.getSecret(), request.getCode())) {
                throw new AppException(AuthErrorCode.INVALID_OTP);
            }
            user.setMfaEnabled(true);
            user.setMfaType("APP");
            user.setMfaSecret(encryptionService.encrypt(request.getSecret())); // Mã hoá trước khi lưu
        }
        userRepository.save(user);
    }

    @Transactional
    public void disableMfa(String email, String password) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(AuthErrorCode.NOT_FOUND));

        // Bảo mật: Yêu cầu xác minh mật khẩu trước khi tắt 2FA
        if (password == null || !passwordEncoder.matches(password, user.getPassword())) {
            throw new AppException(AuthErrorCode.INVALID_CREDENTIALS, "Mật khẩu không chính xác. Vui lòng nhập lại để tắt xác thực 2 lớp.");
        }

        user.setMfaEnabled(false);
        user.setMfaType(null);
        user.setMfaSecret(null);
        userRepository.save(user);
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void recordSession(User user, String ipAddress, String userAgent, String sessionId) {
        log.info("📝 Recording session for user: {}, sessionId: {}", user.getEmail(), sessionId);
        try {
            UserSession session = UserSession.builder()
                    .userId(user.getId())
                    .sessionId(sessionId)
                    .ipAddress(ipAddress)
                    .deviceName(deviceService.getDeviceName(userAgent))
                    .osName(deviceService.getOsName(userAgent))
                    .location(deviceService.getLocation(ipAddress))
                    .isCurrent(true)
                    .build();

            userSessionRepository.saveAndFlush(session);
            
            if (sessionRedisService.isPresent()) {
                log.info("⚡ Activating session in Redis for ID: {}", sessionId);
                sessionRedisService.get().activateSession(sessionId, jwtExpiration);
            }
        } catch (Exception e) {
            log.error("❌ Failed to record user session: {}", e.getMessage(), e);
        }
    }

    public List<UserSession> getUserSessions(Long userId) {
        return userSessionRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    @Transactional
    public void revokeSession(String sessionId, String userEmail) {
        UserSession session = userSessionRepository.findBySessionId(sessionId)
                .orElseThrow(() -> new AppException(AuthErrorCode.NOT_FOUND, "Session không tìm thấy"));

        validateSessionOwnership(session, userEmail);

        userSessionRepository.delete(session);
        sessionRedisService.ifPresent(s -> s.deactivateSession(session.getSessionId()));
        log.info("Session {} revoked by {}", sessionId, userEmail);
    }

    @Transactional
    public AuthResponse buildAuthResponse(User user, String sessionId) {
        CustomUserDetails userDetails = new CustomUserDetails(user);
        return AuthResponse.builder()
                .token(jwtService.generateToken(userDetails, sessionId))
                .refreshToken(self.createRefreshToken(user).getToken())
                .user(authMapper.toUserDto(user))
                .build();
    }

    /**
     * Refresh Token Rotation:
     * 1. Tìm refresh token cũ → xác minh hạn + trạng thái revoked
     * 2. Nếu token đã bị revoked → Replay Attack → vô hiệu toàn bộ family
     * 3. Nếu hợp lệ → revoke token cũ, tạo token mới cùng family
     * 4. Trả về cặp (accessToken, refreshToken) mới
     */
    @Transactional
    public AuthResponse refreshTokenWithRotation(String token, String ipAddress, String userAgent) {
        RefreshToken existingToken = refreshTokenRepository.findByToken(token)
                .orElseThrow(() -> new AppException(AuthErrorCode.INVALID_TOKEN));

        // Replay Attack Detection: token cũ đã bị revoke nhưng lại được dùng lại
        if (existingToken.isRevoked()) {
            log.warn("[SECURITY] Replay attack detected! Token family: {}. Revoking entire family.",
                    existingToken.getTokenFamily());
            refreshTokenRepository.revokeAllByFamily(existingToken.getTokenFamily());
            throw new AppException(AuthErrorCode.REFRESH_TOKEN_REUSE);
        }

        verifyExpiration(existingToken);

        // Revoke token cũ
        existingToken.setRevoked(true);
        refreshTokenRepository.save(existingToken);
        sessionRedisService.ifPresent(s -> s.revokeRefreshToken(token));

        // Tạo token mới cùng family
        User user = existingToken.getUser();
        RefreshToken newRefreshToken = RefreshToken.builder()
                .user(user)
                .token(TSID.fast().toString())
                .tokenFamily(existingToken.getTokenFamily())
                .expiryDate(Instant.now(java.time.Clock.systemUTC()).plusMillis(refreshExpiration))
                .revoked(false)
                .build();
        refreshTokenRepository.save(newRefreshToken);
        sessionRedisService.ifPresent(s -> s.saveRefreshToken(newRefreshToken.getToken(), refreshExpiration));

        String sessionId = TSID.fast().toString();
        String newAccessToken = jwtService.generateToken(new CustomUserDetails(user), sessionId);
        
        // Cực kỳ quan trọng: Phải record lại Session mới vào Redis để Gateway không chặn token mới
        self.recordSession(user, ipAddress, userAgent, sessionId);

        log.info("Token rotated successfully for user: {}", user.getEmail());

        return AuthResponse.builder()
                .token(newAccessToken)
                .refreshToken(newRefreshToken.getToken())
                .user(authMapper.toUserDto(user))
                .build();
    }

    @Transactional
    public RefreshToken createRefreshToken(User user) {
        // Mỗi lần login tạo token family mới (Support multiple sessions)
        String family = TSID.fast().toString();

        RefreshToken refreshToken = RefreshToken.builder()
                .user(user)
                .token(TSID.fast().toString())
                .tokenFamily(family)
                .expiryDate(Instant.now(java.time.Clock.systemUTC()).plusMillis(refreshExpiration))
                .revoked(false)
                .build();
        
        RefreshToken savedToken = refreshTokenRepository.save(refreshToken);
        sessionRedisService.ifPresent(s -> s.saveRefreshToken(savedToken.getToken(), refreshExpiration));
        return savedToken;
    }

    public void forgotPassword(ForgotPasswordRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new AppException(AuthErrorCode.NOT_FOUND));

        // Use 6-digit OTP instead of TSID token
        otpService.generateAndSendOtp(user.getEmail(), "Mã xác thực khôi phục mật khẩu DealWear");
        log.debug("Đã gửi OTP đặt lại mật khẩu cho người dùng: {}", user.getEmail());
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        // Verify OTP first (OTP is verified for the specific email)
        otpService.verifyOtp(request.getEmail(), request.getToken());

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new AppException(AuthErrorCode.NOT_FOUND));

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        
        log.info("Password successfully reset for user: {}", user.getEmail());
    }

    @Transactional
    public AuthResponse.UserDto updateProfile(UpdateProfileRequest request, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(AuthErrorCode.NOT_FOUND));

        user.setFullName(request.getFullName());
        user.setPhoneNumber(request.getPhoneNumber());
        
        if (request.getAvatarUrl() != null) {
            user.setAvatarUrl(request.getAvatarUrl());
        }

        return authMapper.toUserDto(userRepository.save(user));
    }

    @Transactional
    public AuthResponse.UserDto createUser(CreateUserRequest request) {
        String role = request.getRole() != null ? "ROLE_" + request.getRole().toUpperCase() : "ROLE_USER";

        Optional<User> existingUserOpt = userRepository.findByEmail(request.getEmail());
        if (existingUserOpt.isPresent()) {
            User existingUser = existingUserOpt.get();
            existingUser.setRole(role);
            if (request.getName() != null && !request.getName().isBlank()) {
                existingUser.setFullName(request.getName());
            }
            if (request.getPhone() != null && !request.getPhone().isBlank()) {
                existingUser.setPhoneNumber(request.getPhone());
            }
            if (request.getPassword() != null && !request.getPassword().isBlank()) {
                existingUser.setPassword(passwordEncoder.encode(request.getPassword()));
            }
            return authMapper.toUserDto(userRepository.save(existingUser));
        }

        // Create new user
        String rawPassword = (request.getPassword() != null && !request.getPassword().isBlank())
                ? request.getPassword()
                : TSID.fast().toString().substring(0, 12);

        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(rawPassword))
                .fullName(request.getName())
                .phoneNumber(request.getPhone())
                .role(role)
                .build();

        return authMapper.toUserDto(userRepository.save(user));
    }

    // --- Private Helper Methods (Reducing Cognitive Complexity) ---

    private void validateEmailNotTaken(String email) {
        if (userRepository.existsByEmail(email)) {
            throw new AppException(AuthErrorCode.USER_ALREADY_EXISTS);
        }
    }

    private void validateSessionOwnership(UserSession session, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new AppException(AuthErrorCode.NOT_FOUND));

        if (!session.getUserId().equals(user.getId()) && !isAdmin(user)) {
            log.warn(">>> [SECURITY] IDOR attempt: user {} tried to revoke session owned by user {}",
                    user.getId(), session.getUserId());
            throw new AppException(AuthErrorCode.UNAUTHORIZED, "Bạn không thể revoke session của user khác");
        }
    }

    private boolean isAdmin(User user) {
        String role = user.getRole();
        return role != null && (role.contains("ADMIN") || "ROLE_ADMIN".equals(role));
    }

    private RefreshToken verifyExpiration(RefreshToken token) {
        if (token.getExpiryDate().isBefore(Instant.now(java.time.Clock.systemUTC()))) {
            refreshTokenRepository.delete(token);
            throw new AppException(AuthErrorCode.TOKEN_EXPIRED);
        }
        return token;
    }

    @Transactional
    public void revokeAllSessionsForUser(Long userId) {
        log.info(">>> [SESSION REVOCATION] Revoking all active sessions for banned user ID: {}", userId);
        List<UserSession> sessions = userSessionRepository.findByUserIdOrderByCreatedAtDesc(userId);
        for (UserSession session : sessions) {
            sessionRedisService.ifPresent(s -> s.deactivateSession(session.getSessionId()));
            if (session.getToken() != null) {
                sessionRedisService.ifPresent(s -> s.revokeRefreshToken(session.getToken()));
            }
        }
        userSessionRepository.deleteByUserId(userId);
        log.info(">>> [SESSION REVOCATION] Revocation completed for user ID: {}. Count: {}", userId, sessions.size());
    }
}
