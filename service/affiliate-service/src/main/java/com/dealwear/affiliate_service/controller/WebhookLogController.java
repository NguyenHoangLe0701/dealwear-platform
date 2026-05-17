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

import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Map;

@RestController
@RequestMapping("/webhook-logs")
@RequiredArgsConstructor
public class WebhookLogController {

    private final WebhookLogService webhookLogService;
    private final ObjectMapper objectMapper;

    @GetMapping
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
    public ApiResponse<String> receiveWebhook(
            @RequestBody String rawPayload,
            @RequestHeader(value = "Authorization", required = false) String signature) {
        
        // 1. Kiểm tra chữ ký bảo mật với chuỗi JSON thô ban đầu
        if (!webhookLogService.verifySignature(rawPayload, signature)) {
            org.slf4j.LoggerFactory.getLogger(WebhookLogController.class)
                .warn(">>> [SECURITY] Webhook signature invalid! Signature: {}", signature);
            // Trả về thông báo lỗi nhưng không tiết lộ quá nhiều thông tin
            return ApiResponse.<String>builder()
                    .code(1001) // Error code for invalid signature
                    .message("Unauthorized: Invalid Signature")
                    .build();
        }

        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> payload = objectMapper.readValue(rawPayload, Map.class);
            String orderSn = (String) payload.getOrDefault("ordersn", "UNKNOWN");
            String status = (String) payload.getOrDefault("status", "ORDER_CREATED");
            
            webhookLogService.logWebhook(orderSn, status, rawPayload);
            
            return ApiResponse.success("Received and Verified");
        } catch (Exception e) {
            org.slf4j.LoggerFactory.getLogger(WebhookLogController.class)
                .error("Lỗi giải mã payload Webhook JSON: {}", e.getMessage());
            return ApiResponse.<String>builder()
                    .code(400)
                    .message("Bad Request: JSON parse error")
                    .build();
        }
    }
}
