package com.dealwear.auth_service.dto;

public class AuthResponse {
    private String token;
    private UserDto user;

    public AuthResponse(String token, Long id, String email, String role, String fullName, String status, String createdAt) {
        this.token = token;
        this.user = new UserDto(id, email, role, fullName, status, createdAt);
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
    public UserDto getUser() { return user; }
    public void setUser(UserDto user) { this.user = user; }

    public static class UserDto {
        private Long id;
        private String email;
        private String role;
        private String fullName;
        private String status;
        private String createdAt;

        public UserDto(Long id, String email, String role, String fullName, String status, String createdAt) {
            this.id = id;
            this.email = email;
            this.role = role;
            this.fullName = fullName;
            this.status = status;
            this.createdAt = createdAt;
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public String getCreatedAt() { return createdAt; }
        public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
    }
}
