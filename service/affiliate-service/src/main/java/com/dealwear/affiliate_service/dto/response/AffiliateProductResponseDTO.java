package com.dealwear.affiliate_service.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AffiliateProductResponseDTO {

    private String id; // Use String for TSID to avoid JS precision loss
    private String name;
    private String sku;
    private String description;
    private BigDecimal price;
    private BigDecimal originalPrice;
    private Integer discount;
    private Double commission;
    private String category;
    private String brand;
    private Integer stock;
    private String imageUrl;
    
    // Note: Mute sensitive or backend-only fields like original affiliateLink if needed.
    // For admin purposes, we return it. If public, we might want to hide it.
    private String affiliateLink; 
    
    private String status;
    private Integer clickCount; // Số lượt click (hiển thị trên Frontend)
    private String secureUrl; // Dynamically generated secure URL
}
