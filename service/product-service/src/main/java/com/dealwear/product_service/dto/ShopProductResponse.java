package com.dealwear.product_service.dto;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Response DTO for Shop Product.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ShopProductResponse {

    private Long id;
    private Long shopId;
    private String name;
    private String description;
    private String imageUrl;
    private BigDecimal shopPrice;
    private BigDecimal dealwearPrice;
    private String category;
    private List<String> sizes;
    private List<String> colors;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
