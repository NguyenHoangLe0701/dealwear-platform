package com.dealwear.auth_service.service;

import com.dealwear.auth_service.dto.AuthRequest;
import com.dealwear.auth_service.dto.AuthResponse;
import com.dealwear.auth_service.entity.RefreshToken;
import com.dealwear.auth_service.entity.User;
import com.dealwear.auth_service.exception.AuthErrorCode;
import com.dealwear.auth_service.repository.RefreshTokenRepository;
import com.dealwear.auth_service.repository.UserRepository;
import com.dealwear.auth_service.security.CustomUserDetails;
import com.dealwear.auth_service.security.JwtService;
import com.dealwear.common_lib.exception.AppException;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Value("${jwt.refresh.expiration}")
    private Long refreshTokenDurationMs;

    @Transactional
    public AuthResponse register(AuthRequest request) {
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
    public AuthResponse login(AuthRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new AppException(AuthErrorCode.INVALID_CREDENTIALS));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new AppException(AuthErrorCode.INVALID_CREDENTIALS);
        }

        return buildAuthResponse(user);
    }

    private AuthResponse buildAuthResponse(User user) {
        CustomUserDetails userDetails = new CustomUserDetails(user);
        String accessToken = jwtService.generateToken(userDetails);
        RefreshToken refreshToken = createRefreshToken(user.getId());
        
        String createdAt = user.getCreatedAt() != null ? user.getCreatedAt().toString() : null;
        
        AuthResponse response = new AuthResponse(
                accessToken,
                refreshToken.getToken(),
                user.getId(),
                user.getEmail(),
                user.getRole(),
                user.getFullName(),
                user.getStatus(),
                user.getAvatarUrl(),
                user.getPhoneNumber(),
                createdAt
        );
        return response;
    }

    @Transactional
    public RefreshToken createRefreshToken(Long userId) {
        User user = userRepository.findByIdWithLock(userId).orElseThrow();
        
        RefreshToken refreshToken = refreshTokenRepository.findByUser(user).orElse(new RefreshToken());
        refreshToken.setUser(user);
        refreshToken.setToken(UUID.randomUUID().toString());
        refreshToken.setExpiryDate(Instant.now().plusMillis(refreshTokenDurationMs));
                
        return refreshTokenRepository.save(refreshToken);
    }

    public RefreshToken verifyExpiration(RefreshToken token) {
        if (token.getExpiryDate().compareTo(Instant.now()) < 0) {
            refreshTokenRepository.delete(token);
            throw new RuntimeException("Refresh token was expired. Please make a new signin request");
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
                .orElseThrow(() -> new RuntimeException("Refresh token is not in database!"));
    }

    @Transactional
    public AuthResponse.UserDto updateProfile(com.dealwear.auth_service.dto.UpdateProfileRequest request, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (request.getFullName() != null) user.setFullName(request.getFullName());
        if (request.getPhoneNumber() != null) user.setPhoneNumber(request.getPhoneNumber());
        if (request.getAvatarUrl() != null) user.setAvatarUrl(request.getAvatarUrl());
        
        userRepository.save(user);
        
        return new AuthResponse.UserDto(
                user.getId(), 
                user.getEmail(), 
                user.getRole(), 
                user.getFullName(), 
                user.getStatus(), 
                user.getAvatarUrl(), 
                user.getPhoneNumber(), 
                user.getCreatedAt() != null ? user.getCreatedAt().toString() : null
        );
    }
}
