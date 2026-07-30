package com.dealwear.product_service.ai;

import lombok.Builder;
import lombok.Data;

/**
 * Request/Response DTOs cho AI Service
 *
 * PENDING Sprint 1: Tách thành các file riêng khi cần
 */
public class AiDtos {

    /** Request sinh caption */
    @Data
    @Builder
    public static class CopyRequest {
        private String productName;
        private String category;
        private String tone; // FUNNY | PROFESSIONAL | EMOTIONAL
    }

    /** Response chứa nội dung AI sinh ra */
    @Data
    @Builder
    public static class CopyResponse {
        private String content;
        private String model;       // gemini-1.5-flash / gpt-4o-mini
        private boolean cached;     // true nếu lấy từ Redis cache
        private long latencyMs;
    }

    /** Request chat message */
    @Data
    @Builder
    public static class ChatRequest {
        private String sessionId;
        private String message;
        private String userId;      // null nếu chưa đăng nhập
    }

    /** Response chat */
    @Data
    @Builder
    public static class ChatResponse {
        private String reply;
        private String sessionId;
    }
}
