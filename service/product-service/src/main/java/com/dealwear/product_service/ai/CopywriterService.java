package com.dealwear.product_service.ai;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * CopywriterService — Sinh nội dung marketing bằng AI
 *
 * TODO Sprint 1:
 *  - generateCaption(String productName, String category, String tone)
 *    → tone: FUNNY | PROFESSIONAL | EMOTIONAL
 *  - generateHashtags(String category)
 *  - generateSeoMeta(String productName, String description)
 *  - generateProductDescription(String rawDescription)
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class CopywriterService {

    private final LlmGatewayService llmGateway;

    public String generateCaption(String productName, String category) {
        String prompt = buildCaptionPrompt(productName, category);
        return llmGateway.generateText(prompt);
    }

    public String generateHashtags(String category) {
        String prompt = "Gợi ý 10 hashtag tiếng Việt cho sản phẩm ngành " + category
                + " trên TikTok. Format: #hashtag cách nhau bằng dấu cách.";
        return llmGateway.generateText(prompt);
    }

    // ── Private helpers ──

    private String buildCaptionPrompt(String productName, String category) {
        return """
                Viết một caption quảng cáo hấp dẫn bằng tiếng Việt cho sản phẩm sau:
                Tên sản phẩm: %s
                Danh mục: %s
                Yêu cầu: Ngắn gọn (tối đa 3 câu), có emoji, kêu gọi hành động.
                """.formatted(productName, category);
    }
}
