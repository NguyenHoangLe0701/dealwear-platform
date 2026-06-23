package com.dealwear.affiliate_service.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "commission_journal", indexes = {
    @Index(name = "idx_commission_journal_order_id", columnList = "order_id"),
    @Index(name = "idx_commission_journal_created_at", columnList = "created_at")
})
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CommissionJournal {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private Long orderId;
    
    @Column(precision = 15, scale = 2)
    private BigDecimal oldCommission;
    
    @Column(precision = 15, scale = 2)
    private BigDecimal newCommission;
    
    @Column(length = 50)
    private String oldStatus;
    
    @Column(length = 50)
    private String newStatus;
    
    @Column(columnDefinition = "TEXT")
    private String reason;
    
    @Column(nullable = false, length = 255)
    private String changedBy;
    
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now(java.time.ZoneId.of("Asia/Ho_Chi_Minh"));
        }
        if (changedBy == null) {
            changedBy = "SYSTEM";
        }
    }
}
