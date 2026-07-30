package com.dealwear.product_service.ai;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.reactive.function.client.WebClient;

/**
 * AiConfig — Cấu hình cho AI Service
 *
 * PENDING Sprint 1:
 *  - Thêm @Value cho GEMINI_API_KEY, OPENAI_API_KEY
 *  - Cấu hình Redis CacheManager
 *  - Cấu hình timeout cho WebClient
 */
@Configuration
public class AiConfig {

    /**
     * WebClient để gọi Gemini API (hoặc OpenAI).
     * Base URL sẽ được override khi implement từng service.
     */
    @Bean
    public WebClient geminiWebClient() {
        return WebClient.builder()
                .baseUrl("https://generativelanguage.googleapis.com")
                // PENDING: thêm Authorization header với API key từ env
                .build();
    }

    @Bean
    public WebClient openAiWebClient() {
        return WebClient.builder()
                .baseUrl("https://api.openai.com")
                // PENDING: thêm Authorization Bearer header từ env
                .build();
    }
}
