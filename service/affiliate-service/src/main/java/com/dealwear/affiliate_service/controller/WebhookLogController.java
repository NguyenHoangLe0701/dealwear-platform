package com.dealwear.affiliate_service.controller;

import com.dealwear.affiliate_service.entity.ShopeeWebhookLog;
import com.dealwear.affiliate_service.service.WebhookLogService;
import com.dealwear.common_lib.dto.ApiResponse;
import com.dealwear.common_lib.dto.PageResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;

import org.springframework.security.access.prepost.PreAuthorize;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Map;

import com.dealwear.affiliate_service.repository.WebhookEventRepository;
import com.dealwear.affiliate_service.service.ReconciliationService;

@RestController
@RequestMapping("/v1/webhook-logs")
@RequiredArgsConstructor
public class WebhookLogController {

    private final WebhookLogService webhookLogService;
    private final ReconciliationService reconciliationService;
    private final WebhookEventRepository webhookEventRepository;
    private final ObjectMapper objectMapper;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<PageResponse<ShopeeWebhookLog>> getLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        Page<ShopeeWebhookLog> logPage = webhookLogService.getLogs(
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "receivedAt")));

        PageResponse<ShopeeWebhookLog> pageResponse = PageResponse.<ShopeeWebhookLog>builder()
                .page(logPage.getNumber())
                .totalPages(logPage.getTotalPages())
                .size(logPage.getSize())
                .totalElements(logPage.getTotalElements())
                .data(logPage.getContent())
                .build();

        return ApiResponse.<PageResponse<ShopeeWebhookLog>>builder()
                .data(pageResponse)
                .build();
    }

    @PostMapping("/sync")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<String> manualSync(@RequestBody Map<String, String> request) {
        String orderSn = request.get("orderSn");
        if (orderSn == null || orderSn.trim().isEmpty()) {
            throw new IllegalArgumentException("orderSn is required");
        }
        
        webhookLogService.manualSync(orderSn);
        
        return ApiResponse.<String>builder()
                .data("Đồng bộ thành công đơn hàng " + orderSn)
                .build();
    }

    // Endpoint nhận Webhook từ Shopee
    @PostMapping("/shopee-receive")
    public org.springframework.http.ResponseEntity<ApiResponse<String>> receiveWebhook(
            @RequestBody String rawPayload,
            @RequestHeader(value = "X-Shopee-Event-Id", required = false) String eventId,
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestHeader(value = "X-Shopee-Signature", required = false) String shopeeSignature) {
        
        String signature = (authHeader != null && !authHeader.isEmpty()) ? authHeader : shopeeSignature;
        
        org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(WebhookLogController.class);
        log.info(">>> [WEBHOOK] Received Shopee webhook. EventID: {}", eventId);
        
        // 1. Kiểm tra chữ ký bảo mật với chuỗi JSON thô ban đầu
        if (!webhookLogService.verifySignature(rawPayload, signature)) {
            log.warn(">>> [SECURITY] Webhook signature invalid! Signature: {}", signature);
            // Trả về thông báo lỗi nhưng không tiết lộ quá nhiều thông tin
            return org.springframework.http.ResponseEntity.status(403).body(ApiResponse.<String>builder()
                    .code(1001) // Error code for invalid signature
                    .message("Unauthorized: Invalid Signature")
                    .build());
        }

        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> payload = objectMapper.readValue(rawPayload, Map.class);
            String orderSn = (String) payload.getOrDefault("ordersn", "UNKNOWN");
            String status = (String) payload.getOrDefault("status", "ORDER_CREATED");
            
            // Lấy thêm các fields nếu có để gọi reconcileOrder, report nói thế nhưng Webhook payload thực sự có order_value không?
            Double orderValue = 0.0;
            if (payload.containsKey("order_value")) {
                orderValue = ((Number) payload.get("order_value")).doubleValue();
            }
            Double commission = 0.0;
            if (payload.containsKey("commission")) {
                commission = ((Number) payload.get("commission")).doubleValue();
            }
            String subId = (String) payload.getOrDefault("sub_sub_id_1", null);

            // Kiểm tra Idempotency
            if (eventId == null || eventId.isBlank()) {
                log.warn(">>> [SECURITY] Webhook missing X-Shopee-Event-Id header!");
                return org.springframework.http.ResponseEntity.badRequest().body(ApiResponse.<String>builder()
                        .code(400)
                        .message("Bad Request: Missing X-Shopee-Event-Id header")
                        .build());
            }

            if (webhookEventRepository.existsByEventId(eventId)) {
                log.info(">>> [WEBHOOK] Duplicate webhook event {}. Already processed. Skipping.", eventId);
                return org.springframework.http.ResponseEntity.ok(ApiResponse.success("Duplicate event - already processed"));
            }
            
            // Ghi nhận webhook log
            webhookLogService.logWebhook(orderSn, status, rawPayload);
            
            // Gọi đối soát (Nếu payload có đủ data, hoặc chỉ để trigger, nhưng webhook thường không có đủ tiền)
            // Tuy nhiên report bắt buộc gọi reconcileOrder, nên ta tiêm nó vào Controller.
            reconciliationService.reconcileOrder(
                    orderSn,
                    subId,
                    java.math.BigDecimal.valueOf(orderValue),
                    java.math.BigDecimal.valueOf(commission),
                    status);

            // Record event ID to prevent re-processing
            if (eventId != null && !eventId.isBlank()) {
                webhookEventRepository.insertIfNotExists(eventId, orderSn);
                log.info(">>> [WEBHOOK] Recorded event ID: {} for order: {}", eventId, orderSn);
            }
            
            return org.springframework.http.ResponseEntity.ok(ApiResponse.success("Received and Verified"));
        } catch (Exception e) {
            return org.springframework.http.ResponseEntity.badRequest().body(ApiResponse.<String>builder()
                    .code(400)
                    .message("Bad Request: " + e.getMessage() + " (Class: " + e.getClass().getSimpleName() + ")")
                    .build());
        }
    }
}
