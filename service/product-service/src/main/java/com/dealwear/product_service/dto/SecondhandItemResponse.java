package com.dealwear.product_service.dto;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SecondhandItemResponse {
    private String id;
    private String name;
    private SellerDto seller;
    private String category;
    private Integer condition;
    private BigDecimal price;
    private BigDecimal originalPrice;
    private String imageUrl;
    private List<String> imageUrls;
    private String description;
    private String status;
    private String rejectReason;
    private String submittedAt;

    @Getter
    @Setter
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SellerDto {
        private String name;
        private String email;
        private Integer trustScore;
    }
}
