package com.dealwear.product_service.dto;

import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TicketReplyResponse {
    private String id;
    private String ticketId;
    private String senderType;
    private String senderName;
    private String message;
    private LocalDateTime createdAt;
    private LocalDateTime date; // alias for FE compatibility
}
