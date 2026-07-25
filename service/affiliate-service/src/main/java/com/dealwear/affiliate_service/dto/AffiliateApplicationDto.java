package com.dealwear.affiliate_service.dto;

import lombok.*;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AffiliateApplicationDto {
    private Long id;
    private Long userId;
    private String email;
    private String socialLinks;
    private String description;
    private String status;
    private Long reviewerId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
