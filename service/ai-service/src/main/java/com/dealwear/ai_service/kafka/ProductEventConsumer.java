package com.dealwear.ai_service.kafka;

import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

/**
 * ProductEventConsumer — Lắng nghe sự kiện từ product-service qua Kafka
 *
 * Topics:
 *  - product-viewed : user xem một sản phẩm → cập nhật recommendation engine
 *  - product-saved  : user lưu sản phẩm → theo dõi giá (Deal Hunter)
 *  - product-updated: giá sản phẩm thay đổi → kiểm tra deal
 *
 * TODO Sprint 2:
 *  - Implement các listener thực sự
 *  - Lưu view count vào Redis sorted set (ZADD)
 */
@Component
@Slf4j
public class ProductEventConsumer {

    // TODO: inject RecommendationService, DealHunterService, RedisTemplate

    @KafkaListener(topics = "product-viewed", groupId = "ai-service-group")
    public void onProductViewed(String event) {
        log.info("[Kafka] product-viewed event received: {}", event);
        // TODO: parse event, cập nhật Redis sorted set cho recommendation
    }

    @KafkaListener(topics = "product-saved", groupId = "ai-service-group")
    public void onProductSaved(String event) {
        log.info("[Kafka] product-saved event received: {}", event);
        // TODO: đăng ký theo dõi giá cho DealHunter
    }

    @KafkaListener(topics = "product-updated", groupId = "ai-service-group")
    public void onProductUpdated(String event) {
        log.info("[Kafka] product-updated event received: {}", event);
        // TODO: kiểm tra biến động giá, kích hoạt DealHunter nếu cần
    }
}
