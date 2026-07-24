package com.dealwear.notification.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.List;
import java.util.Map;

/**
 * Service Trợ Lý Trí Tuệ Nhân Tạo Hỗ Trợ Khách Hàng 24/7 (AI Support Chatbot Service).
 * <p>
 * Tích hợp Google Gemini AI giải đáp tự động các thắc mắc của người dùng về cách săn deal,
 * sao chép mã giảm giá, sử dụng voucher và xử lý sự cố tài khoản.
 * </p>
 */
@Service
@Slf4j
public class AiSupportChatbotService {

    private static final String GEMINI_MODEL = "gemini-flash-lite-latest";
    private static final String GEMINI_API_URL_TEMPLATE = "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s";
    private static final String PARTS_KEY = "parts";

    private final WebClient webClient;

    @Value("${gemini.api.key}")
    private String apiKey;

    public AiSupportChatbotService(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.build();
    }

    public String answerSupportQuery(String userQuestion) {
        if (apiKey == null || apiKey.trim().isEmpty()) {
            return "Xin lỗi, hệ thống AI CSKH 24/7 hiện đang bảo trì. Vui lòng tạo vé hỗ trợ để Admin phản hồi.";
        }

        if (userQuestion == null || userQuestion.trim().isEmpty()) {
            return "Xin chào! Bạn cần DealWear hỗ trợ thông tin gì về mã giảm giá hoặc sản phẩm hôm nay?";
        }

        String cleanKey = apiKey.trim();
        String apiUrl = String.format(GEMINI_API_URL_TEMPLATE, GEMINI_MODEL, cleanKey);

        String systemInstruction = """
                Bạn là 'DealWear Assistant' - Trợ lý chăm sóc khách hàng 24/7 thông minh và thân thiện của nền tảng Săn Deal & Mã Giảm Giá DealWear.
                Nhiệm vụ của bạn là hướng dẫn người dùng sử dụng nền tảng:
                1. Cách lấy mã giảm giá: Bấm nút 'Sao chép mã', hệ thống sẽ tự lưu mã vào Clipboard và mở tab chuyển hướng sang Shopee hoặc Shop ngoài để thanh toán.
                2. Nếu mã bị lỗi/hết hạn: Hướng dẫn người dùng bấm nút 'Báo lỗi deal' để Admin kiểm tra và ẩn bớt deal hỏng.
                3. Về thanh toán & vận chuyển: Giải thích rằng DealWear là nền tảng tổng hợp deal (Traffic Funnel). Khách hàng sẽ giao dịch và thanh toán trực tiếp với Shopee hoặc Shop ngoài, DealWear không giữ tiền hay giao hàng.
                4. Phong cách: Thân thiện, ngắn gọn (dưới 200 chữ), dùng emoji phù hợp. Nếu câu hỏi không liên quan tới mua sắm/deal/hỗ trợ, từ chối nhẹ nhàng.""";

        Map<String, Object> requestBody = Map.of(
                "system_instruction", Map.of(
                        PARTS_KEY, List.of(Map.of("text", systemInstruction))
                ),
                "contents", List.of(
                        Map.of(PARTS_KEY, List.of(Map.of("text", userQuestion)))
                )
        );

        log.info("🤖 AI Support Chatbot processing query: {}", userQuestion);

        try {
            return webClient.post()
                    .uri(apiUrl)
                    .header("Content-Type", "application/json")
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .timeout(java.time.Duration.ofSeconds(15))
                    .map(response -> {
                        try {
                            @SuppressWarnings("unchecked")
                            List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.get("candidates");
                            @SuppressWarnings("unchecked")
                            Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
                            @SuppressWarnings("unchecked")
                            List<Map<String, Object>> partsList = (List<Map<String, Object>>) content.get(PARTS_KEY);
                            return (String) partsList.get(0).get("text");
                        } catch (Exception e) {
                            return "Xin chào! DealWear hỗ trợ bạn: Để lấy mã giảm giá, bạn chỉ cần bấm nút 'Sao chép mã' và mở trang cửa hàng để thanh toán nhé!";
                        }
                    })
                    .block();
        } catch (Exception e) {
            log.error("❌ Lỗi khi gọi Gemini AI CSKH: {}", e.getMessage());
            return "Xin chào! Vui lòng liên hệ hỗ trợ hoặc gửi ticket nếu bạn gặp sự cố về mã giảm giá nhé.";
        }
    }
}
