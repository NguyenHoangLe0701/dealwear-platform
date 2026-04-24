package com.dealwear.auth_service.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {
    private String token;
    private UserDto user;

    public AuthResponse(String token, Long id, String email, String role, String fullName, String status, String createdAt) {
        this.token = token;
        this.user = new UserDto(id, email, role, fullName, status, createdAt);
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserDto {
        private Long id;
        private String email;
        private String role;
        private String fullName;
        private String status;
        private String createdAt;
    }
}
