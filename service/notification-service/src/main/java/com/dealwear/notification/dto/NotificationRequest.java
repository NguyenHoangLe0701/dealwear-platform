package com.dealwear.notification.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class NotificationRequest {
    
    private Long id;
    
    private String eventId;

    @NotBlank(message = "Recipient userId or email cannot be blank")
    private String recipient;

    @NotNull(message = "Notification type is required (e.g., EMAIL, SMS, PUSH)")
    private Type type;

    @NotBlank(message = "Subject cannot be blank")
    private String subject;

    @NotBlank(message = "Message content cannot be blank")
    private String message;

    private Map<String, Object> metadata;

    public enum Type {
        EMAIL, SMS, PUSH, SYSTEM
    }
}
