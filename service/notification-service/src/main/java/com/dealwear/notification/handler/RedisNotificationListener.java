package com.dealwear.notification.handler;

import com.dealwear.notification.dto.NotificationRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.connection.Message;
import org.springframework.data.redis.connection.MessageListener;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

import java.util.Map;

/**
 * RedisNotificationListener — Lắng nghe tin nhắn từ Redis Pub/Sub và
 * đẩy xuống WebSocket cho người dùng đang kết nối tại instance này.
 */
@Component
@Slf4j
@RequiredArgsConstructor
public class RedisNotificationListener implements MessageListener {

    private static final String ACTION_URL_KEY = "actionUrl";

    private final SimpMessagingTemplate messagingTemplate;
    private final RedisTemplate<String, Object> redisTemplate;

    @Override
    public void onMessage(Message message, byte[] pattern) {
        try {
            // Sử dụng serializer cấu hình chung trong RedisConfig để deserialize
            NotificationRequest request = (NotificationRequest) redisTemplate.getValueSerializer()
                    .deserialize(message.getBody());
            
            if (request == null) return;
            
            log.debug("Received distributed notification for: {}", request.getRecipient());

            String actionUrl = null;
            if (request.getMetadata() != null) {
                if (request.getMetadata().containsKey(ACTION_URL_KEY)) {
                    actionUrl = (String) request.getMetadata().get(ACTION_URL_KEY);
                } else if (request.getMetadata().containsKey("campaignUrl")) {
                    actionUrl = (String) request.getMetadata().get("campaignUrl");
                }
            }

            Long notifyId = request.getId() != null ? request.getId() : System.currentTimeMillis();
            Map<String, Object> payload = Map.of(
                "id", notifyId,
                "title", request.getSubject(),
                "message", request.getMessage(),
                ACTION_URL_KEY, actionUrl != null ? actionUrl : "",
                "time", "Vừa xong",
                "type", request.getType().name()
            );

            // Gửi qua WebSocket
            if ("ALL_USERS".equals(request.getRecipient())) {
                messagingTemplate.convertAndSend("/topic/announcements", payload);
            } else {
                messagingTemplate.convertAndSendToUser(request.getRecipient(), "/queue/notifications", payload);
            }

        } catch (Exception e) {
            log.error("Failed to process distributed notification message", e);
        }
    }
}
