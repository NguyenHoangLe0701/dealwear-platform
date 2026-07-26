package com.dealwear.product_service.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SupportTicketResponse {
    private String id;
    private String ticketCode;
    private String customerName;
    private String name; // alias for FE compatibility
    private String customerEmail;
    private String email; // alias for FE compatibility
    private String topic;
    private String message;
    private String status;
    private String priority;
    private Boolean isRead;
    private Boolean read; // alias for FE compatibility
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime date; // alias for FE compatibility
    private List<TicketReplyResponse> replies;
}
