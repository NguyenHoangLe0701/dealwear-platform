package com.dealwear.product_service.ai;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * CopywriterService — Sinh nội dung marketing bằng AI
 *
 * Sprint 1 Roadmap:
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

    /**
     * Chức năng AI Commerce Core (Phase 1)
     * Trích xuất thông tin sản phẩm từ Caption Instagram và sinh định dạng JSON chuẩn.
     */
    public String analyzeProductFromInstagram(String rawCaption, String hashtags) {
        String prompt = """
                Bạn là một chuyên gia AI Commerce và SEO.
                Nhiệm vụ: Phân tích bài đăng Instagram (caption và hashtag) của một shop thời trang để trích xuất và sinh ra thông tin sản phẩm chuẩn xác.
                
                Dữ liệu đầu vào:
                - Caption: %s
                - Hashtags: %s
                
                Yêu cầu bắt buộc: TRẢ VỀ ĐÚNG ĐỊNH DẠNG JSON hợp lệ, KHÔNG chứa markdown ```json hay bất kỳ văn bản nào khác ngoài JSON.
                
                Cấu trúc JSON cần trả về:
                {
                  "title": "Tên sản phẩm (ngắn gọn, chuẩn SEO)",
                  "short_description": "Mô tả ngắn (1-2 câu)",
                  "long_description": "Mô tả dài (cấu trúc tốt, viết lại từ caption, loại bỏ các thông tin rác)",
                  "seo_tags": ["tag1", "tag2"],
                  "keywords": ["keyword1", "keyword2"],
                  "category": "Danh mục sản phẩm (ví dụ: Áo len, Quần jeans)",
                  "brand": "Thương hiệu (nếu có, không thì để null)",
                  "color": ["Màu sắc 1", "Màu sắc 2"],
                  "recommendation": "Gợi ý phối đồ ngắn gọn",
                  "similar_products": ["Sản phẩm tương tự 1", "Sản phẩm tương tự 2"]
                }
                """.formatted(
                    rawCaption != null ? rawCaption : "", 
                    hashtags != null ? hashtags : ""
                );
                
        return llmGateway.generateText(prompt);
    }
}
