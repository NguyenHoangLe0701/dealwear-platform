package com.dealwear.auth_service.controller;

import com.dealwear.auth_service.dto.AuthRequest;
import com.dealwear.auth_service.dto.AuthResponse;
import com.dealwear.auth_service.repository.UserRepository;
import com.dealwear.auth_service.service.AuthService;
import com.dealwear.common_lib.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import jakarta.validation.Valid;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.access.prepost.PreAuthorize;

import com.dealwear.auth_service.exception.AuthErrorCode;
import com.dealwear.common_lib.exception.AppException;
import java.util.List;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final UserRepository userRepository;
    
    @Value("${jwt.expiration}")
    private long jwtExpiration;
    
    @Value("${jwt.refresh.expiration}")
    private long refreshExpiration;

    @PostMapping("/register")
    public ApiResponse<AuthResponse> register(@Valid @RequestBody AuthRequest request, jakarta.servlet.http.HttpServletResponse response) {
        AuthResponse authResponse = authService.register(request);
        
        com.dealwear.auth_service.util.CookieUtils.addCookie(response, "dealwear_access_token", authResponse.getToken(), jwtExpiration / 1000);
        com.dealwear.auth_service.util.CookieUtils.addCookie(response, "dealwear_refresh_token", authResponse.getRefreshToken(), refreshExpiration / 1000);
        
        authResponse.setToken(null);
        authResponse.setRefreshToken(null);
        
        return ApiResponse.success(authResponse);
    }

    @PostMapping("/login")
    public ApiResponse<AuthResponse> login(@Valid @RequestBody AuthRequest request, jakarta.servlet.http.HttpServletResponse response) {
        AuthResponse authResponse = authService.login(request);
        
        com.dealwear.auth_service.util.CookieUtils.addCookie(response, "dealwear_access_token", authResponse.getToken(), jwtExpiration / 1000);
        com.dealwear.auth_service.util.CookieUtils.addCookie(response, "dealwear_refresh_token", authResponse.getRefreshToken(), refreshExpiration / 1000);
        
        authResponse.setToken(null);
        authResponse.setRefreshToken(null);
        
        return ApiResponse.success(authResponse);
    }

    @PostMapping("/refresh")
    public ApiResponse<AuthResponse> refreshToken(@CookieValue(name = "dealwear_refresh_token") String refreshToken, jakarta.servlet.http.HttpServletResponse response) {
        String newAccessToken = authService.refreshToken(refreshToken);
        
        com.dealwear.auth_service.util.CookieUtils.addCookie(response, "dealwear_access_token", newAccessToken, jwtExpiration / 1000);
        
        AuthResponse authResponse = new AuthResponse();
        return ApiResponse.success(authResponse);
    }

    @PostMapping("/logout")
    public ApiResponse<String> logout(jakarta.servlet.http.HttpServletRequest request, jakarta.servlet.http.HttpServletResponse response) {
        com.dealwear.auth_service.util.CookieUtils.deleteCookie(request, response, "dealwear_access_token");
        com.dealwear.auth_service.util.CookieUtils.deleteCookie(request, response, "dealwear_refresh_token");
        return ApiResponse.success("Logged out successfully");
    }

    @GetMapping("/me")
    public ApiResponse<AuthResponse.UserDto> getCurrentUser() {
        String email = getCurrentUserEmail();

        return userRepository.findByEmail(email)
                .map(u -> new AuthResponse.UserDto(u.getId(), u.getEmail(), u.getRole(), u.getFullName(), u.getStatus(), u.getAvatarUrl(), u.getPhoneNumber(), u.getCreatedAt() != null ? u.getCreatedAt().toString() : null))
                .map(ApiResponse::success)
                .orElseThrow(() -> new AppException(AuthErrorCode.NOT_FOUND));
    }

    @PutMapping("/profile")
    public ApiResponse<AuthResponse.UserDto> updateProfile(@Valid @RequestBody com.dealwear.auth_service.dto.UpdateProfileRequest request) {
        String email = getCurrentUserEmail();
        AuthResponse.UserDto updatedUser = authService.updateProfile(request, email);
        return ApiResponse.success(updatedUser);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/users")
    public ApiResponse<List<AuthResponse.UserDto>> getAllUsers() {
        List<AuthResponse.UserDto> users = userRepository.findAll().stream()
                .map(u -> new AuthResponse.UserDto(u.getId(), u.getEmail(), u.getRole(), u.getFullName(), u.getStatus(), u.getAvatarUrl(), u.getPhoneNumber(), u.getCreatedAt() != null ? u.getCreatedAt().toString() : null))
                .toList();
        return ApiResponse.success(users);
    }

    /**
     * Helper: lấy email từ SecurityContext, tránh code lặp.
     */
    private String getCurrentUserEmail() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (principal instanceof UserDetails) {
            return ((UserDetails) principal).getUsername();
        }
        return principal.toString();
    }
}
