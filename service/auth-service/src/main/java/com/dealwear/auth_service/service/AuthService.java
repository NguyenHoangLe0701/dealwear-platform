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

import io.hypersistence.tsid.TSID;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final UserSessionRepository userSessionRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthMapper authMapper;
    private final DeviceService deviceService;

    @Value("${jwt.refresh.expiration}")
    private long refreshExpiration;

    public AuthResponse register(AuthRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new AppException(AuthErrorCode.USER_ALREADY_EXISTS);
        }

        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role("USER")
                .build();
        userRepository.save(user);

        return buildAuthResponse(user, TSID.fast().toString());
    }

    public AuthResponse login(AuthRequest request, String ipAddress, String userAgent) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new AppException(AuthErrorCode.INVALID_CREDENTIALS));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new AppException(AuthErrorCode.INVALID_CREDENTIALS);
        }

        String sessionId = TSID.fast().toString();
        AuthResponse response = buildAuthResponse(user, sessionId);
        
        recordSession(user, ipAddress, userAgent, sessionId);
        
        return response;
    }

    public void recordSession(User user, String ipAddress, String userAgent, String sessionId) {
        try {
            String deviceName = deviceService.getDeviceName(userAgent);
            String osName = deviceService.getOsName(userAgent);
            String location = deviceService.getLocation(ipAddress);

            UserSession session = UserSession.builder()
                    .userId(user.getId())
                    .sessionId(sessionId)
                    .ipAddress(ipAddress)
                    .deviceName(deviceName)
                    .osName(osName)
                    .location(location)
                    .isCurrent(true)
                    .build();

            userSessionRepository.save(session);
        } catch (Exception e) {
            log.error("Failed to record user session", e);
        }
    }

    public List<UserSession> getUserSessions(Long userId) {
        return userSessionRepository.findByUserIdOrderByLoginTimeDesc(userId);
    }

    @Transactional
    public void revokeSession(Long id, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new AppException(AuthErrorCode.NOT_FOUND));

        UserSession session = userSessionRepository.findById(id)
                .orElseThrow(() -> new AppException(AuthErrorCode.NOT_FOUND));

        if (!session.getUserId().equals(user.getId()) && !user.getRole().equals("ADMIN")) {
            throw new AppException(AuthErrorCode.UNAUTHORIZED);
        }

        userSessionRepository.delete(session);
        log.info("Session {} revoked by {}", id, userEmail);
    }

    public AuthResponse buildAuthResponse(User user, String sessionId) {
        CustomUserDetails userDetails = new CustomUserDetails(user);
        String accessToken = jwtService.generateToken(userDetails, sessionId);
        String refreshToken = createRefreshToken(user).getToken();

        return AuthResponse.builder()
                .token(accessToken)
                .refreshToken(refreshToken)
                .user(authMapper.toUserDto(user))
                .build();
    }

    public String refreshToken(String token) {
        return refreshTokenRepository.findByToken(token)
                .map(this::verifyExpiration)
                .map(RefreshToken::getUser)
                .map(user -> {
                    CustomUserDetails userDetails = new CustomUserDetails(user);
                    return jwtService.generateToken(userDetails, TSID.fast().toString());
                })
                .orElseThrow(() -> new AppException(AuthErrorCode.INVALID_TOKEN));
    }

    public RefreshToken createRefreshToken(User user) {
        RefreshToken refreshToken = RefreshToken.builder()
                .user(user)
                .token(UUID.randomUUID().toString())
                .expiryDate(Instant.now().plusMillis(refreshExpiration))
                .build();
        return refreshTokenRepository.save(refreshToken);
    }

    private RefreshToken verifyExpiration(RefreshToken token) {
        if (token.getExpiryDate().compareTo(Instant.now()) < 0) {
            refreshTokenRepository.delete(token);
            throw new AppException(AuthErrorCode.TOKEN_EXPIRED);
        }
        return token;
    }

    public void forgotPassword(ForgotPasswordRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new AppException(AuthErrorCode.NOT_FOUND));

        String token = UUID.randomUUID().toString();
        PasswordResetToken resetToken = PasswordResetToken.builder()
                .token(token)
                .user(user)
                .expiryDate(Instant.now().plus(java.time.Duration.ofHours(1)))
                .build();
        passwordResetTokenRepository.save(resetToken);

        log.info("Password reset token generated for user {}: {}", user.getEmail(), token);
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        PasswordResetToken resetToken = passwordResetTokenRepository.findByToken(request.getToken())
                .orElseThrow(() -> new AppException(AuthErrorCode.INVALID_TOKEN));

        if (resetToken.getExpiryDate().isBefore(Instant.now())) {
            passwordResetTokenRepository.delete(resetToken);
            throw new AppException(AuthErrorCode.TOKEN_EXPIRED);
        }

        User user = resetToken.getUser();
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        passwordResetTokenRepository.delete(resetToken);
    }

    @Transactional
    public AuthResponse.UserDto updateProfile(UpdateProfileRequest request, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(AuthErrorCode.NOT_FOUND));

        user.setFullName(request.getFullName());
        user.setPhoneNumber(request.getPhoneNumber());

        return authMapper.toUserDto(userRepository.save(user));
    }

    @Transactional
    public AuthResponse.UserDto createUser(CreateUserRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new AppException(AuthErrorCode.USER_ALREADY_EXISTS);
        }

        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getName())
                .role(request.getRole() != null ? request.getRole() : "USER")
                .build();

        return authMapper.toUserDto(userRepository.save(user));
    }
}
