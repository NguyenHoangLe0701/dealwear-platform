package com.dealwear.ai_service.kafka;

import com.dealwear.common_lib.event.ProductEvent;
import com.dealwear.ai_service.service.RecommendationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

/**
 * ProductEventConsumer — Lắng nghe sự kiện từ product-service qua Kafka
 */
@Component
@Slf4j
@RequiredArgsConstructor
public class ProductEventConsumer {

    private final RecommendationService recommendationService;

    @KafkaListener(topics = "product-events", groupId = "ai-service-group")
    public void handleProductEvent(ProductEvent event) {
        log.info("[Kafka] ProductEvent received: {} for product ID: {}", event.getEventType(), event.getId());

        if (event.getId() == null) {
            log.warn("[Kafka] Event product ID is null, skipping score update.");
            return;
        }

        // Khi nhận được event loại CREATE hoặc VIEW (sự kiện xem sản phẩm)
        if ("CREATE".equalsIgnoreCase(event.getEventType()) || "VIEW".equalsIgnoreCase(event.getEventType())) {
            // Tăng điểm tương tác của sản phẩm phục vụ Recommendation Engine
            recommendationService.incrementProductScore(event.getId(), 1.0);
        }
    }
}
