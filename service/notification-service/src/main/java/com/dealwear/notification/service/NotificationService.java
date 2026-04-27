package com.dealwear.notification.service;

import com.dealwear.notification.dto.NotificationRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@Slf4j
@RequiredArgsConstructor
public class NotificationService {

    private final SimpMessagingTemplate messagingTemplate;

    public void processNotification(NotificationRequest request) {
        log.info("Processing notification request of type: {}", request.getType());

        switch (request.getType()) {
            case EMAIL:
                sendEmail(request.getRecipient(), request.getSubject(), request.getMessage());
                break;
            case SMS:
                sendSms(request.getRecipient(), request.getMessage());
                break;
            case PUSH:
                sendPushNotification(request.getRecipient(), request.getSubject(), request.getMessage());
                break;
            default:
                log.warn("Unknown notification type: {}", request.getType());
        }
    }

    private void sendEmail(String recipient, String subject, String message) {
        // Here you would integrate with JavaMailSender or an API like SendGrid
        log.info(">>> MOCK SENDING EMAIL to: [{}]", recipient);
        log.info(">>> Subject: {}", subject);
        log.info(">>> Body: {}", message);
        log.info(">>> Status: SENT SUCCESSFULLY");
    }

    private void sendSms(String phoneNumber, String message) {
        // Here you would integrate with Twilio or AWS SNS
        log.info(">>> MOCK SENDING SMS to: [{}]", phoneNumber);
        log.info(">>> Message: {}", message);
        log.info(">>> Status: SENT SUCCESSFULLY");
    }

    private void sendPushNotification(String deviceToken, String title, String body) {
        log.info(">>> PUSHING REAL-TIME NOTIFICATION: Title: {}, Body: {}", title, body);
        
        // Push to public topic for now (all connected users)
        // In a real app, you would use messagingTemplate.convertAndSendToUser()
        messagingTemplate.convertAndSend("/topic/public", Map.of(
            "title", title,
            "message", body,
            "time", "Vừa xong",
            "type", "system"
        ));
        
        log.info(">>> Status: PUSHED TO WEBSOCKET SUCCESSFULLY");
    }
}
