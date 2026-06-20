package com.dealwear.ai_service.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.util.Set;

/**
 * RecommendationService — Gợi ý sản phẩm cá nhân hóa
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class RecommendationService {

    private final StringRedisTemplate redisTemplate;
    
    private static final String RECOMMENDATION_SCORE_KEY = "dealwear:recommendation:product-scores";

    public void incrementProductScore(String productId, double score) {
        try {
            redisTemplate.opsForZSet().incrementScore(RECOMMENDATION_SCORE_KEY, productId, score);
            log.info("🚀 Incremented interaction score for product: {} by {} in Redis", productId, score);
        } catch (Exception e) {
            log.error("❌ Failed to increment product score in Redis: {}", e.getMessage(), e);
        }
    }

    public Set<String> getTrendingProducts(int limit) {
        try {
            return redisTemplate.opsForZSet().reverseRange(RECOMMENDATION_SCORE_KEY, 0, limit - 1L);
        } catch (Exception e) {
            log.error("❌ Failed to get trending products from Redis: {}", e.getMessage(), e);
            return Set.of();
        }
    }

    public Object getRecommendations(String userId) {
        log.info("[AI Recommend] Getting recommendations for userId={}", userId);
        return getTrendingProducts(10);
    }

    public Object getTrending() {
        log.info("[AI Recommend] Getting trending products");
        return getTrendingProducts(10);
    }
}
