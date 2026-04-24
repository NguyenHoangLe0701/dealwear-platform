package com.dealwear.auth_service.controller;

import com.dealwear.auth_service.dto.AuthRequest;
import com.dealwear.auth_service.dto.AuthResponse;
import com.dealwear.auth_service.entity.User;
import com.dealwear.auth_service.repository.UserRepository;
import com.dealwear.auth_service.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

import java.util.Map;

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
    public ResponseEntity<?> register(@RequestBody AuthRequest request) {
        if(userRepository.findByEmail(request.getEmail()).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email is already taken!"));
        }
        User user = new User(request.getEmail(), passwordEncoder.encode(request.getPassword()), "ROLE_AFFILIATE", request.getName(), request.getPhone(), "PENDING", null);
        userRepository.save(user);

        // Return token + user so frontend can auto-login after registration
        String token = jwtUtil.generateToken(user.getEmail(), user.getRole());
        String createdAt = user.getCreatedAt() != null ? user.getCreatedAt().toString() : null;
        return ResponseEntity.ok(new AuthResponse(token, user.getId(), user.getEmail(), user.getRole(), user.getFullName(), user.getStatus(), createdAt));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody AuthRequest request) {
        Optional<User> userOptional = userRepository.findByEmail(request.getEmail());
        if (userOptional.isEmpty()) {
            return ResponseEntity.status(401).body(Map.of("message", "Tài khoản hoặc mật khẩu không chính xác"));
        }

        User user = userOptional.get();
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            return ResponseEntity.status(401).body(Map.of("message", "Tài khoản hoặc mật khẩu không chính xác"));
        }

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole());
        String createdAt = user.getCreatedAt() != null ? user.getCreatedAt().toString() : null;
        return ResponseEntity.ok(new AuthResponse(token, user.getId(), user.getEmail(), user.getRole(), user.getFullName(), user.getStatus(), createdAt));
    }

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll().stream()
                .map(u -> new AuthResponse.UserDto(u.getId(), u.getEmail(), u.getRole(), u.getFullName(), u.getStatus(), u.getCreatedAt() != null ? u.getCreatedAt().toString() : null))
                .toList());
    }
}
