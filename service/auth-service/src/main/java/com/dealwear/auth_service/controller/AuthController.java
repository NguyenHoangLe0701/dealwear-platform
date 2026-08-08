package com.dealwear.auth_service.controller;

import com.dealwear.auth_service.dto.AuthRequest;
import com.dealwear.auth_service.dto.AuthResponse;
import com.dealwear.auth_service.dto.CreateUserRequest;
import com.dealwear.auth_service.dto.UpdateProfileRequest;
import com.dealwear.auth_service.dto.ForgotPasswordRequest;
import com.dealwear.auth_service.dto.ResetPasswordRequest;
import com.dealwear.auth_service.dto.VerifyOtpRequest;
import com.dealwear.auth_service.mapper.AuthMapper;
import com.dealwear.auth_service.repository.UserRepository;
import com.dealwear.auth_service.service.AuthService;
import com.dealwear.auth_service.service.TokenBlacklistService;
import com.dealwear.auth_service.security.JwtService;
import com.dealwear.auth_service.entity.User;
import com.dealwear.auth_service.util.CookieUtils;
import com.dealwear.common_lib.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import jakarta.validation.Valid;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpHeaders;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

import com.dealwear.common_lib.exception.AuthErrorCode;
import com.dealwear.common_lib.exception.AppException;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/v1/auth")
@RequiredArgsConstructor
@Validated
public class AuthController {

    private static final String ACCESS_TOKEN_COOKIE = "dealwear_access_token";
    private static final String REFRESH_TOKEN_COOKIE = "dealwear_refresh_token";

    private final AuthService authService;
    private final UserRepository userRepository;
    private final AuthMapper authMapper;
    private final Optional<TokenBlacklistService> tokenBlacklistService;
    private final JwtService jwtService;
    private final com.dealwear.auth_service.service.OtpService otpService;
    private final com.dealwear.auth_service.service.CaptchaService captchaService;
    
    @Value("${jwt.expiration}")
    private long jwtExpiration;
    
    @Value("${jwt.refresh.expiration}")
    private long refreshExpiration;

    @PostMapping("/send-otp")
    public ApiResponse<String> sendOtp(@RequestParam @NotBlank @Email String email,
                                        @RequestParam(required = false) String type) {
        String subject = "Mã xác thực đăng ký DealWear";
        
        // Chỉ gửi OTP không cần kiểm tra user tồn tại đối với flow đăng ký
        boolean isRegistrationFlow = (type == null || "register".equalsIgnoreCase(type));

        if ("maintenance".equalsIgnoreCase(type)) {
            subject = "Mã xác thực Đăng nhập Quản trị & Bảo trì DealWear";
        }

        // Bảo mật: Với flow không phải đăng ký, chỉ gửi nếu email đã tồn tại trong hệ thống
        if (!isRegistrationFlow) {
            boolean emailExists = userRepository.existsByEmail(email);
            if (!emailExists) {
                // Trả về response giống như bình thường để tránh user enumeration
                return ApiResponse.success("Nếu email tồn tại trong hệ thống, mã xác thực sẽ được gửi tới bạn.");
            }
        }

        otpService.generateAndSendOtp(email, subject);
        return ApiResponse.success("Mã xác thực đã được gửi tới email của bạn.");
    }

    @PostMapping("/register")
    public ApiResponse<AuthResponse> register(@Valid @RequestBody AuthRequest request, HttpServletResponse response) {
        captchaService.verifyCaptcha(request.getCaptchaToken());
        AuthResponse authResponse = authService.register(request);
        
        CookieUtils.addCookie(response, ACCESS_TOKEN_COOKIE, authResponse.getToken(), jwtExpiration / 1000);
        CookieUtils.addCookie(response, REFRESH_TOKEN_COOKIE, authResponse.getRefreshToken(), refreshExpiration / 1000);
        
        authResponse.setToken(null);
        authResponse.setRefreshToken(null);
        
        return ApiResponse.success(authResponse);
    }

    @PostMapping("/login")
    public ApiResponse<AuthResponse> login(@Valid @RequestBody AuthRequest request, HttpServletRequest servletRequest, HttpServletResponse response) {
        captchaService.verifyCaptcha(request.getCaptchaToken());
        String ipAddress = servletRequest.getRemoteAddr();
        String userAgent = servletRequest.getHeader(HttpHeaders.USER_AGENT);
        AuthResponse authResponse = authService.login(request, ipAddress, userAgent);
        if (authResponse.getToken() != null) {
            long currentRefreshExp = (request.getRememberMe() != null && request.getRememberMe()) 
                ? refreshExpiration / 1000 
                : -1; // -1 = expire on browser close
            CookieUtils.addCookie(response, ACCESS_TOKEN_COOKIE, authResponse.getToken(), jwtExpiration / 1000);
            CookieUtils.addCookie(response, REFRESH_TOKEN_COOKIE, authResponse.getRefreshToken(), currentRefreshExp);
        }
        
        authResponse.setToken(null);
        authResponse.setRefreshToken(null);
        
        return ApiResponse.success(authResponse);
    }

