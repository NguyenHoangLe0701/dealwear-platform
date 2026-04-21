package com.dealwear.notification.service;

import com.dealwear.notification.dto.NotificationRequest;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class NotificationService {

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
        // Here you would integrate with Firebase Cloud Messaging (FCM)
        log.info(">>> MOCK SENDING PUSH NOTIFICATION to device: [{}]", deviceToken);
        log.info(">>> Title: {}, Body: {}", title, body);
        log.info(">>> Status: SENT SUCCESSFULLY");
    }
}
