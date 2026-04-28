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
    private final com.dealwear.notification.repository.NotificationRepository notificationRepository;

    public void processNotification(NotificationRequest request) {
        log.info("Processing notification request of type: {} for recipient: {}", request.getType(), request.getRecipient());

        // Save to Database
        com.dealwear.notification.model.Notification notification = com.dealwear.notification.model.Notification.builder()
                .recipient(request.getRecipient())
                .title(request.getSubject())
                .message(request.getMessage())
                .type(com.dealwear.notification.model.Notification.NotificationType.valueOf(request.getType().name()))
                .build();
        
        notificationRepository.save(notification);

        switch (request.getType()) {
            case PUSH:
            case SYSTEM:
                sendPushNotification(request.getRecipient(), request.getSubject(), request.getMessage(), request.getType().name());
                break;
            case EMAIL:
                sendEmail(request.getRecipient(), request.getSubject(), request.getMessage());
                break;
            case SMS:
                sendSms(request.getRecipient(), request.getMessage());
                break;
            default:
                log.warn("Unknown notification type: {}", request.getType());
        }
    }

    public java.util.List<com.dealwear.notification.model.Notification> getNotifications(String userId) {
        // Fetch notifications for the specific user AND public announcements (recipient = 'ALL_USERS')
        java.util.List<com.dealwear.notification.model.Notification> allNotifications = new java.util.ArrayList<>();
        allNotifications.addAll(notificationRepository.findByRecipientOrderByCreatedAtDesc(userId));
        
        if (!"ALL_USERS".equals(userId)) {
             allNotifications.addAll(notificationRepository.findByRecipientOrderByCreatedAtDesc("ALL_USERS"));
        }
        
        allNotifications.sort((n1, n2) -> n2.getCreatedAt().compareTo(n1.getCreatedAt()));
        return allNotifications;
    }

    public void markAsRead(Long id) {
        notificationRepository.findById(id).ifPresent(n -> {
            n.setRead(true);
            notificationRepository.save(n);
        });
    }

    private void sendPushNotification(String recipient, String title, String body, String type) {
        log.info(">>> PUSHING REAL-TIME NOTIFICATION to [{}]: Title: {}, Body: {}", recipient, title, body);
        
        java.util.Map<String, Object> payload = java.util.Map.of(
            "title", title,
            "message", body,
            "time", "Vừa xong",
            "type", type
        );

        if ("ALL_USERS".equals(recipient)) {
            messagingTemplate.convertAndSend("/topic/announcements", payload);
        } else {
            messagingTemplate.convertAndSendToUser(recipient, "/queue/notifications", payload);
        }
        
        log.info(">>> Status: PUSHED TO WEBSOCKET SUCCESSFULLY");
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


}
