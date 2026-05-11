package com.dealwear.notification.kafka;

import com.dealwear.common_lib.event.NotificationEvent;
import com.dealwear.notification.dto.NotificationRequest;
import com.dealwear.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Service
@Slf4j
@RequiredArgsConstructor
public class NotificationConsumer {

    private final NotificationService notificationService;

    @KafkaListener(topics = "notification-topic", groupId = "notification-group")
    public void consume(NotificationEvent event) {
        log.info("Received notification event from Kafka: {}", event.getEventId());
        
        try {
            // Map event to request
            NotificationRequest request = NotificationRequest.builder()
                    .eventId(event.getEventId())
                    .recipient(event.getRecipient())
                    .type(NotificationRequest.Type.valueOf(event.getType()))
                    .subject(event.getSubject())
                    .message(event.getMessage())
                    .metadata(event.getMetadata())
                    .build();

            notificationService.processNotification(request);
            log.info("Successfully processed notification event: {}", event.getEventId());
        } catch (Exception e) {
            log.error("Failed to process notification event: {}. Error: {}", event.getEventId(), e.getMessage());
            // Error will be handled by DefaultErrorHandler (Retry & DLQ)
            throw e; 
        }
    }
}
