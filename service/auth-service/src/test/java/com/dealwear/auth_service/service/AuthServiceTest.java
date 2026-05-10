package com.dealwear.auth_service.service;

import com.dealwear.auth_service.dto.AuthRequest;
import com.dealwear.auth_service.dto.AuthResponse;
import com.dealwear.auth_service.dto.UpdateProfileRequest;
import com.dealwear.auth_service.entity.RefreshToken;
import com.dealwear.auth_service.entity.User;
import com.dealwear.auth_service.exception.AuthErrorCode;
import com.dealwear.auth_service.mapper.AuthMapper;
import com.dealwear.auth_service.repository.RefreshTokenRepository;
import com.dealwear.auth_service.repository.UserRepository;
import com.dealwear.auth_service.repository.UserSessionRepository;
import com.dealwear.auth_service.repository.PasswordResetTokenRepository;
import com.dealwear.auth_service.security.JwtService;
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

import java.time.Instant;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.BDDMockito.*;

/**
 * Unit Tests cho AuthService — Production-grade test suite.
 *
 * Coverage targets:
 * - register(): email validation, user creation
 * - login(): credential verification
 * - refreshTokenWithRotation(): token rotation, replay attack detection
 * - updateProfile(): profile update logic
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

    private User testUser;
    private AuthResponse.UserDto testUserDto;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(authService, "jwtExpiration", 900000L);
        ReflectionTestUtils.setField(authService, "refreshExpiration", 604800000L);
        // Inject self-reference for @Transactional proxy bypass
        ReflectionTestUtils.setField(authService, "self", authService);

        testUser = User.builder()
                .id(1L)
                .email("hoangle@dealwear.vn")
                .password("$2a$10$encodedPassword")
                .role("USER")
                .fullName("Hoàng Lê")
                .phoneNumber("0909090909")
                .build();

        testUserDto = AuthResponse.UserDto.builder()
                .id(1L)
                .email("hoangle@dealwear.vn")
                .role("USER")
                .fullName("Hoàng Lê")
                .build();
    }

    // ========================================================
    // REGISTER TESTS
    // ========================================================
    @Nested
    @DisplayName("register()")
    class RegisterTests {

        @Test
        @DisplayName("Đăng ký thành công → trả về AuthResponse với token")
        void register_Success() {
            // Given
            AuthRequest request = AuthRequest.builder()
                    .email("newuser@dealwear.vn")
                    .password("StrongPass@1")
                    .build();

            given(userRepository.existsByEmail("newuser@dealwear.vn")).willReturn(false);
            given(passwordEncoder.encode("StrongPass@1")).willReturn("$2a$10$encoded");
            given(userRepository.save(any(User.class))).willAnswer(inv -> {
                User u = inv.getArgument(0);
                u.setId(2L);
                return u;
            });
            given(jwtService.generateToken(any(), anyString())).willReturn("jwt-token");
            given(refreshTokenRepository.save(any(RefreshToken.class))).willAnswer(inv -> {
                RefreshToken rt = inv.getArgument(0);
                rt.setId(100L);
                return rt;
            });
            given(authMapper.toUserDto(any(User.class))).willReturn(testUserDto);

            // When
            AuthResponse result = authService.register(request);

            // Then
            assertThat(result).isNotNull();
            assertThat(result.getToken()).isEqualTo("jwt-token");
            assertThat(result.getRefreshToken()).isNotBlank();
            then(userRepository).should().save(any(User.class));
            then(passwordEncoder).should().encode("StrongPass@1");
        }

        @Test
        @DisplayName("Đăng ký email đã tồn tại → ném USER_ALREADY_EXISTS")
        void register_EmailTaken_ThrowsException() {
            // Given
            AuthRequest request = AuthRequest.builder()
                    .email("hoangle@dealwear.vn")
                    .password("StrongPass@1")
                    .build();
            given(userRepository.existsByEmail("hoangle@dealwear.vn")).willReturn(true);

            // When/Then
            assertThatThrownBy(() -> authService.register(request))
                    .isInstanceOf(AppException.class)
                    .satisfies(ex -> {
                        AppException appEx = (AppException) ex;
                        assertThat(appEx.getErrorCode()).isEqualTo(AuthErrorCode.USER_ALREADY_EXISTS);
                    });

            then(userRepository).should(never()).save(any());
        }
    }

    // ========================================================
    // LOGIN TESTS
    // ========================================================
    @Nested
    @DisplayName("login()")
    class LoginTests {

        @Test
        @DisplayName("Đăng nhập thành công → trả về AuthResponse + ghi session")
        void login_Success() {
            // Given
            AuthRequest request = AuthRequest.builder()
                    .email("hoangle@dealwear.vn")
                    .password("StrongPass@1")
                    .build();

            given(userRepository.findByEmail("hoangle@dealwear.vn")).willReturn(Optional.of(testUser));
            given(passwordEncoder.matches("StrongPass@1", "$2a$10$encodedPassword")).willReturn(true);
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
        @DisplayName("Email không tồn tại → ném INVALID_CREDENTIALS")
        void login_EmailNotFound_ThrowsException() {
            // Given
            AuthRequest request = AuthRequest.builder()
                    .email("unknown@test.com")
                    .password("pass")
                    .build();
            given(userRepository.findByEmail("unknown@test.com")).willReturn(Optional.empty());

            // When/Then
            assertThatThrownBy(() -> authService.login(request, "127.0.0.1", "Mozilla"))
                    .isInstanceOf(AppException.class);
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

            // When/Then
            assertThatThrownBy(() -> authService.login(request, "127.0.0.1", "Mozilla"))
                    .isInstanceOf(AppException.class);

            then(jwtService).should(never()).generateToken(any(), anyString());
        }
    }

    // ========================================================
    // TOKEN ROTATION TESTS
    // ========================================================
    @Nested
    @DisplayName("refreshTokenWithRotation()")
    class TokenRotationTests {

        private RefreshToken validRefreshToken;

        @BeforeEach
        void setUp() {
            validRefreshToken = RefreshToken.builder()
                    .id(10L)
                    .user(testUser)
                    .token("valid-refresh-token")
                    .tokenFamily("family-uuid-123")
                    .expiryDate(Instant.now().plusMillis(604800000))
                    .revoked(false)
                    .build();
        }

        @Test
        @DisplayName("Rotation thành công → revoke cũ + tạo mới cùng family")
        void rotation_Success() {
            // Given
            given(refreshTokenRepository.findByToken("valid-refresh-token"))
                    .willReturn(Optional.of(validRefreshToken));
            given(refreshTokenRepository.save(any(RefreshToken.class))).willAnswer(inv -> {
                RefreshToken rt = inv.getArgument(0);
                rt.setId(rt.getId() != null ? rt.getId() : 11L);
                return rt;
            });
            given(jwtService.generateToken(any(), anyString())).willReturn("new-access-token");
            given(authMapper.toUserDto(testUser)).willReturn(testUserDto);

            // When
            AuthResponse result = authService.refreshTokenWithRotation("valid-refresh-token");

            // Then
            assertThat(result.getToken()).isEqualTo("new-access-token");
            assertThat(result.getRefreshToken()).isNotBlank();
            assertThat(result.getRefreshToken()).isNotEqualTo("valid-refresh-token");

            // Verify old token was revoked
            assertThat(validRefreshToken.isRevoked()).isTrue();

            // Verify save was called twice (revoke old + save new)
            then(refreshTokenRepository).should(times(2)).save(any(RefreshToken.class));
        }

        @Test
        @DisplayName("⚠️ Replay Attack — token đã revoked → revoke toàn family + ném exception")
        void rotation_ReplayAttack_RevokesEntireFamily() {
            // Given — token đã bị revoke trước đó
            validRefreshToken.setRevoked(true);
            given(refreshTokenRepository.findByToken("valid-refresh-token"))
                    .willReturn(Optional.of(validRefreshToken));
            given(refreshTokenRepository.revokeAllByFamily("family-uuid-123")).willReturn(3);

            // When/Then
            assertThatThrownBy(() -> authService.refreshTokenWithRotation("valid-refresh-token"))
                    .isInstanceOf(AppException.class)
                    .satisfies(ex -> {
                        AppException appEx = (AppException) ex;
                        assertThat(appEx.getErrorCode()).isEqualTo(AuthErrorCode.REFRESH_TOKEN_REUSE);
                    });

            // Verify entire family was revoked
            then(refreshTokenRepository).should().revokeAllByFamily("family-uuid-123");
        }

        @Test
        @DisplayName("Token hết hạn → ném TOKEN_EXPIRED + xóa token")
        void rotation_ExpiredToken_ThrowsException() {
            // Given
            validRefreshToken.setExpiryDate(Instant.now().minusSeconds(3600)); // đã hết hạn 1 giờ trước
            given(refreshTokenRepository.findByToken("valid-refresh-token"))
                    .willReturn(Optional.of(validRefreshToken));

            // When/Then
            assertThatThrownBy(() -> authService.refreshTokenWithRotation("valid-refresh-token"))
                    .isInstanceOf(AppException.class);

            then(refreshTokenRepository).should().delete(validRefreshToken);
        }

        @Test
        @DisplayName("Token không tồn tại → ném INVALID_TOKEN")
        void rotation_TokenNotFound_ThrowsException() {
            // Given
            given(refreshTokenRepository.findByToken("non-existent-token"))
                    .willReturn(Optional.empty());

            // When/Then
            assertThatThrownBy(() -> authService.refreshTokenWithRotation("non-existent-token"))
                    .isInstanceOf(AppException.class);
        }
    }

    // ========================================================
    // UPDATE PROFILE TESTS
    // ========================================================
    @Nested
    @DisplayName("updateProfile()")
    class UpdateProfileTests {

        @Test
        @DisplayName("Cập nhật profile thành công")
        void updateProfile_Success() {
            // Given
            UpdateProfileRequest request = new UpdateProfileRequest();
            request.setFullName("Hoàng Lê Updated");
            request.setPhoneNumber("0912345678");

            given(userRepository.findByEmail("hoangle@dealwear.vn")).willReturn(Optional.of(testUser));
            given(userRepository.save(any(User.class))).willReturn(testUser);
            given(authMapper.toUserDto(testUser)).willReturn(
                    AuthResponse.UserDto.builder()
                            .id(1L)
                            .email("hoangle@dealwear.vn")
                            .fullName("Hoàng Lê Updated")
                            .phoneNumber("0912345678")
                            .build()
            );

            // When
            AuthResponse.UserDto result = authService.updateProfile(request, "hoangle@dealwear.vn");

            // Then
            assertThat(result.getFullName()).isEqualTo("Hoàng Lê Updated");
            assertThat(result.getPhoneNumber()).isEqualTo("0912345678");
            then(userRepository).should().save(testUser);
        }

        @Test
        @DisplayName("Email không tồn tại → ném NOT_FOUND")
        void updateProfile_UserNotFound_ThrowsException() {
            // Given
            UpdateProfileRequest request = new UpdateProfileRequest();
            request.setFullName("Test");
            given(userRepository.findByEmail("ghost@test.com")).willReturn(Optional.empty());

            // When/Then
            assertThatThrownBy(() -> authService.updateProfile(request, "ghost@test.com"))
                    .isInstanceOf(AppException.class);
        }
    }

    // ========================================================
    // CREATE REFRESH TOKEN TESTS
    // ========================================================
    @Nested
    @DisplayName("createRefreshToken()")
    class CreateRefreshTokenTests {

        @Test
        @DisplayName("Tạo refresh token với family mới")
        void createRefreshToken_GeneratesNewFamily() {
            // Given
            given(refreshTokenRepository.save(any(RefreshToken.class))).willAnswer(inv -> {
                RefreshToken rt = inv.getArgument(0);
                rt.setId(100L);
                return rt;
            });

            // When
            RefreshToken result = authService.createRefreshToken(testUser);

            // Then
            assertThat(result).isNotNull();
            assertThat(result.getToken()).isNotBlank();
            assertThat(result.getTokenFamily()).isNotBlank();
            assertThat(result.isRevoked()).isFalse();
            assertThat(result.getUser()).isEqualTo(testUser);
            assertThat(result.getExpiryDate()).isAfter(Instant.now());
        }
    }
}
