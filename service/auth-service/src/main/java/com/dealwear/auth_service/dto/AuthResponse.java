package com.dealwear.auth_service.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuthResponse {
    private String token;
    private String refreshToken;
    private UserDto user;
    private boolean requiresMfa;
    private String mfaType;
    private String tempToken;

    public AuthResponse(String token, String refreshToken, Long id, String email, String role, String fullName, String status, String avatarUrl, String phoneNumber, String createdAt, boolean mfaEnabled, String mfaType) {
        this.token = token;
        this.refreshToken = refreshToken;
        this.user = new UserDto(id, email, role, fullName, status, avatarUrl, phoneNumber, createdAt, mfaEnabled, mfaType);
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class UserDto {
        private Long id;
        private String email;
        private String role;
        private String fullName;
        private String status;
        private String avatarUrl;
        private String phoneNumber;
        private String createdAt;
        private boolean mfaEnabled;
        private String mfaType;
    }
}
