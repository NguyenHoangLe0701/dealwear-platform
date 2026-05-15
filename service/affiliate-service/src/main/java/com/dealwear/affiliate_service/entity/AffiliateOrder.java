package com.dealwear.affiliate_service.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "affiliate_orders")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AffiliateOrder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "order_sn", nullable = false, unique = true)
    private String orderSn;

    @Column(name = "click_id")
    private Long clickId;

    @Column(name = "product_id")
    private Long productId;

    @Column(name = "order_time")
    private LocalDateTime orderTime;

    @Column(length = 50)
    private String status;

    @Column(name = "order_value", precision = 15, scale = 2)
    private BigDecimal orderValue;

    @Column(name = "commission", precision = 15, scale = 2)
    private BigDecimal commission;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
