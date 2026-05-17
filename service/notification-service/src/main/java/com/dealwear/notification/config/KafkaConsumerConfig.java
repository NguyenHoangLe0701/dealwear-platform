package com.dealwear.notification.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.listener.DeadLetterPublishingRecoverer;
import org.springframework.kafka.listener.DefaultErrorHandler;
import org.springframework.util.backoff.ExponentialBackOff;

@Configuration
@Slf4j
public class KafkaConsumerConfig {

    /**
     * Production Standard: Retry & Dead Letter Queue (DLQ)
     * Thử lại với Exponential Backoff: 1s, 2s, 4s... max 30s.
     * Nếu vẫn lỗi thì đẩy vào DLQ.
     */
    @Bean
    public DefaultErrorHandler kafkaErrorHandler(KafkaTemplate<Object, Object> template) {
        ExponentialBackOff backOff = new ExponentialBackOff(1000L, 2.0);
        backOff.setMaxInterval(30000L);

        return new DefaultErrorHandler(
                new DeadLetterPublishingRecoverer(template),
                backOff
        );
    }
}
