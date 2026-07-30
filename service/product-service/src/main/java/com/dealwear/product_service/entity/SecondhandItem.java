package com.dealwear.product_service.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "secondhand_items")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SecondhandItem {
    @Id
    private String id;

    @Column(nullable = false)
    private String name;

    @Column(name = "seller_name", nullable = false)
    private String sellerName;

    @Column(name = "seller_email", nullable = false)
    private String sellerEmail;

    @Column(name = "seller_trust_score")
    @Builder.Default
    private Integer sellerTrustScore = 80;

    @Column(nullable = false)
    private String category;

    @Column(name = "condition_percent", nullable = false)
    private Integer conditionPercent;

    @Column(nullable = false)
    private BigDecimal price;

    @Column(name = "original_price", nullable = false)
    private BigDecimal originalPrice;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @Column(name = "image_urls", columnDefinition = "TEXT")
    private String imageUrls;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, length = 20)
    @Builder.Default
    private String status = "PENDING";

    @Column(name = "reject_reason", columnDefinition = "TEXT")
    private String rejectReason;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now(java.time.ZoneId.systemDefault());
        }
        if (updatedAt == null) {
            updatedAt = LocalDateTime.now(java.time.ZoneId.systemDefault());
        }
        if (status == null) {
            status = "PENDING";
        }
        if (sellerTrustScore == null) {
            sellerTrustScore = 80;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now(java.time.ZoneId.systemDefault());
    }
}
