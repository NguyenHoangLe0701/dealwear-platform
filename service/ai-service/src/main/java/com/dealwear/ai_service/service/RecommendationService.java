package com.dealwear.ai_service.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * RecommendationService — Gợi ý sản phẩm cá nhân hóa
 *
 * TODO Sprint 2:
 *  - getRecommendations(String userId) → dựa trên lịch sử xem + đã lưu
 *  - getTrending() → top sản phẩm được xem nhiều nhất 24h
 *  - getSimilar(String productId) → sản phẩm tương tự (content-based)
 *
 * Data sources:
 *  - Kafka events: product-viewed, product-saved
 *  - Redis: đếm click/view theo sliding window
 *  - product-service: lấy chi tiết sản phẩm
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class RecommendationService {

    // TODO: inject RedisTemplate, ProductServiceClient (Feign)

    public Object getRecommendations(String userId) {
        log.info("[AI Recommend] Getting recommendations for userId={}", userId);
        // TODO: implement
        return null;
    }

    public Object getTrending() {
        log.info("[AI Recommend] Getting trending products");
        // TODO: implement
        return null;
    }
}
