package com.dealwear.ai_service;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * AI Service — Entry point
 * Port: 8087
 *
 * Chức năng:
 *  - AI Copywriter: sinh caption / hashtag / mô tả sản phẩm
 *  - AI Chat Assistant: tư vấn outfit theo ngôn ngữ tự nhiên
 *  - Recommendation Engine: gợi ý sản phẩm cá nhân hóa
 *  - Deal Hunter: phát hiện giảm giá và badge tự động
 */
@SpringBootApplication(scanBasePackages = "com.dealwear")
@EnableDiscoveryClient
@EnableScheduling
public class AiServiceApplication {

    public static void main(String[] args) {
        SpringApplication.run(AiServiceApplication.class, args);
    }
}
