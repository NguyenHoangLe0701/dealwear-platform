package com.dealwear.auth_service.entity;

import com.dealwear.common_lib.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Index;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.experimental.SuperBuilder;

@Entity
@Table(name = "user_sessions", indexes = {
    @Index(name = "idx_session_user_id", columnList = "userId"),
    @Index(name = "idx_session_session_id", columnList = "sessionId")
})
@Getter
@Setter
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
public class UserSession extends BaseEntity {

    @Column(unique = true)
    private String sessionId; // TSID for token identification

    @Column(nullable = false)
    private Long userId;

    private String token; // Access Token or Refresh Token ID

    private String ipAddress;
    
    private String deviceName; // Chrome, Safari, etc.
    
    private String osName; // Windows, iOS, MacOS, etc.
    
    private String location; // Hồ Chí Minh, VN, etc.

    private boolean isCurrent; // Đánh dấu là phiên hiện tại
}
