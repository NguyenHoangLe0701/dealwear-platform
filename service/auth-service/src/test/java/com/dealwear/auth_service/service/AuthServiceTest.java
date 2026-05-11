package com.dealwear.auth_service.service;

import com.dealwear.auth_service.dto.AuthRequest;
import com.dealwear.auth_service.entity.User;
import com.dealwear.auth_service.exception.AuthErrorCode;
import com.dealwear.auth_service.repository.UserRepository;
import com.dealwear.auth_service.repository.RefreshTokenRepository;
import com.dealwear.auth_service.repository.UserSessionRepository;
import com.dealwear.auth_service.repository.PasswordResetTokenRepository;
import com.dealwear.auth_service.security.JwtService;
import com.dealwear.auth_service.mapper.AuthMapper;
import com.dealwear.common_lib.exception.AppException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private RefreshTokenRepository refreshTokenRepository;

    @Mock
    private UserSessionRepository userSessionRepository;

    @Mock
    private PasswordResetTokenRepository passwordResetTokenRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @Mock
    private AuthMapper authMapper;

    @Mock
    private DeviceService deviceService;

    @Mock
    private SessionRedisService sessionRedisService;

    private AuthService authService;

    private User testUser;
    private AuthRequest authRequest;

    @BeforeEach
    void setUp() {
        authService = new AuthService(
                userRepository,
                refreshTokenRepository,
                userSessionRepository,
                passwordResetTokenRepository,
                passwordEncoder,
                jwtService,
                authMapper,
                deviceService,
                Optional.of(sessionRedisService)
        );
        // Essential: mock the self-reference used in AuthService
        authService.setSelf(authService);

        // Set @Value fields
        ReflectionTestUtils.setField(authService, "jwtExpiration", 900000L);
        ReflectionTestUtils.setField(authService, "refreshExpiration", 604800000L);

        testUser = User.builder()
                .id(1L)
                .email("test@dealwear.vn")
                .password("encoded_password")
                .role("USER")
                .build();

        authRequest = new AuthRequest();
        authRequest.setEmail("test@dealwear.vn");
        authRequest.setPassword("raw_password");
    }

    @Test
    void loginSuccess() {
        // Given
        when(userRepository.findByEmail(authRequest.getEmail())).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches(authRequest.getPassword(), testUser.getPassword())).thenReturn(true);
        
        // Mocking RefreshToken return
        com.dealwear.auth_service.entity.RefreshToken mockToken = com.dealwear.auth_service.entity.RefreshToken.builder()
                .token("mock-refresh-token")
                .build();
        when(refreshTokenRepository.save(any())).thenReturn(mockToken);
        
        // When
        assertDoesNotThrow(() -> authService.login(authRequest, "127.0.0.1", "Mozilla/5.0"));

        // Then
        verify(userRepository).findByEmail(authRequest.getEmail());
        verify(passwordEncoder).matches(any(), any());
    }

    @Test
    void loginInvalidCredentialsThrowsException() {
        // Given
        when(userRepository.findByEmail(authRequest.getEmail())).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches(authRequest.getPassword(), testUser.getPassword())).thenReturn(false);

        // When & Then
        AppException exception = assertThrows(AppException.class, () -> authService.login(authRequest, "127.0.0.1", "Mozilla/5.0"));

        assertEquals(AuthErrorCode.INVALID_CREDENTIALS, exception.getErrorCode());
    }

    @Test
    void registerEmailAlreadyExistsThrowsException() {
        // Given
        when(userRepository.existsByEmail(anyString())).thenReturn(true);

        // When & Then
        AppException exception = assertThrows(AppException.class, () -> authService.register(authRequest));

        assertEquals(AuthErrorCode.USER_ALREADY_EXISTS, exception.getErrorCode());
    }
}
