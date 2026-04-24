package com.dealwear.auth_service.controller;

import com.dealwear.auth_service.dto.AuthRequest;
import com.dealwear.auth_service.dto.AuthResponse;
import com.dealwear.auth_service.entity.User;
import com.dealwear.auth_service.exception.AuthErrorCode;
import com.dealwear.auth_service.repository.UserRepository;
import com.dealwear.auth_service.security.JwtUtil;
import com.dealwear.common_lib.dto.ApiResponse;
import com.dealwear.common_lib.exception.AppException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/register")
    public ApiResponse<AuthResponse> register(@RequestBody AuthRequest request) {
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

        // Return token + user so frontend can auto-login after registration
        String token = jwtUtil.generateToken(user.getEmail(), user.getRole());
        String createdAt = user.getCreatedAt() != null ? user.getCreatedAt().toString() : null;
        return ApiResponse.success(new AuthResponse(token, user.getId(), user.getEmail(), user.getRole(), user.getFullName(), user.getStatus(), createdAt));
    }

    @PostMapping("/login")
    public ApiResponse<AuthResponse> login(@RequestBody AuthRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new AppException(AuthErrorCode.INVALID_CREDENTIALS));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new AppException(AuthErrorCode.INVALID_CREDENTIALS);
        }

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole());
        String createdAt = user.getCreatedAt() != null ? user.getCreatedAt().toString() : null;
        return ApiResponse.success(new AuthResponse(token, user.getId(), user.getEmail(), user.getRole(), user.getFullName(), user.getStatus(), createdAt));
    }

    @GetMapping("/users")
    public ApiResponse<List<AuthResponse.UserDto>> getAllUsers() {
        List<AuthResponse.UserDto> users = userRepository.findAll().stream()
                .map(u -> new AuthResponse.UserDto(u.getId(), u.getEmail(), u.getRole(), u.getFullName(), u.getStatus(), u.getCreatedAt() != null ? u.getCreatedAt().toString() : null))
                .toList();
        return ApiResponse.success(users);
    }
}
