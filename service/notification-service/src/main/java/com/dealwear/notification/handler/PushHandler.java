package com.dealwear.notification.handler;

import com.dealwear.notification.dto.NotificationRequest;
import com.dealwear.notification.config.RedisWebSocketConfig;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Component;

import java.util.Map;

import com.dealwear.notification.util.MaskingUtils;

@Component
@Slf4j
@RequiredArgsConstructor
public class PushHandler implements NotificationHandler {

    private final RedisTemplate<String, Object> redisTemplate;

    @Override
    public void handle(NotificationRequest request) {
        log.info(">>> BROADCASTING PUSH NOTIFICATION via Redis: Title: {}", request.getSubject());

        // Publish to Redis Channel — all notification-service instances will receive this
        redisTemplate.convertAndSend(RedisWebSocketConfig.NOTIFICATION_CHANNEL, request);
    }

    @Override
    public boolean supports(NotificationRequest.Type type) {
        return type == NotificationRequest.Type.PUSH || type == NotificationRequest.Type.SYSTEM;
    }
}
