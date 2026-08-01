package com.dealwear.notification.controller;

import com.dealwear.common_lib.dto.ApiResponse;
import com.dealwear.common_lib.exception.AppException;
import com.dealwear.common_lib.exception.AuthErrorCode;
import com.dealwear.notification.dto.NotificationRequest;
import com.dealwear.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.web.bind.annotation.*;
import java.time.Duration;
import java.util.Map;
import java.util.regex.Pattern;

import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/v1/notifications/public")
@RequiredArgsConstructor
@Slf4j
public class PublicNotificationController {

    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,6}$");
    private static final String RATE_LIMIT_PREFIX = "dealwear:notification:contact-rate:";
    private static final String UNKNOWN = "unknown";

    private final NotificationService notificationService;
    private final StringRedisTemplate redisTemplate;
    private final java.util.concurrent.Executor notificationAsyncExecutor;

    @Value("${app.notification.admin-email:${spring.mail.username:dealwearaffiliate@gmail.com}}")
    private String adminEmail;

    @Value("${frontend.url:http://localhost:5173}")
    private String frontendUrl;

    @PostMapping("/contact")
    public ApiResponse<String> sendContactForm(@RequestBody Map<String, String> payload, jakarta.servlet.http.HttpServletRequest request) {
        String name = sanitizeHtml(payload.getOrDefault("name", "Khách hàng"));
        String email = payload.getOrDefault("email", "").trim();
        String topic = sanitizeHtml(payload.getOrDefault("topic", "Khác"));
        String message = sanitizeHtml(payload.getOrDefault("message", ""));

        // 1. Strict Email Validation
        if (!EMAIL_PATTERN.matcher(email).matches()) {
            throw new AppException(AuthErrorCode.SYSTEM_ERROR, "Địa chỉ email không hợp lệ. Vui lòng kiểm tra lại.");
        }

        // 2. IP-based Rate Limiting (Prevent bot spamming from single IP)
        String clientIp = getClientIp(request);
        String ipRateKey = "dealwear:notification:contact-rate-ip:" + clientIp;
        Long ipRequestCount = redisTemplate.opsForValue().increment(ipRateKey);
        Long ipTtl = redisTemplate.getExpire(ipRateKey);
        if (ipTtl == null || ipTtl <= 0) {
            redisTemplate.expire(ipRateKey, Duration.ofMinutes(10));
        }
        if (ipRequestCount != null && ipRequestCount > 5) {
            log.warn("[SECURITY] Contact form IP rate limit exceeded for IP: {}", clientIp);
            throw new AppException(AuthErrorCode.SYSTEM_ERROR, "Hệ thống đang bận. Vui lòng thử lại sau 10 phút.");
        }

        // 3. Rate Limiting: Max 3 contact requests per 10 minutes per email
        String rateKey = RATE_LIMIT_PREFIX + email.toLowerCase();
        Long requestCount = redisTemplate.opsForValue().increment(rateKey);
        Long emailTtl = redisTemplate.getExpire(rateKey);
        if (emailTtl == null || emailTtl <= 0) {
            redisTemplate.expire(rateKey, Duration.ofMinutes(10));
        }
        if (requestCount != null && requestCount > 3) {
            log.warn("[SECURITY] Contact form rate limit exceeded for email: {}", email);
            throw new AppException(AuthErrorCode.SYSTEM_ERROR, "Bạn đã gửi yêu cầu quá nhiều lần. Vui lòng thử lại sau 10 phút.");
        }

        // Dynamic recipient: use system configured admin email with fallback to official admin email
        String recipient = (adminEmail != null && !adminEmail.isBlank()) ? adminEmail : "dealwearaffiliate@gmail.com";

        NotificationRequest adminNotification = NotificationRequest.builder()
                .eventId("CONTACT-" + System.currentTimeMillis())
                .recipient(recipient)
                .type(NotificationRequest.Type.EMAIL)
                .subject("[KHIẾU NẠI/LIÊN HỆ] " + topic + " - Từ " + name)
                .message("Khách hàng: " + name + "\nEmail: " + email + "\nChủ đề: " + topic + "\n\nNội dung:\n" + message)
                .metadata(Map.of(
                        "template", "notification-email",
                        "actionUrl", frontendUrl + "/admin/complaints",
                        "actionText", "XEM KHIẾU NẠI"
                ))
                .build();

        // Send email to admin & auto-reply to customer asynchronously using dedicated thread pool
        java.util.concurrent.CompletableFuture.runAsync(() -> {
            try {
                notificationService.processNotification(adminNotification);

                // Auto-reply to customer
                NotificationRequest customerAutoReply = NotificationRequest.builder()
                        .eventId("AUTOREPLY-" + System.currentTimeMillis())
                        .recipient(email)
                        .type(NotificationRequest.Type.EMAIL)
                        .subject("[DealWear] Xác nhận tiếp nhận hỗ trợ - " + topic)
                        .message("Xin chào " + name + ",\n\nCảm ơn bạn đã liên hệ với DealWear. Bộ phận CSKH đã tiếp nhận thông điệp của bạn và sẽ phản hồi trong thời gian sớm nhất.\n\nNội dung của bạn:\n" + message)
                        .metadata(Map.of(
                                "template", "notification-email",
                                "actionUrl", frontendUrl,
                                "actionText", "TRANG CHỦ DEALWEAR"
                        ))
                        .build();
                notificationService.processNotification(customerAutoReply);
            } catch (Exception e) {
                log.error("Async contact notification processing failed: {}", e.getMessage());
            }
        }, notificationAsyncExecutor);

        return ApiResponse.success("Message sent successfully");
    }

    private String getClientIp(jakarta.servlet.http.HttpServletRequest request) {
        String cfIp = request.getHeader("CF-Connecting-IP");
        if (cfIp != null && !cfIp.isBlank() && !UNKNOWN.equalsIgnoreCase(cfIp.trim())) {
            return cfIp.trim();
        }
        String xRealIp = request.getHeader("X-Real-IP");
        if (xRealIp != null && !xRealIp.isBlank() && !UNKNOWN.equalsIgnoreCase(xRealIp.trim())) {
            return xRealIp.trim();
        }
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isBlank() && !UNKNOWN.equalsIgnoreCase(xForwardedFor.trim())) {
            return xForwardedFor.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }


    private String sanitizeHtml(String input) {
        if (input == null) return "";
        return input.trim()
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#x27;");
    }
}


