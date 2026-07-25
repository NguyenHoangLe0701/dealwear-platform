package com.dealwear.product_service.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class AiProductSyncRequest {
    
    // Dữ liệu gốc từ Crawler truyền qua n8n
    private List<String> imageUrls;
    private String originalCaption;
    
    // Kết quả phân tích từ AI (Gemini)
    private Map<String, Object> aiData;
}
