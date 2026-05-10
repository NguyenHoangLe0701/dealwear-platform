package com.dealwear.auth_service.service;

import com.dealwear.auth_service.dto.AuthRequest;
import com.dealwear.auth_service.entity.User;
import com.dealwear.auth_service.exception.AuthErrorCode;
import com.dealwear.auth_service.repository.UserRepository;
import com.dealwear.auth_service.security.JwtService;
import com.dealwear.common_lib.exception.AppException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private AuthService authService;

    private User testUser;
    private AuthRequest authRequest;

    @BeforeEach
    void setUp() {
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
    void login_Success() {
        // Given
        when(userRepository.findByEmail(authRequest.getEmail())).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches(authRequest.getPassword(), testUser.getPassword())).thenReturn(true);
        
        // Mocking the self-invocation or internal builds if necessary
        // Note: In real scenarios, you might need to mock JwtService as well

        // When
        // Since buildAuthResponse calls internal methods, we test the core login logic
        assertDoesNotThrow(() -> {
            authService.login(authRequest, "127.0.0.1", "Mozilla/5.0");
        });

        // Then
        verify(userRepository).findByEmail(authRequest.getEmail());
        verify(passwordEncoder).matches(any(), any());
    }

    @Test
    void login_InvalidCredentials_ThrowsException() {
        // Given
        when(userRepository.findByEmail(authRequest.getEmail())).thenReturn(Optional.of(testUser));
        when(passwordEncoder.matches(authRequest.getPassword(), testUser.getPassword())).thenReturn(false);

        // When & Then
        AppException exception = assertThrows(AppException.class, () -> {
            authService.login(authRequest, "127.0.0.1", "Mozilla/5.0");
        });

        assertEquals(AuthErrorCode.INVALID_CREDENTIALS, exception.getErrorCode());
    }

    @Test
    void register_EmailAlreadyExists_ThrowsException() {
        // Given
        when(userRepository.existsByEmail(anyString())).thenReturn(true);

        // When & Then
        AppException exception = assertThrows(AppException.class, () -> {
            authService.register(authRequest);
        });

        assertEquals(AuthErrorCode.USER_ALREADY_EXISTS, exception.getErrorCode());
    }
}
