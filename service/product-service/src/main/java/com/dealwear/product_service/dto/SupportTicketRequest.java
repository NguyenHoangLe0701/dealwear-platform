package com.dealwear.product_service.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SupportTicketRequest {
    @NotBlank(message = "Họ tên không được để trống")
    private String customerName;

    @NotBlank(message = "Email không được để trống")
    @Email(message = "Email không hợp lệ")
    private String customerEmail;

    @NotBlank(message = "Chủ đề không được để trống")
    private String topic;

    @NotBlank(message = "Nội dung không được để trống")
    private String message;

    private String priority; // optional, default NORMAL

    // Honeypot field for anti-spam (must be empty for humans)
    private String websiteHoneypot;
}
