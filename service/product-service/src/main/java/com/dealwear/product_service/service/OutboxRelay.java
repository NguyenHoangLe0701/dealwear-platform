package com.dealwear.product_service.service;

import com.dealwear.common_lib.event.ProductEvent;
import com.dealwear.product_service.entity.Outbox;
import com.dealwear.product_service.repository.OutboxRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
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
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private final ObjectMapper objectMapper;
    private static final String TOPIC = "product-events";

    @Scheduled(fixedDelay = 5000) // Quét mỗi 5 giây
    @Transactional
    public void processOutbox() {
        List<Outbox> unprocessedEvents = outboxRepository.findByProcessedFalseOrderByCreatedAtAsc();
        
        if (unprocessedEvents.isEmpty()) return;

        log.info("Processing {} events from Outbox", unprocessedEvents.size());

        for (Outbox outbox : unprocessedEvents) {
            try {
                ProductEvent event = objectMapper.readValue(outbox.getPayload(), ProductEvent.class);
                
                // Gửi đồng bộ lên Kafka và đợi tối đa 5 giây
                kafkaTemplate.send(TOPIC, outbox.getAggregateId(), event).get(5, TimeUnit.SECONDS);

                // Đánh dấu đã xử lý (hoặc xóa đi để tiết kiệm dung lượng DB)
                outbox.setProcessed(true);
                outboxRepository.save(outbox);
                log.info("Successfully synced outbox event {} to Kafka", outbox.getAggregateId());

            } catch (JsonProcessingException e) {
                log.error("Failed to parse event payload from outbox ID: {}", outbox.getId(), e);
            } catch (Exception e) {
                log.error("Failed to send outbox event {} to Kafka: {}", outbox.getAggregateId(), e.getMessage());
                // Không set processed = true để giao dịch sau quét lại và retry
            }
        }
    }
}
