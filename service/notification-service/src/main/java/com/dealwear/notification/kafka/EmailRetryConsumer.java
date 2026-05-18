package com.dealwear.notification.kafka;

import com.dealwear.notification.dto.NotificationRequest;
import com.dealwear.notification.handler.EmailHandler;
import com.dealwear.notification.util.MaskingUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

@Component
@RequiredArgsConstructor
@Slf4j
public class EmailRetryConsumer {

    private final EmailHandler emailHandler;
    private final ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(5);

    @KafkaListener(topics = "email-retry-events", groupId = "notification-retry-group")
    public void consumeRetryEvent(NotificationRequest request) {
        log.info("⏳ Received failed email from [email-retry-events] for {}. Scheduling retry in 5 minutes...", MaskingUtils.maskEmail(request.getRecipient()));
        
        // Use a background scheduler to avoid blocking the Kafka consumer thread (Preventing Partition Rebalance Timeout)
        scheduler.schedule(() -> {
            try {
                log.info("🔄 Executing 5-minute delayed retry for: {}", MaskingUtils.maskEmail(request.getRecipient()));
                // If it fails again, EmailHandler will catch it and push back to Kafka, 
                // forming an automatic retry loop every 5 minutes as required.
                emailHandler.handle(request);
            } catch (Exception e) {
                log.error("❌ Retry execution failed for {}: {}", MaskingUtils.maskEmail(request.getRecipient()), e.getMessage());
            }
        }, 5, TimeUnit.MINUTES);
    }
}
