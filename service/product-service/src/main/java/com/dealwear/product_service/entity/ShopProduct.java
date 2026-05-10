package com.dealwear.product_service.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "shop_products")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ShopProduct {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "shop_id", nullable = false)
    private PartnerShop shop;

    @Column(nullable = false)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    private String imageUrl;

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
