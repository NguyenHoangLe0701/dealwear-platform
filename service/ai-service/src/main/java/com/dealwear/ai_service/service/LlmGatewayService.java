package com.dealwear.ai_service.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * LlmGatewayService — Cổng kết nối LLM (Gemini / OpenAI)
 *
 * Chiến lược:
 *  - Giai đoạn 1: Dùng WebClient gọi thẳng Gemini REST API
 *  - Giai đoạn 2: Chuyển sang Spring AI abstraction
 *  - Giai đoạn 3: Fallback chain: Gemini → OpenAI → cached response
 *
 * TODO Sprint 1:
 *  - Implement generateText(String prompt) dùng Gemini API
 *  - Thêm timeout + retry logic
 *  - Cache kết quả vào Redis theo hash của prompt
 */
@Service
@Slf4j
public class LlmGatewayService {

    // TODO: inject WebClient (Gemini), RedisTemplate

    /**
     * Gọi LLM và trả về text response.
     * Placeholder — chưa implement.
     */
    public String generateText(String prompt) {
        log.info("[AI] Prompt: {}", prompt);
        // TODO: gọi Gemini API
        return "TODO: LLM response for prompt";
    }
}
