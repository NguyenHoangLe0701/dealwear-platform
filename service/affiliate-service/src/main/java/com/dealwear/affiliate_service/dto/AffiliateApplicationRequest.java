package com.dealwear.affiliate_service.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AffiliateApplicationRequest {
    
    @NotBlank(message = "Vui lòng nhập link kênh mạng xã hội của bạn (Tiktok, Youtube, Facebook,...)")
    private String socialLinks;
    
    @NotBlank(message = "Vui lòng nhập mô tả ngắn về bạn và cách bạn dự định quảng bá sản phẩm")
    private String description;
}
