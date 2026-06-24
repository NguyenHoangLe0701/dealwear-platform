package com.dealwear.affiliate_service.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "affiliate_click_logs", indexes = {
    @Index(name = "idx_click_logs_product_clicked", columnList = "productId, clickedAt"),
    @Index(name = "idx_click_logs_tracking_id", columnList = "trackingId")
})
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AffiliateClickLog {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long productId;

    private String ipAddress;

    private String userAgent;

    /** TSID dùng làm sub_id gắn vào link Shopee để đối soát hoa hồng */
    @Column(length = 36)
    private String trackingId;

    @Column(nullable = false)
    private LocalDateTime clickedAt;

    @Column(name = "utm_source", length = 255)
    private String utmSource;

    @Column(name = "utm_campaign", length = 255)
    private String utmCampaign;
}
