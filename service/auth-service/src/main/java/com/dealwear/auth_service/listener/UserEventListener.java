package com.dealwear.auth_service.listener;

import com.dealwear.common_lib.event.UserEvent;
import com.dealwear.auth_service.service.AuthService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class UserEventListener {

    private final AuthService authService;

    @KafkaListener(topics = "user-events", groupId = "auth-group")
    public void handleUserEvent(UserEvent event) {
        log.info("📥 [KAFKA] Received UserEvent: ID={}, Email={}, Status={}",
                event.getUserId(), event.getEmail(), event.getStatus());
        
        if ("BANNED".equalsIgnoreCase(event.getStatus())) {
            try {
                authService.revokeAllSessionsForUser(event.getUserId());
                log.info(">>> [KAFKA] Successfully evicted sessions for banned user: {}", event.getEmail());
            } catch (Exception e) {
                log.error(">>> [KAFKA-ERROR] Failed to evict sessions for user {}: {}", event.getEmail(), e.getMessage());
            }
        }
    }
}
