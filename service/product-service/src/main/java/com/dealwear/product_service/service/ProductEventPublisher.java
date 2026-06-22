package com.dealwear.product_service.service;

import com.dealwear.common_lib.event.ProductEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import io.hypersistence.tsid.TSID;

@Service
@Slf4j
@RequiredArgsConstructor
public class ProductEventPublisher {

    private final RedisTemplate<String, Object> redisTemplate;
    private static final String TOPIC = "product-events";

    public void publishProductEvent(ProductEvent event) {
        event.setEventId(TSID.fast().toString());
        event.setTimestamp(System.currentTimeMillis());
        
        log.info("Publishing product event: {} for product: {}", event.getEventType(), event.getId());
        redisTemplate.convertAndSend(TOPIC, event);
    }
}
