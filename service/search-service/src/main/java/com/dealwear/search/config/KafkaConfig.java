package com.dealwear.search.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.listener.DeadLetterPublishingRecoverer;
import org.springframework.kafka.listener.DefaultErrorHandler;
import org.springframework.util.backoff.FixedBackOff;

/**
 * Cấu hình Kafka chuẩn Production:
 * 1. Retry: Tự động thử lại khi gặp lỗi xử lý (ví dụ Elasticsearch downtime).
 * 2. DLQ: Đẩy bản tin lỗi vào topic .DLT sau khi hết lượt thử lại.
 */
@Configuration
@Slf4j
public class KafkaConfig {

    @Bean
    public DefaultErrorHandler kafkaErrorHandler(KafkaTemplate<Object, Object> template) {
        // Cấu hình Recoverer để đẩy vào topic Dead Letter (topic-name.DLT)
        DeadLetterPublishingRecoverer recoverer = new DeadLetterPublishingRecoverer(template);

        // Cấu hình Retry: Thử lại 3 lần, mỗi lần cách nhau 2 giây (2000ms)
        FixedBackOff backOff = new FixedBackOff(2000L, 3L);

        DefaultErrorHandler errorHandler = new DefaultErrorHandler(recoverer, backOff);
        
        // Log thông tin khi xảy ra lỗi
        errorHandler.setRetryListeners((record, ex, deliveryAttempt) -> {
            log.warn("Retry attempt {} for message: {}, error: {}", 
                    deliveryAttempt, record.value(), ex.getMessage());
        });

        return errorHandler;
    }
}
