package com.dealwear.product_service.dto;

import lombok.*;

import java.time.LocalDateTime;

import java.io.Serializable;

/**
 * Response DTO cho Admin Moderation — thông tin sản phẩm sau khi duyệt/từ chối.
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ModerationResponse implements Serializable {

    private Long productId;
    private Long shopId;
    private String productName;
    private String shopName;
    private String previousStatus;
    private String newStatus;
    private String moderatedBy;
    private String rejectReason;
    private LocalDateTime moderatedAt;
}
