package com.dealwear.notification.handler;

import com.dealwear.notification.dto.NotificationRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Component;

import java.util.Map;

import com.dealwear.notification.util.MaskingUtils;

@Component
@Slf4j
@RequiredArgsConstructor
public class PushHandler implements NotificationHandler {

    private final SimpMessagingTemplate messagingTemplate;

    @Override
    public void handle(NotificationRequest request) {
        log.info(">>> PUSHING REAL-TIME NOTIFICATION to [{}]: Title: {}", 
                MaskingUtils.maskRecipient(request.getRecipient()), request.getSubject());

        Map<String, Object> payload = Map.of(
            "title", request.getSubject(),
            "message", request.getMessage(),
            "time", "Vừa xong",
            "type", request.getType().name()
        );

        if ("ALL_USERS".equals(request.getRecipient())) {
            messagingTemplate.convertAndSend("/topic/announcements", payload);
        } else {
            messagingTemplate.convertAndSendToUser(request.getRecipient(), "/queue/notifications", payload);
        }

        log.info(">>> Status: PUSHED TO WEBSOCKET SUCCESSFULLY");
    }

    @Override
    public boolean supports(NotificationRequest.Type type) {
        return type == NotificationRequest.Type.PUSH || type == NotificationRequest.Type.SYSTEM;
    }
}
