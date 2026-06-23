package com.dealwear.affiliate_service.entity;

import com.dealwear.common_lib.entity.generator.TsidGenerated;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import com.fasterxml.jackson.databind.ser.std.ToStringSerializer;
import jakarta.persistence.*;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;

@Entity
@Table(name = "shopee_webhook_logs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class ShopeeWebhookLog {

    @Id
    @TsidGenerated
    @JsonSerialize(using = ToStringSerializer.class)
    Long id;

    @Column(name = "order_sn", nullable = false)
    String orderSn;

    @Column(name = "event_type", nullable = false)
    String eventType;

    @Column(name = "process_status", nullable = false)
    String processStatus;

    @Column(name = "raw_payload", columnDefinition = "TEXT")
    String rawPayload;

    @Column(name = "error_message", columnDefinition = "TEXT")
    String errorMessage;

    @Column(name = "received_at")
    LocalDateTime receivedAt;

    @Column(name = "retry_count", nullable = false)
    @Builder.Default
    Integer retryCount = 0;

    @PrePersist
    protected void onCreate() {
        receivedAt = LocalDateTime.now(java.time.ZoneId.of("Asia/Ho_Chi_Minh"));
    }
}
