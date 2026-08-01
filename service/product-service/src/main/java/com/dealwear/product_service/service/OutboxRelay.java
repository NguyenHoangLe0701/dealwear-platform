package com.dealwear.product_service.service;

import com.dealwear.common_lib.event.ProductEvent;
import com.dealwear.product_service.entity.Outbox;
import com.dealwear.product_service.repository.OutboxRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.concurrent.TimeUnit;

@Component
@Slf4j
@RequiredArgsConstructor
public class OutboxRelay {

    private final OutboxRepository outboxRepository;
    private final RedisTemplate<String, Object> redisTemplate;
    private final ObjectMapper objectMapper;
    private static final String TOPIC = "product-events";

    @Scheduled(fixedDelay = 5000) // Quét mỗi 5 giây
    @Transactional
    public void processOutbox() {
        List<Outbox> unprocessedEvents = outboxRepository.findByProcessedFalseOrderByCreatedAtAsc(org.springframework.data.domain.PageRequest.of(0, 100));
        
        if (unprocessedEvents.isEmpty()) return;

        log.info("Processing batch of {} events from Outbox", unprocessedEvents.size());

        for (Outbox outbox : unprocessedEvents) {
            try {
                ProductEvent event = objectMapper.readValue(outbox.getPayload(), ProductEvent.class);
                
                // Gửi đồng bộ lên Redis
                redisTemplate.convertAndSend(TOPIC, event);

                // Đánh dấu đã xử lý
                outbox.setProcessed(true);
                outboxRepository.save(outbox);
                log.info("Successfully synced outbox event {} to Redis", outbox.getAggregateId());

            } catch (JsonProcessingException e) {
                log.error("Failed to parse event payload from outbox ID: {}. Marking as processed to prevent poison pill loop.", outbox.getId(), e);
                outbox.setProcessed(true);
                outboxRepository.save(outbox);
            } catch (Exception e) {
                log.error("Failed to send outbox event {} to Redis: {}", outbox.getAggregateId(), e.getMessage());
                // Không set processed = true để giao dịch sau quét lại và retry
            }
        }
    }
}