    @PostMapping("/verify-2fa")
    public ApiResponse<AuthResponse> verifyMfa(@Valid @RequestBody com.dealwear.auth_service.dto.MfaVerifyRequest request, HttpServletRequest servletRequest, HttpServletResponse response) {
        String ipAddress = servletRequest.getRemoteAddr();
        String userAgent = servletRequest.getHeader(HttpHeaders.USER_AGENT);
        AuthResponse authResponse = authService.verifyMfa(request, ipAddress, userAgent);
        
        long currentRefreshExp = (request.getRememberMe() != null && request.getRememberMe()) 
            ? refreshExpiration / 1000 
            : -1; // -1 = expire on browser close
            
        CookieUtils.addCookie(response, ACCESS_TOKEN_COOKIE, authResponse.getToken(), jwtExpiration / 1000);
        CookieUtils.addCookie(response, REFRESH_TOKEN_COOKIE, authResponse.getRefreshToken(), currentRefreshExp);
        
        authResponse.setToken(null);
        authResponse.setRefreshToken(null);
        
        return ApiResponse.success(authResponse);
    }

    @PostMapping("/refresh")
    public ApiResponse<AuthResponse> refreshToken(@CookieValue(name = REFRESH_TOKEN_COOKIE) String refreshToken, HttpServletRequest request, HttpServletResponse response) {
        String ipAddress = request.getRemoteAddr();
        String userAgent = request.getHeader(HttpHeaders.USER_AGENT);
        AuthResponse authResponse = authService.refreshTokenWithRotation(refreshToken, ipAddress, userAgent);
        
        // Set cả access token và refresh token mới (rotation)
        CookieUtils.addCookie(response, ACCESS_TOKEN_COOKIE, authResponse.getToken(), jwtExpiration / 1000);
        CookieUtils.addCookie(response, REFRESH_TOKEN_COOKIE, authResponse.getRefreshToken(), refreshExpiration / 1000);
        
        // Không trả token trong body response (chỉ dùng cookie)
        authResponse.setToken(null);
        authResponse.setRefreshToken(null);
        
        return ApiResponse.success(authResponse);
    }

    @PostMapping("/logout")
    public ApiResponse<String> logout(HttpServletRequest request, HttpServletResponse response) {
        // Lấy token hiện tại từ Request
        final String token = extractToken(request);
        
        // Tính toán thời gian còn lại của Token và đưa vào Blacklist (Redis)
        if (token != null) {
            try {
                String username = jwtService.extractUsername(token);
                if (username != null) {
                    authService.markUserOffline(username);
                }
            } catch (Exception e) {
                // Ignore if token is expired or invalid
            }
            long remainingTime = jwtService.getRemainingTime(token);
            if (remainingTime > 0) {
                try {
                    String jti = jwtService.extractJti(token);
                    if (jti != null && !jti.isBlank()) {
                        tokenBlacklistService.ifPresent(s -> s.blacklistByJti(jti, remainingTime));
                    }
                } catch (Exception e) {
                    // Ignore if no jti claim
                }
                tokenBlacklistService.ifPresent(s -> s.blacklistToken(token, remainingTime));
            }
        }

        // Xóa Cookie
        CookieUtils.deleteCookie(request, response, ACCESS_TOKEN_COOKIE);
        CookieUtils.deleteCookie(request, response, REFRESH_TOKEN_COOKIE);
        return ApiResponse.success("Logged out successfully");
    }

