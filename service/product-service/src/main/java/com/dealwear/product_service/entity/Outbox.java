package com.dealwear.product_service.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "outbox")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Outbox {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String aggregateId;
    private String aggregateType;
    private String eventType;
    
    @Column(columnDefinition = "TEXT")
    private String payload; // JSON representation of the event

    private LocalDateTime createdAt;
    private boolean processed;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        processed = false;
    }
}
