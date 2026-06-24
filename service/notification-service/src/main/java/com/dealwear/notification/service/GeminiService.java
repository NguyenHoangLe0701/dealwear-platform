package com.dealwear.notification.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.List;
import java.util.Map;

@Service
@Slf4j
public class GeminiService {

    private final WebClient webClient;

    @Value("${gemini.api.key}")
    private String apiKey;

    public GeminiService(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.build();
    }

    public String analyzeFlashSaleDeals(String data) {
        if (apiKey == null || apiKey.isEmpty()) {
            log.error(">>> ERROR: API Key bị trống!");
            return "[]";
        }
        String cleanKey = apiKey.trim();
        
        String modelName = "gemini-flash-lite-latest";
        String apiUrl = "https://generativelanguage.googleapis.com/v1beta/models/" + modelName + ":generateContent?key=" + cleanKey;
        
        String prompt = "Dưới đây là danh sách sản phẩm từ trang Flash Sale của Shopee. " +
                "Hãy chọn ra tối đa 5 deal hời nhất (giảm giá sâu nhất hoặc sản phẩm giá trị cao). " +
                "Trả về kết quả dưới dạng JSON array, mỗi đối tượng có: title, price, originalPrice, discountPercentage, link. " +
                "Lưu ý: Nếu không có link trong dữ liệu, hãy để trống. Chỉ trả về JSON, không giải thích gì thêm.\n\n" +
                "Dữ liệu:\n" + data;

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(
                                Map.of("text", prompt)
                        ))
                )
        );

        log.info("🤖 AI Mode: [CALLING GEMINI] Sending {} characters of data...", data.length());
        
        try {
            return webClient.post()
                    .uri(apiUrl)
                    .header("Content-Type", "application/json")
                    .bodyValue(requestBody)
                    .retrieve()
                    .onStatus(status -> status.isError(), clientResponse -> 
                        clientResponse.bodyToMono(String.class).flatMap(errorBody -> {
                            log.error(">>> GOOGLE API ERROR DETAILS: {}", errorBody);
                            return reactor.core.publisher.Mono.error(new RuntimeException("Google API Error"));
                        })
                    )
                    .bodyToMono(Map.class)
                    .map(response -> {
                        // Extract text from Gemini response structure
                        try {
                            @SuppressWarnings("unchecked")
                            List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
                            @SuppressWarnings("unchecked")
                            Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
                            @SuppressWarnings("unchecked")
                            List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
                            String result = (String) parts.get(0).get("text");
                            log.info("🤖 Gemini Analysis Success: {}", result);
                            return result;
                        } catch (Exception e) {
                            log.error("❌ Error parsing Gemini response: {}", e.getMessage());
                            return "[]";
                        }
                    })
                    .block();
        } catch (Exception e) {
            log.error("❌ Failed to call Gemini API: {}", e.getMessage());
            return "[]";
        }
    }

    public String generateSocialContent(String productName, String platform, String tone) {
        if (apiKey == null || apiKey.isEmpty()) {
            log.error(">>> ERROR: API Key bị trống!");
            return "Lỗi: Chưa cấu hình API Key cho AI.";
        }
        String cleanKey = apiKey.trim();
        
        String modelName = "gemini-flash-lite-latest";
        String apiUrl = "https://generativelanguage.googleapis.com/v1beta/models/" + modelName + ":generateContent?key=" + cleanKey;
        
        String prompt = String.format(
            "Đóng vai một chuyên gia marketing Affiliate (%s). Hãy viết 1 bài đăng quảng cáo bán hàng (caption) cho sản phẩm '%s'.\n" +
            "Yêu cầu:\n" +
            "- Nền tảng đăng bài: %s\n" +
            "- Giọng điệu: %s\n" +
            "- Bố cục: Gây chú ý -> Nêu vấn đề/Lợi ích -> Call to Action (Kêu gọi click vào link mua hàng dưới phần bình luận/bio).\n" +
            "- Có sử dụng các emoji phù hợp để làm bài viết sinh động.\n" +
            "- Cung cấp ít nhất 5 hashtag chuẩn SEO.\n" +
            "Kết quả chỉ trả về đoạn caption, không giải thích gì thêm.",
            platform, productName, platform, tone
        );

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(
                                Map.of("text", prompt)
                        ))
                )
        );

        log.info("🤖 AI Mode: [CALLING GEMINI] Generating content for '{}' on {} with tone '{}'", productName, platform, tone);
        
        try {
            return webClient.post()
                    .uri(apiUrl)
                    .header("Content-Type", "application/json")
                    .bodyValue(requestBody)
                    .retrieve()
                    .onStatus(status -> status.isError(), clientResponse -> 
                        clientResponse.bodyToMono(String.class).flatMap(errorBody -> {
                            log.error(">>> GOOGLE API ERROR DETAILS: {}", errorBody);
                            return reactor.core.publisher.Mono.error(new RuntimeException("Google API Error"));
                        })
                    )
                    .bodyToMono(Map.class)
                    .map(response -> {
                        try {
                            @SuppressWarnings("unchecked")
                            List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
                            @SuppressWarnings("unchecked")
                            Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
                            @SuppressWarnings("unchecked")
                            List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
                            String result = (String) parts.get(0).get("text");
                            return result;
                        } catch (Exception e) {
                            log.error("❌ Error parsing Gemini response: {}", e.getMessage());
                            return "Lỗi phân tích phản hồi từ AI.";
                        }
                    })
                    .block();
        } catch (Exception e) {
            log.error("❌ Failed to call Gemini API: {}", e.getMessage());
            return "Lỗi kết nối đến AI Engine.";
        }
    }
}