    @PostMapping("/forgot-password")
    public ApiResponse<String> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        captchaService.verifyCaptcha(request.getCaptchaToken());
        authService.forgotPassword(request);
        return ApiResponse.success("Nếu email tồn tại trong hệ thống, thư khôi phục mật khẩu sẽ được gửi đến bạn.");
    }

    @PostMapping("/reset-password")
    public ApiResponse<String> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        // Áp dụng giới hạn số lần thử giống verify-2fa
        otpService.verifyOtp(request.getEmail(), request.getToken()); // Hàm này đã có bộ đếm ở bên trong
        authService.resetPassword(request);
        return ApiResponse.success("Đổi mật khẩu thành công. Vui lòng đăng nhập lại.");
    }

    /**
     * Xác thực OTP quên mật khẩu mà không tiêu thụ (xóa) nó.
     * Cho phép frontend kiểm tra OTP ở bước 2 trước khi hiển thị form đổi mật khẩu.
     * OTP vẫn còn hiệu lực để resetPassword() gọi xác thực lần cuối.
     * KHÔNG trả về thông tin nhạy cảm — chỉ trả về thông báo thành công/thất bại.
     */
    @PostMapping("/verify-reset-otp")
    public ApiResponse<String> verifyResetOtp(@Valid @RequestBody VerifyOtpRequest request) {
        otpService.checkOtp(request.getEmail(), request.getToken());
        return ApiResponse.success("Mã OTP hợp lệ.");
    }

    @PostMapping("/verify-password")
    public ApiResponse<String> verifyPassword(@Valid @RequestBody AuthRequest request) {
        String email = getCurrentUserEmail();
        authService.verifyPassword(email, request.getPassword());
        return ApiResponse.success("Mật khẩu hợp lệ.");
    }

    @GetMapping("/me")
    public ApiResponse<AuthResponse.UserDto> getCurrentUser() {
        String email = getCurrentUserEmail();

        return userRepository.findByEmail(email)
                .map(authMapper::toUserDto)
                .map(ApiResponse::success)
                .orElseThrow(() -> new AppException(AuthErrorCode.NOT_FOUND));
    }

    @PutMapping("/profile")
    public ApiResponse<AuthResponse.UserDto> updateProfile(@Valid @RequestBody UpdateProfileRequest request) {
        String email = getCurrentUserEmail();
        AuthResponse.UserDto updatedUser = authService.updateProfile(request, email);
        return ApiResponse.success(updatedUser);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/users")
    public ApiResponse<List<AuthResponse.UserDto>> getAllUsers() {
        List<AuthResponse.UserDto> users = userRepository.findAll().stream()
                .map(authMapper::toUserDto)
                .toList();
        return ApiResponse.success(users);
    }

    @GetMapping("/sessions")
    public ApiResponse<List<com.dealwear.auth_service.entity.UserSession>> getMySessions(HttpServletRequest request) {
        String email = getCurrentUserEmail();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new AppException(AuthErrorCode.NOT_FOUND));
        
        List<com.dealwear.auth_service.entity.UserSession> sessions = authService.getUserSessions(user.getId());
        
        String jwt = extractToken(request);
        if (jwt != null) {
            try {
                String currentSessionId = jwtService.extractClaim(jwt, claims -> claims.get("sessionId", String.class));
                if (currentSessionId != null) {
                    for (com.dealwear.auth_service.entity.UserSession session : sessions) {
                        session.setCurrent(currentSessionId.equals(session.getSessionId()));
                    }
                }
            } catch (Exception e) {
                // ignore
            }
        }
        
        return ApiResponse.success(sessions);
    }

    @DeleteMapping("/sessions/{sessionId}")
    public ApiResponse<String> revokeSession(@PathVariable String sessionId) {
        String email = getCurrentUserEmail();
        authService.revokeSession(sessionId, email);
        return ApiResponse.success("Session revoked successfully");
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/admin/users")
    public ApiResponse<AuthResponse.UserDto> createUser(@Valid @RequestBody CreateUserRequest request) {
        AuthResponse.UserDto createdUser = authService.createUser(request);
        return ApiResponse.success(createdUser);
    }

    /**
     * Helper: lấy email từ SecurityContext, tránh code lặp.
     */
    private String getCurrentUserEmail() {
        var authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getPrincipal() == null) {
            throw new AppException(AuthErrorCode.UNAUTHORIZED);
        }
        
        Object principal = authentication.getPrincipal();
        if (principal instanceof UserDetails userDetails) {
            return userDetails.getUsername();
        }
        return principal.toString();
    }

    private String extractToken(HttpServletRequest request) {
        return CookieUtils.getCookie(request, ACCESS_TOKEN_COOKIE)
                .map(jakarta.servlet.http.Cookie::getValue)
                .orElseGet(() -> {
                    String authHeader = request.getHeader("Authorization");
                    if (authHeader != null && authHeader.startsWith("Bearer ")) {
                        return authHeader.substring(7);
                    }
                    return null;
                });
    }

    @PostMapping("/mfa/setup-app")
    public ApiResponse<com.dealwear.auth_service.dto.MfaSetupResponse> setupMfaApp() {
        String email = getCurrentUserEmail();
        return ApiResponse.success(authService.setupMfaApp(email));
    }

    @PostMapping("/mfa/setup-email")
    public ApiResponse<String> setupMfaEmail() {
        String email = getCurrentUserEmail();
        authService.setupMfaEmail(email);
        return ApiResponse.success("Mã OTP xác thực đã được gửi đến email của bạn.");
    }

    @PostMapping("/mfa/enable")
    public ApiResponse<String> enableMfa(@Valid @RequestBody com.dealwear.auth_service.dto.MfaEnableRequest request) {
        String email = getCurrentUserEmail();
        authService.enableMfa(email, request);
        return ApiResponse.success("Đã bật xác thực 2 lớp thành công.");
    }

    @PostMapping("/mfa/disable")
    public ApiResponse<String> disableMfa(@RequestBody java.util.Map<String, String> request) {
        String email = getCurrentUserEmail();
        String password = request != null ? request.get("password") : null;
        authService.disableMfa(email, password);
        return ApiResponse.success("Đã tắt xác thực 2 lớp.");
    }
}
