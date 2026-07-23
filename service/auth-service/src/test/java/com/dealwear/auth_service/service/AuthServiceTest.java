package com.dealwear.auth_service.service;

import com.dealwear.auth_service.dto.*;
import com.dealwear.auth_service.entity.*;
import com.dealwear.auth_service.repository.*;
import com.dealwear.auth_service.security.JwtService;
import com.dealwear.auth_service.mapper.AuthMapper;
import com.dealwear.common_lib.exception.AppException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;

import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.BDDMockito.*;

/**
 * Unit Tests cho AuthService — Cập nhật tương thích với constructor mới (OtpService).
 */
@ExtendWith(MockitoExtension.class)
@DisplayName("AuthService Unit Tests")
class AuthServiceTest {

    @InjectMocks
    private AuthService authService;

    @Mock private UserRepository userRepository;
    @Mock private RefreshTokenRepository refreshTokenRepository;
    @Mock private UserSessionRepository userSessionRepository;
    @Mock private PasswordResetTokenRepository passwordResetTokenRepository;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private JwtService jwtService;
    @Mock private AuthMapper authMapper;
    @Mock private DeviceService deviceService;
    @Mock private SessionRedisService sessionRedisService;
    @Mock private OtpService otpService;
    @Mock private StringRedisTemplate redisTemplate;
    @Mock private ValueOperations<String, String> valueOperations;

    private User testUser;
    private AuthResponse.UserDto testUserDto;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(authService, "jwtExpiration", 900000L);
        ReflectionTestUtils.setField(authService, "refreshExpiration", 604800000L);
        ReflectionTestUtils.setField(authService, "self", authService);
        ReflectionTestUtils.setField(authService, "sessionRedisService", Optional.of(sessionRedisService));

        testUser = User.builder()
                .id(1L)
                .email("hoangle@dealwear.vn")
                .password("$2a$10$encodedPassword")
                .role("USER")
                .fullName("Hoàng Lê")
                .build();

        testUserDto = AuthResponse.UserDto.builder()
                .id(1L)
                .email("hoangle@dealwear.vn")
                .role("USER")
                .fullName("Hoàng Lê")
                .build();
    }

    @Nested
    @DisplayName("login()")
    class LoginTests {

        @Test
        @DisplayName("Đăng nhập thành công → trả về AuthResponse")
        void login_Success() {
            // Given
            AuthRequest request = AuthRequest.builder()
                    .email("hoangle@dealwear.vn")
                    .password("StrongPass@1")
                    .build();

            given(userRepository.findByEmail("hoangle@dealwear.vn")).willReturn(Optional.of(testUser));
            given(passwordEncoder.matches("StrongPass@1", "$2a$10$encodedPassword")).willReturn(true);
            given(redisTemplate.hasKey(anyString())).willReturn(false);
            given(jwtService.generateToken(any(), anyString())).willReturn("jwt-token");
            given(refreshTokenRepository.save(any(RefreshToken.class))).willAnswer(inv -> {
                RefreshToken rt = inv.getArgument(0);
                rt.setId(100L);
                return rt;
            });
            given(authMapper.toUserDto(testUser)).willReturn(testUserDto);

            // When
            AuthResponse result = authService.login(request, "127.0.0.1", "Mozilla/5.0");

            // Then
            assertThat(result).isNotNull();
            assertThat(result.getToken()).isEqualTo("jwt-token");
            assertThat(result.getUser().getEmail()).isEqualTo("hoangle@dealwear.vn");
        }

        @Test
        @DisplayName("Sai mật khẩu → ném INVALID_CREDENTIALS")
        void login_WrongPassword_ThrowsException() {
            // Given
            AuthRequest request = AuthRequest.builder()
                    .email("hoangle@dealwear.vn")
                    .password("WrongPass@1")
                    .build();

            given(userRepository.findByEmail("hoangle@dealwear.vn")).willReturn(Optional.of(testUser));
            given(passwordEncoder.matches("WrongPass@1", "$2a$10$encodedPassword")).willReturn(false);
            given(redisTemplate.hasKey(anyString())).willReturn(false);
            given(redisTemplate.opsForValue()).willReturn(valueOperations);
            given(valueOperations.increment(anyString())).willReturn(1L);

            // When/Then
            assertThatThrownBy(() -> authService.login(request, "127.0.0.1", "Mozilla"))
                    .isInstanceOf(AppException.class);
        }
    }

    @Nested
    @DisplayName("forgotPassword()")
    class ForgotPasswordTests {

        @Test
        @DisplayName("Gửi OTP khôi phục mật khẩu thành công")
        void forgotPassword_Success() {
            // Given
            ForgotPasswordRequest request = new ForgotPasswordRequest();
            request.setEmail("hoangle@dealwear.vn");
            given(userRepository.findByEmail("hoangle@dealwear.vn")).willReturn(Optional.of(testUser));

            // When
            authService.forgotPassword(request);

            // Then
            verify(otpService).generateAndSendOtp(eq("hoangle@dealwear.vn"), anyString());
        }
    }
}
