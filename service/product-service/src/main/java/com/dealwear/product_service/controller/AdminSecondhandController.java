package com.dealwear.product_service.controller;

import com.dealwear.product_service.dto.SecondhandItemResponse;
import com.dealwear.product_service.dto.SecondhandReviewRequest;
import com.dealwear.product_service.service.SecondhandService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Slf4j
@RestController
@RequestMapping({"/v1/products/admin/secondhand", "/v1/admin/secondhand"})
@RequiredArgsConstructor
public class AdminSecondhandController {

    private final SecondhandService secondhandService;

    @GetMapping("/items")
    public ResponseEntity<Page<SecondhandItemResponse>> getItemsByStatus(
            @RequestParam(defaultValue = "PENDING") String status,
            @PageableDefault(size = 20) Pageable pageable) {
        log.info("[ADMIN] GET /v1/products/admin/secondhand/items?status={}", status);
        return ResponseEntity.ok(secondhandService.getItemsByStatus(status, pageable));
    }

    @PostMapping("/{id}/approve")
    public ResponseEntity<SecondhandItemResponse> approveItem(
            @PathVariable String id,
            @RequestHeader(value = "X-User-Id", defaultValue = "system") String adminId) {
        log.info("[ADMIN] POST /v1/products/admin/secondhand/{}/approve by {}", id, adminId);
        return ResponseEntity.ok(secondhandService.approveItem(id, adminId));
    }

    @PostMapping("/{id}/reject")
    public ResponseEntity<SecondhandItemResponse> rejectItem(
            @PathVariable String id,
            @RequestBody(required = false) SecondhandReviewRequest request,
            @RequestHeader(value = "X-User-Id", defaultValue = "system") String adminId) {
        String reason = (request != null && request.getReason() != null) ? request.getReason() : "Chưa đạt yêu cầu kiểm duyệt";
        log.info("[ADMIN] POST /v1/products/admin/secondhand/{}/reject by {} - reason: {}", id, adminId, reason);
        return ResponseEntity.ok(secondhandService.rejectItem(id, reason, adminId));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Long>> getStats() {
        log.info("[ADMIN] GET /v1/products/admin/secondhand/stats");
        return ResponseEntity.ok(secondhandService.getStats());
    }
}
