package com.dealwear.affiliate_service.entity;

import com.dealwear.common_lib.entity.generator.TsidGenerated;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.fasterxml.jackson.databind.ser.std.ToStringSerializer;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.ZoneId;

@Entity
@Table(name = "affiliate_products", indexes = {
    @Index(name = "idx_products_status_clicks", columnList = "status, clickCount"),
    @Index(name = "idx_products_category", columnList = "category")
})
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AffiliateProduct {

    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    @Id
    @TsidGenerated
    @JsonSerialize(using = ToStringSerializer.class)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(unique = true)
    private String sku;

    @Column(columnDefinition = "TEXT")
    private String description;

    private BigDecimal price;

    private BigDecimal originalPrice;

    private Integer discount;

    private Double commission;

    private String category;

    private String brand;

    private Integer stock;

    private String imageUrl;

    @Column(nullable = false)
    private String affiliateLink;

    private String status; // active, pending, inactive

    @Column(name = "click_count")
    @Builder.Default
    private Integer clickCount = 0;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now(VN_ZONE);
        updatedAt = LocalDateTime.now(VN_ZONE);
        if (status == null) status = "active";
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now(VN_ZONE);
    }
}
