package com.dealwear.auth_service.service;

import com.dealwear.auth_service.dto.AuthRequest;
import com.dealwear.auth_service.dto.AuthResponse;
import com.dealwear.auth_service.dto.CreateUserRequest;
import com.dealwear.auth_service.dto.UpdateProfileRequest;
import com.dealwear.auth_service.dto.ForgotPasswordRequest;
import com.dealwear.auth_service.dto.ResetPasswordRequest;
import com.dealwear.auth_service.entity.PasswordResetToken;
import com.dealwear.auth_service.entity.RefreshToken;
import com.dealwear.auth_service.entity.User;
import com.dealwear.auth_service.entity.UserSession;
import com.dealwear.auth_service.exception.AuthErrorCode;
import com.dealwear.auth_service.repository.PasswordResetTokenRepository;
import com.dealwear.auth_service.repository.RefreshTokenRepository;
import com.dealwear.auth_service.repository.UserRepository;
import com.dealwear.auth_service.repository.UserSessionRepository;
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

import java.security.SecureRandom;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthMapper authMapper;
    private final CaptchaService captchaService;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final EmailService emailService;
    private final UserSessionRepository userSessionRepository;
    private final DeviceService deviceService;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    @Value("${jwt.refresh.expiration}")
    private Long refreshTokenDurationMs;

    @Value("${jwt.reset.expiration:900000}")
    private Long resetTokenDurationMs;

    @Transactional
    public AuthResponse register(AuthRequest request) {
        captchaService.verifyCaptcha(request.getCaptchaToken());

        if(userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new AppException(AuthErrorCode.EMAIL_TAKEN);
        }
        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role("ROLE_AFFILIATE")
                .fullName(request.getName())
                .phoneNumber(request.getPhone())
                .status("PENDING")
                .build();
        userRepository.save(user);

        return buildAuthResponse(user);
    }

    @Transactional
    public AuthResponse login(AuthRequest request, String ipAddress, String userAgent) {
        captchaService.verifyCaptcha(request.getCaptchaToken());

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new AppException(AuthErrorCode.INVALID_CREDENTIALS));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new AppException(AuthErrorCode.INVALID_CREDENTIALS);
        }

        AuthResponse response = buildAuthResponse(user);
        
        // Lưu thông tin phiên đăng nhập thực tế
        saveUserSession(user, response.getToken(), ipAddress, userAgent);
        
        return response;
    }

    private void saveUserSession(User user, String token, String ip, String ua) {
        try {
            com.dealwear.auth_service.entity.UserSession session = com.dealwear.auth_service.entity.UserSession.builder()
                    .userId(user.getId())
                    .token(token)
                    .ipAddress(ip)
                    .deviceName(deviceService.getDeviceName(ua))
                    .osName(deviceService.getOsName(ua))
                    .location(deviceService.getLocation(ip))
                    .isCurrent(true)
                    .build();
            userSessionRepository.save(session);
        } catch (Exception e) {
            log.error("Failed to save user session", e);
        }
    }

    public java.util.List<com.dealwear.auth_service.entity.UserSession> getUserSessions(Long userId) {
        return userSessionRepository.findByUserIdOrderByLoginTimeDesc(userId);
    }

    private AuthResponse buildAuthResponse(User user) {
        CustomUserDetails userDetails = new CustomUserDetails(user);
        String accessToken = jwtService.generateToken(userDetails);
        RefreshToken refreshToken = createRefreshToken(user.getId());
        
        return AuthResponse.builder()
                .token(accessToken)
                .refreshToken(refreshToken.getToken())
                .user(authMapper.toUserDto(user))
                .build();
    }

    public RefreshToken createRefreshToken(Long userId) {
        User user = userRepository.findByIdWithLock(userId)
                .orElseThrow(() -> new AppException(AuthErrorCode.NOT_FOUND));
        
        RefreshToken refreshToken = refreshTokenRepository.findByUser(user).orElse(new RefreshToken());
        refreshToken.setUser(user);
        refreshToken.setToken(UUID.randomUUID().toString());
        refreshToken.setExpiryDate(Instant.now().plusMillis(refreshTokenDurationMs));
                
        return refreshTokenRepository.save(refreshToken);
    }

    public RefreshToken verifyExpiration(RefreshToken token) {
        if (token.getExpiryDate().compareTo(Instant.now()) < 0) {
            refreshTokenRepository.delete(token);
            throw new AppException(AuthErrorCode.INVALID_TOKEN);
        }
        return token;
    }

    @Transactional
    public String refreshToken(String requestRefreshToken) {
        return refreshTokenRepository.findByToken(requestRefreshToken)
                .map(this::verifyExpiration)
                .map(RefreshToken::getUser)
                .map(user -> {
                    CustomUserDetails userDetails = new CustomUserDetails(user);
                    return jwtService.generateToken(userDetails);
                })
                .orElseThrow(() -> new AppException(AuthErrorCode.INVALID_TOKEN));
    }

    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        captchaService.verifyCaptcha(request.getCaptchaToken());

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new AppException(AuthErrorCode.NOT_FOUND));

        PasswordResetToken tokenEntity = passwordResetTokenRepository.findByUser(user)
                .orElse(new PasswordResetToken());
        
        tokenEntity.setUser(user);
        String otp;
        boolean isDuplicate;
        do {
            otp = String.format("%06d", SECURE_RANDOM.nextInt(1000000));
            Optional<PasswordResetToken> existingToken = passwordResetTokenRepository.findByToken(otp);
            isDuplicate = existingToken.isPresent() && !existingToken.get().getUser().getId().equals(user.getId());
        } while (isDuplicate);
        
        tokenEntity.setToken(otp);
        tokenEntity.setExpiryDate(Instant.now().plusMillis(resetTokenDurationMs));
        
        passwordResetTokenRepository.save(tokenEntity);

        emailService.sendPasswordResetEmail(user.getEmail(), tokenEntity.getToken());
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        PasswordResetToken tokenEntity = passwordResetTokenRepository.findByToken(request.getToken())
                .orElseThrow(() -> new AppException(AuthErrorCode.INVALID_TOKEN));

        if (tokenEntity.getExpiryDate().isBefore(Instant.now())) {
            passwordResetTokenRepository.delete(tokenEntity);
            throw new AppException(AuthErrorCode.INVALID_TOKEN);
        }

        User user = tokenEntity.getUser();
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        passwordResetTokenRepository.delete(tokenEntity);
    }

    @Transactional
    public AuthResponse.UserDto updateProfile(UpdateProfileRequest request, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(AuthErrorCode.NOT_FOUND));
        
        if (request.getFullName() != null) user.setFullName(request.getFullName());
        if (request.getPhoneNumber() != null) user.setPhoneNumber(request.getPhoneNumber());
        if (request.getAvatarUrl() != null) user.setAvatarUrl(request.getAvatarUrl());
        
        userRepository.save(user);
        
        return authMapper.toUserDto(user);
    }

    /**
     * Admin-only: create a new user or update the role of an existing user.
     * <p>
     * When the email already exists the user's role (and optionally name/phone)
     * is updated — this lets admins promote/demote existing accounts without
     * the front-end needing a separate "edit role" endpoint.
     */
    @Transactional
    public AuthResponse.UserDto createUser(CreateUserRequest request) {
        String role = "ROLE_" + request.getRole().toUpperCase();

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
            userRepository.save(existingUser);
            return authMapper.toUserDto(existingUser);
        }

        // Default password for new users is 12345678 if not specified
        String rawPassword = (request.getPassword() != null && !request.getPassword().isBlank())
                ? request.getPassword()
                : "12345678";

        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(rawPassword))
                .role(role)
                .fullName(request.getName())
                .phoneNumber(request.getPhone())
                .status("ACTIVE")
                .build();
        userRepository.save(user);

        return authMapper.toUserDto(user);
    }
}
