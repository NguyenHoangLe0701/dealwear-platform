package com.dealwear.auth_service.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_sessions", indexes = {
    @Index(name = "idx_session_user_id", columnList = "userId"),
    @Index(name = "idx_session_session_id", columnList = "sessionId")
})
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String sessionId; // UUID for token identification

    @Column(nullable = false)
    private Long userId;

    private String token; // Access Token or Refresh Token ID

    private String ipAddress;
    
    private String deviceName; // Chrome, Safari, etc.
    
    private String osName; // Windows, iOS, MacOS, etc.
    
    private String location; // Hồ Chí Minh, VN, etc.

    private LocalDateTime loginTime;
    
    private LocalDateTime lastActivity;
    
    private boolean isCurrent; // Đánh dấu là phiên hiện tại

    @PrePersist
    protected void onCreate() {
        loginTime = LocalDateTime.now();
        lastActivity = LocalDateTime.now();
    }
}
