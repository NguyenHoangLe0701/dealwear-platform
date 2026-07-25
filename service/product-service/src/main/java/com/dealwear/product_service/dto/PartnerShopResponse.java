package com.dealwear.product_service.dto;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import java.io.Serializable;

/**
 * Response DTO for Partner Shop — safe to expose to clients.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PartnerShopResponse implements Serializable {

    @com.fasterxml.jackson.annotation.JsonFormat(shape = com.fasterxml.jackson.annotation.JsonFormat.Shape.STRING)
    private Long id;
    private String slug;
    private String name;
    private String description;
    private String logo;
    private String coverImage;
    private String category;
    private String contactPhone;
    private String contactZalo;
    private String contactMessenger;
    private String website;
    private String address;
    private BigDecimal commissionRate;
    private String discountCode;
    private BigDecimal discountPercent;
    private boolean featured;
    private String status;
    private int productCount;
    private Integer displayLimit;
    private List<ShopProductResponse> products;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

