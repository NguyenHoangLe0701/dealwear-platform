package com.dealwear.auth_service.controller;

import com.dealwear.auth_service.dto.AuthRequest;
import com.dealwear.auth_service.dto.AuthResponse;
import com.dealwear.auth_service.dto.RefreshTokenRequest;
import com.dealwear.auth_service.repository.UserRepository;
import com.dealwear.auth_service.service.AuthService;
import com.dealwear.common_lib.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final UserRepository userRepository;

    @PostMapping("/register")
    public ApiResponse<AuthResponse> register(@RequestBody AuthRequest request) {
        AuthResponse response = authService.register(request);
        return ApiResponse.success(response);
    }

    @PostMapping("/login")
    public ApiResponse<AuthResponse> login(@RequestBody AuthRequest request) {
        AuthResponse response = authService.login(request);
        return ApiResponse.success(response);
    }

    @PostMapping("/refresh")
    public ApiResponse<AuthResponse> refreshToken(@RequestBody RefreshTokenRequest request) {
        String newAccessToken = authService.refreshToken(request.getRefreshToken());
        // Simple response for refresh token for now
        AuthResponse response = new AuthResponse();
        response.setToken(newAccessToken);
        response.setRefreshToken(request.getRefreshToken()); // return the same valid refresh token
        return ApiResponse.success(response);
    }

    @GetMapping("/me")
    public ApiResponse<AuthResponse.UserDto> getCurrentUser() {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String email;
        if (principal instanceof UserDetails) {
            email = ((UserDetails) principal).getUsername();
        } else {
            email = principal.toString();
        }

        return userRepository.findByEmail(email)
                .map(u -> new AuthResponse.UserDto(u.getId(), u.getEmail(), u.getRole(), u.getFullName(), u.getStatus(), u.getAvatarUrl(), u.getPhoneNumber(), u.getCreatedAt() != null ? u.getCreatedAt().toString() : null))
                .map(ApiResponse::success)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @PutMapping("/profile")
    public ApiResponse<AuthResponse.UserDto> updateProfile(@RequestBody com.dealwear.auth_service.dto.UpdateProfileRequest request) {
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        String email;
        if (principal instanceof UserDetails) {
            email = ((UserDetails) principal).getUsername();
        } else {
            email = principal.toString();
        }
        AuthResponse.UserDto updatedUser = authService.updateProfile(request, email);
        return ApiResponse.success(updatedUser);
    }

    @GetMapping("/users")
    public ApiResponse<List<AuthResponse.UserDto>> getAllUsers() {
        List<AuthResponse.UserDto> users = userRepository.findAll().stream()
                .map(u -> new AuthResponse.UserDto(u.getId(), u.getEmail(), u.getRole(), u.getFullName(), u.getStatus(), u.getAvatarUrl(), u.getPhoneNumber(), u.getCreatedAt() != null ? u.getCreatedAt().toString() : null))
                .toList();
        return ApiResponse.success(users);
    }
}
