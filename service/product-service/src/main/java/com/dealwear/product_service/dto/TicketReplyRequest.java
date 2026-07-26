package com.dealwear.product_service.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TicketReplyRequest {
    @NotBlank(message = "Nội dung phản hồi không được để trống")
    private String message;

    private String senderName; // Optional, default to Admin / Customer Name
    private String senderType; // 'ADMIN' or 'CUSTOMER'
}
