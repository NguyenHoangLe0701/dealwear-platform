package com.dealwear.notification.controller;

import com.dealwear.common_lib.dto.ApiResponse;
import com.dealwear.notification.dto.NotificationRequest;
import com.dealwear.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/v1/notifications/public")
@RequiredArgsConstructor
@Slf4j
public class PublicNotificationController {

    private final NotificationService notificationService;

    @PostMapping("/contact")
    public ApiResponse<String> sendContactForm(@RequestBody Map<String, String> payload) {
        String name = payload.getOrDefault("name", "Khách hàng");
        String email = payload.getOrDefault("email", "Không có email");
        String topic = payload.getOrDefault("topic", "Khác");
        String message = payload.getOrDefault("message", "");

        NotificationRequest request = NotificationRequest.builder()
                .eventId("CONTACT-" + System.currentTimeMillis())
                .recipient("dealwearaffiliate@gmail.com") // HARDCODED RECIPIENT - SECURE
                .type(NotificationRequest.Type.EMAIL)
                .subject("[KHIẾU NẠI/LIÊN HỆ] " + topic + " - Từ " + name)
                .message("Khách hàng: " + name + "\nEmail: " + email + "\nChủ đề: " + topic + "\n\nNội dung:\n" + message)
                .metadata(Map.of(
                        "template", "notification-email",
                        "actionUrl", "http://localhost:5173/admin/complaints",
                        "actionText", "XEM KHIẾU NẠI"
                ))
                .build();

        // Send email asynchronously
        java.util.concurrent.CompletableFuture.runAsync(() -> {
            try {
                notificationService.processNotification(request);
            } catch (Exception e) {
                log.error("Async contact notification failed: {}", e.getMessage());
            }
        });

        return ApiResponse.success("Message sent successfully");
    }
}
