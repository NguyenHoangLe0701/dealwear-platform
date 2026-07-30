package com.dealwear.notification.model;

import com.dealwear.common_lib.entity.generator.TsidGenerated;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.fasterxml.jackson.databind.ser.std.ToStringSerializer;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "notifications")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Notification {

    @Id
    @TsidGenerated
    @JsonSerialize(using = ToStringSerializer.class)
    private Long id;

    private String recipient;
    private String title;
    
    @Column(columnDefinition = "TEXT")
    private String message;

    private String actionUrl;

    @Enumerated(EnumType.STRING)
    private NotificationType type;

    @Column(unique = true)
    private String eventId;

    private boolean isRead;
    private LocalDateTime createdAt;

    public enum NotificationType {
        EMAIL, SMS, PUSH, SYSTEM
    }

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now(java.time.ZoneId.systemDefault());
        isRead = false;
    }
}
