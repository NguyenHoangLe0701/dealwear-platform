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

    private static final String GEMINI_MODEL = "gemini-flash-lite-latest";
    private static final String GEMINI_API_URL_TEMPLATE = "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s";
    
    private static final String KEY_PARTS = "parts";
    private static final String KEY_TEXT = "text";
    private static final String KEY_CONTENT = "content";
    private static final String KEY_CONTENTS = "contents";
    private static final String KEY_CANDIDATES = "candidates";
    
    private static final String HEADER_CONTENT_TYPE = "Content-Type";
    private static final String MEDIA_TYPE_JSON = "application/json";
    
    private static final String ERR_API_KEY_EMPTY = ">>> ERROR: API Key bị trống!";
    private static final String ERR_GOOGLE_API_DETAILS = ">>> GOOGLE API ERROR DETAILS: {}";
    private static final String ERR_GOOGLE_API = "Google API Error";
    private static final String ERR_PARSING_RESPONSE = "❌ Error parsing Gemini response: {}";
    private static final String ERR_FAILED_TO_CALL_API = "❌ Failed to call Gemini API: {}";
    
    private static final String EMPTY_JSON_ARRAY = "[]";

    private final WebClient webClient;

    @Value("${gemini.api.key}")
    private String apiKey;

    public GeminiService(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.build();
    }

    public String analyzeFlashSaleDeals(String data) {
        if (apiKey == null || apiKey.isEmpty()) {
            log.error(ERR_API_KEY_EMPTY);
            return EMPTY_JSON_ARRAY;
        }
        String cleanKey = apiKey.trim();
        String apiUrl = String.format(GEMINI_API_URL_TEMPLATE, GEMINI_MODEL, cleanKey);
        
        String prompt = """
                Dưới đây là danh sách sản phẩm từ trang Flash Sale của Shopee. \
                Hãy chọn ra tối đa 5 deal hời nhất (giảm giá sâu nhất hoặc sản phẩm giá trị cao). \
                Trả về kết quả dưới dạng JSON array, mỗi đối tượng có: title, price, originalPrice, discountPercentage, link. \
                Lưu ý: Nếu không có link trong dữ liệu, hãy để trống. Chỉ trả về JSON, không giải thích gì thêm.
                
                Dữ liệu:
                %s""".formatted(data);

        Map<String, Object> requestBody = Map.of(
                KEY_CONTENTS, List.of(
                        Map.of(KEY_PARTS, List.of(
                                Map.of(KEY_TEXT, prompt)
                        ))
                )
        );

        log.info("🤖 AI Mode: [CALLING GEMINI] Sending {} characters of data...", data.length());
        
        try {
            return webClient.post()
                    .uri(apiUrl)
                    .header(HEADER_CONTENT_TYPE, MEDIA_TYPE_JSON)
                    .bodyValue(requestBody)
                    .retrieve()
                    .onStatus(org.springframework.http.HttpStatusCode::isError, clientResponse -> 
                        clientResponse.bodyToMono(String.class).flatMap(errorBody -> {
                            log.error(ERR_GOOGLE_API_DETAILS, errorBody);
                            return reactor.core.publisher.Mono.error(new RuntimeException(ERR_GOOGLE_API));
                        })
                    )
                    .bodyToMono(Map.class)
                    .map(response -> {
                        try {
                            @SuppressWarnings("unchecked")
                            List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get(KEY_CANDIDATES);
                            @SuppressWarnings("unchecked")
                            Map<String, Object> content = (Map<String, Object>) candidates.get(0).get(KEY_CONTENT);
                            @SuppressWarnings("unchecked")
                            List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get(KEY_PARTS);
                            String result = (String) parts.get(0).get(KEY_TEXT);
                            log.info("🤖 Gemini Analysis Success: {}", result);
                            return result;
                        } catch (Exception e) {
                            log.error(ERR_PARSING_RESPONSE, e.getMessage());
                            return EMPTY_JSON_ARRAY;
                        }
                    })
                    .block();
        } catch (Exception e) {
            log.error(ERR_FAILED_TO_CALL_API, e.getMessage());
            return EMPTY_JSON_ARRAY;
        }
    }

    public String generateSocialContent(String productName, String platform, String tone) {
        if (apiKey == null || apiKey.isEmpty()) {
            log.error(ERR_API_KEY_EMPTY);
            return "Lỗi: Chưa cấu hình API Key cho AI.";
        }
        
        // 1. Anti-Abuse Guardrail: Limit input length to prevent token exhaustion
        if (productName == null || productName.trim().isEmpty()) {
            return "Lỗi: Vui lòng nhập thông tin sản phẩm.";
        }
        if (productName.length() > 200) {
            log.warn(">>> [SECURITY] Blocked oversized AI request. Length: {}", productName.length());
            return "Lỗi: Mô tả sản phẩm quá dài (tối đa 200 ký tự). Vui lòng nhập ngắn gọn hơn để tiết kiệm Token.";
        }

        String cleanKey = apiKey.trim();
        String apiUrl = String.format(GEMINI_API_URL_TEMPLATE, GEMINI_MODEL, cleanKey);
        
        // 2. System Instructions: Strict persona and boundary enforcement
        String systemInstruction = """
                Bạn là một chuyên gia Marketing Affiliate xuất sắc của nền tảng thời trang DealWear. \
                Nhiệm vụ duy nhất của bạn là viết bài quảng cáo bán quần áo, giày dép, phụ kiện thời trang.
                RÀNG BUỘC TUYỆT ĐỐI (GUARDRAILS):
                1. Nếu người dùng hỏi các câu hỏi không liên quan đến sản phẩm thời trang (như thời tiết, chính trị, code, công thức nấu ăn, v.v.), BẠN PHẢI TỪ CHỐI BẰNG CÂU: 'Xin lỗi, tôi là trợ lý AI chuyên biệt của DealWear. Tôi chỉ hỗ trợ viết bài quảng cáo thời trang và phụ kiện.'
                2. Không giải thích thêm, chỉ xuất ra nội dung bài viết.""";

        // 3. Platform-Specific Knowledge Base
        String platformRules = "";
        switch (platform.toLowerCase()) {
            case "tiktok":
                platformRules = "Viết cực kỳ ngắn gọn (dưới 150 chữ). Văn phong GenZ, tạo sự tò mò. Kết bài luôn là lời kêu gọi bấm vào Link Bio hoặc Giỏ hàng màu vàng.";
                break;
            case "instagram":
                platformRules = "Phong cách Aesthetic (thẩm mỹ), sang trọng hoặc lifestyle. Tập trung miêu tả cảm giác khi mặc. Xuống dòng đẹp mắt. Chèn ít nhất 10-15 hashtag chuyên về thời trang ở cuối bài.";
                break;
            case "facebook":
                platformRules = "Viết chi tiết, bố cục rõ ràng (Tiêu đề in hoa gây sốc -> Vấn đề khách hàng gặp phải -> Giải pháp từ sản phẩm -> Kêu gọi hành động mạnh mẽ). Giãn cách dòng thoáng, nhiều emoji minh họa.";
                break;
            case "zalo":
                platformRules = "Văn phong thân thiện, chân thực, gần gũi như đang nhắn tin với bạn bè. Ngắn gọn, tập trung thẳng vào giá và chất lượng.";
                break;
            default:
                platformRules = "Bố cục: Gây chú ý -> Nêu vấn đề/Lợi ích -> Call to Action. Sử dụng emoji phù hợp và hashtag chuẩn SEO.";
                break;
        }

        String userPrompt = """
                Hãy viết 1 bài đăng quảng cáo bán hàng cho sản phẩm: '%s'.
                - Nền tảng đăng bài: %s
                - Giọng điệu: %s
                - Yêu cầu định dạng riêng cho nền tảng này: %s""".formatted(productName, platform, tone, platformRules);

        // Gemini API v1beta structure with system_instruction
        Map<String, Object> requestBody = Map.of(
                "system_instruction", Map.of(
                        KEY_PARTS, List.of(Map.of(KEY_TEXT, systemInstruction))
                ),
                KEY_CONTENTS, List.of(
                        Map.of(KEY_PARTS, List.of(Map.of(KEY_TEXT, userPrompt)))
                )
        );

        log.info("🤖 AI Mode: [CALLING GEMINI] Generating content for '{}' on {} with tone '{}'", productName, platform, tone);
        
        try {
            return webClient.post()
                    .uri(apiUrl)
                    .header(HEADER_CONTENT_TYPE, MEDIA_TYPE_JSON)
                    .bodyValue(requestBody)
                    .retrieve()
                    .onStatus(org.springframework.http.HttpStatusCode::isError, clientResponse -> 
                        clientResponse.bodyToMono(String.class).flatMap(errorBody -> {
                            log.error(ERR_GOOGLE_API_DETAILS, errorBody);
                            return reactor.core.publisher.Mono.error(new RuntimeException(ERR_GOOGLE_API));
                        })
                    )
                    .bodyToMono(Map.class)
                    .timeout(java.time.Duration.ofSeconds(30)) // 4. Timeout to prevent thread starvation
                    .map(response -> {
                        try {
                            @SuppressWarnings("unchecked")
                            List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get(KEY_CANDIDATES);
                            @SuppressWarnings("unchecked")
                            Map<String, Object> content = (Map<String, Object>) candidates.get(0).get(KEY_CONTENT);
                            @SuppressWarnings("unchecked")
                            List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get(KEY_PARTS);
                            return (String) parts.get(0).get(KEY_TEXT);
                        } catch (Exception e) {
                            log.error(ERR_PARSING_RESPONSE, e.getMessage());
                            return "Lỗi phân tích phản hồi từ AI.";
                        }
                    })
                    .block();
        } catch (Exception e) {
            if (e.getMessage() != null && e.getMessage().contains("Timeout")) {
                log.error("❌ Gemini API Timeout after 30 seconds");
                return "Lỗi: AI mất quá nhiều thời gian để phản hồi. Vui lòng thử lại sau.";
            }
            log.error(ERR_FAILED_TO_CALL_API, e.getMessage());
            return "Lỗi kết nối đến AI Engine.";
        }
    }
}
