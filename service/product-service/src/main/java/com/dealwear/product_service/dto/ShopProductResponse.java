package com.dealwear.product_service.dto;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import java.io.Serializable;

/**
 * Response DTO for Shop Product.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ShopProductResponse implements Serializable {

    @com.fasterxml.jackson.annotation.JsonFormat(shape = com.fasterxml.jackson.annotation.JsonFormat.Shape.STRING)
    private Long id;
    
    @com.fasterxml.jackson.annotation.JsonFormat(shape = com.fasterxml.jackson.annotation.JsonFormat.Shape.STRING)
    private Long shopId;
    private String shopName;
    private String shopSlug;
    private String name;
    private String description;
    private String imageUrl;
    private List<String> gallery;
    private BigDecimal shopPrice;
    private BigDecimal dealwearPrice;
    private String category;           // backward compat (string cũ)
    private List<CategoryResponse> categories; // danh mục WooCommerce-style mới
    private List<String> sizes;
    private List<String> colors;
    private String status;
    private boolean featured;
    private int displayOrder;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
