package com.dealwear.product_service.entity;

import com.dealwear.common_lib.entity.generator.TsidGenerated;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.fasterxml.jackson.databind.ser.std.ToStringSerializer;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "shop_products", indexes = {
    @Index(name = "idx_shop_product_shop_status", columnList = "shop_id, status"),
    @Index(name = "idx_shop_product_category", columnList = "category"),
    @Index(name = "idx_shop_product_status", columnList = "status")
})
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ShopProduct {

    @Id
    @TsidGenerated
    @JsonSerialize(using = ToStringSerializer.class)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "shop_id", nullable = false)
    private PartnerShop shop;

    @Column(nullable = false)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(columnDefinition = "TEXT")
    private String imageUrl;

    @Column(columnDefinition = "TEXT")
    private String gallery;

    @Column(nullable = false)
    private BigDecimal shopPrice;

    @Column(nullable = false)
    private BigDecimal dealwearPrice;

    private String category;

    @Column(columnDefinition = "TEXT")
    private String sizes;  // JSON array: ["S","M","L"]

    @Column(columnDefinition = "TEXT")
    private String colors; // JSON array: ["Đen","Trắng"]

    @Column(nullable = false)
    private String status;

    /** Lý do từ chối (chỉ có khi status = REJECTED) */
    @Column(name = "reject_reason", columnDefinition = "TEXT")
    private String rejectReason;

    /** Admin đã duyệt/từ chối sản phẩm này */
    @Column(name = "moderated_by", length = 100)
    private String moderatedBy;

    /** Thời điểm duyệt/từ chối */
    @Column(name = "moderated_at")
    private LocalDateTime moderatedAt;

    @Version
    private Long version;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (status == null) status = "PENDING";
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
