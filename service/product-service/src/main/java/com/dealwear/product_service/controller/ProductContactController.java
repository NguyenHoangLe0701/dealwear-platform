package com.dealwear.product_service.controller;

import com.dealwear.product_service.dto.ContactLeadRequest;
import com.dealwear.product_service.service.TelegramNotificationService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Production-Grade Controller for handling Product Contact Leads with 
 * IP Rate Limiting, Strict Carrier Phone Validation, and Lead Deduplication.
 */
@Slf4j
@RestController
@RequestMapping({"/v1/products/public", "/v1/public"})
@RequiredArgsConstructor
public class ProductContactController {

    private final TelegramNotificationService telegramNotificationService;

    // Rate Limiting Cache: IP -> List of submission timestamps (Epoch Millis)
    private final Map<String, List<Long>> ipRateLimitMap = new ConcurrentHashMap<>();
    
    // Deduplication Cache: "phone_productId" -> Last submission Epoch Millis
    private final Map<String, Long> leadDeduplicationMap = new ConcurrentHashMap<>();

    private static final int MAX_REQUESTS_PER_WINDOW = 3;
    private static final long TIME_WINDOW_MS = 10 * 60 * 1000L; // 10 minutes
    private static final String KEY_SUCCESS = "success";
    private static final String KEY_MESSAGE = "message";
    private static final String UNKNOWN = "unknown";

    @PostMapping("/contact-lead")
    public ResponseEntity<Map<String, Object>> submitContactLead(
            @Valid @RequestBody ContactLeadRequest request,
            HttpServletRequest httpRequest) {

        String clientIp = getClientIp(httpRequest);
        long now = System.currentTimeMillis();

        log.info("Received contact lead from IP: {}, Product ID: {}, Customer: {}, Phone: {}", 
                clientIp, request.getProductId(), request.getCustomerName(), request.getCustomerPhone());

        // 1. Production Defense: Server-Side Rate Limiting (Max 3 req / 10 mins per IP)
        if (isRateLimited(clientIp, now)) {
            log.warn("Rate limit exceeded for IP: {}", clientIp);
            Map<String, Object> errResponse = new HashMap<>();
            errResponse.put(KEY_SUCCESS, false);
            errResponse.put(KEY_MESSAGE, "Bạn đã gửi quá nhiều yêu cầu trong thời gian ngắn. Vui lòng quay lại sau 10 phút.");
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(errResponse);
        }

        // 2. Production Defense: Strict Vietnamese Mobile Number Pattern & Fake Check
        String phone = request.getCustomerPhone() != null ? request.getCustomerPhone().replaceAll("\\D", "") : "";
        if (!isValidVnPhone(phone)) {
            Map<String, Object> errResponse = new HashMap<>();
            errResponse.put(KEY_SUCCESS, false);
            errResponse.put(KEY_MESSAGE, "Số điện thoại không hợp lệ. Vui lòng nhập đúng SĐT di động Việt Nam (đầu 03/05/07/08/09).");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errResponse);
        }

        // 3. Production Defense: Lead Deduplication (Same phone + same product within 10 mins)
        String dedupKey = phone + "_" + request.getProductId();
        Long lastSubmitted = leadDeduplicationMap.get(dedupKey);

        if (lastSubmitted != null && (now - lastSubmitted) < TIME_WINDOW_MS) {
            log.info("Duplicate lead detected for key: {}. Skipping Telegram alert, returning success.", dedupKey);
            Map<String, Object> response = new HashMap<>();
            response.put(KEY_SUCCESS, true);
            response.put(KEY_MESSAGE, "Yêu cầu của bạn đã được ghi nhận trước đó. Chủ shop sẽ liên hệ lại sớm!");
            return ResponseEntity.ok(response);
        }

        // Record successful submission
        leadDeduplicationMap.put(dedupKey, now);

        // Dispatch notification asynchronously via TelegramBot Service
        telegramNotificationService.sendLeadAlert(request);

        Map<String, Object> response = new HashMap<>();
        response.put(KEY_SUCCESS, true);
        response.put(KEY_MESSAGE, "Yêu cầu liên hệ đã được gửi thành công đến Shop đối tác.");
        
        return ResponseEntity.ok(response);
    }

    private boolean isRateLimited(String clientIp, long now) {
        ipRateLimitMap.compute(clientIp, (ip, timestamps) -> {
            if (timestamps == null) {
                timestamps = new ArrayList<>();
            }
            // Remove timestamps outside 10-minute window
            timestamps.removeIf(ts -> (now - ts) > TIME_WINDOW_MS);
            timestamps.add(now);
            return timestamps;
        });

        List<Long> timestamps = ipRateLimitMap.get(clientIp);
        return timestamps != null && timestamps.size() > MAX_REQUESTS_PER_WINDOW;
    }

    private boolean isValidVnPhone(String phone) {
        if (phone == null || !phone.matches("^(03|05|07|08|09)\\d{8}$")) {
            return false;
        }
        // Block repeat/fake patterns like 0900000000 or 0123456789
        if (phone.matches("^(\\d)\\1{9}$")) return false;
        List<String> junk = List.of("0123456789", "0987654321", "0000000000", "0999999999", "0888888888", "0777777777", "0555555555", "0333333333");
        return !junk.contains(phone);
    }

    private String getClientIp(HttpServletRequest request) {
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
}
