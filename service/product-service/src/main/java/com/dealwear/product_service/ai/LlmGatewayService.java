package com.dealwear.product_service.ai;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.web.reactive.function.client.WebClient;
import java.util.Map;
import java.util.List;

/**
 * LlmGatewayService — Cổng kết nối LLM (Gemini / OpenAI)
 *
 * Chiến lược:
 *  - Giai đoạn 1: Dùng WebClient gọi thẳng Gemini REST API
 *  - Giai đoạn 2: Chuyển sang Spring AI abstraction
 *  - Giai đoạn 3: Fallback chain: Gemini → OpenAI → cached response
 */
@Service
@Slf4j
public class LlmGatewayService {

    private final WebClient webClient;
    private final String apiKey;
    private final String model;

    public LlmGatewayService(WebClient.Builder webClientBuilder,
                             @Value("${ai.gemini.api-key}") String apiKey,
                             @Value("${ai.gemini.model:gemini-1.5-flash}") String model) {
        this.webClient = webClientBuilder.baseUrl("https://generativelanguage.googleapis.com/v1beta/models/").build();
        this.apiKey = apiKey;
        this.model = model;
    }

    /**
     * Gọi Gemini API và trả về text response.
     * Tự động cache kết quả vào Redis theo hash của prompt để tiết kiệm Quota.
     */
    @Cacheable(value = "ai-response", key = "#prompt.hashCode()")
    public String generateText(String prompt) {
        log.info("[AI] Sending prompt to Gemini: {}", prompt);
        try {
            Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                    Map.of("parts", List.of(
                        Map.of("text", prompt)
                    ))
                )
            );

            Map<String, Object> response = webClient.post()
                    .uri(uriBuilder -> uriBuilder
                            .path(model + ":generateContent")
                            .queryParam("key", apiKey)
                            .build())
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(new org.springframework.core.ParameterizedTypeReference<Map<String, Object>>() {})
                    .block(java.time.Duration.ofSeconds(10));

            if (response != null && response.containsKey("candidates")) {
                List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
                if (!candidates.isEmpty()) {
                    Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
                    List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
                    if (parts != null && !parts.isEmpty()) {
                        return (String) parts.get(0).get("text");
                    }
                }
            }
            return "No response generated.";
        } catch (Exception e) {
            log.error("[AI] Error calling Gemini API: {}", e.getMessage());
            return "Error generating response: " + e.getMessage();
        }
    }
}
