package com.dealwear.product_service.controller;

import com.dealwear.product_service.dto.ModerationResponse;
import com.dealwear.product_service.dto.ProductCategoryAssignRequest;
import com.dealwear.product_service.dto.RejectRequest;
import com.dealwear.product_service.dto.ShopProductResponse;
import com.dealwear.product_service.service.ModerationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Admin Moderation Controller — API duyệt/từ chối sản phẩm.
 *
 * Bảo mật: Endpoint này được bảo vệ bởi Gateway (chỉ forward request
 * có header X-User-Role = ADMIN).
 */
@Slf4j
@RestController
@RequestMapping("/v1/products/admin/moderation")
@RequiredArgsConstructor
public class AdminModerationController {

    private final ModerationService moderationService;

    /**
     * GET /admin/moderation/pending — Danh sách sản phẩm chờ duyệt.
     */
    @GetMapping("/pending")
    public ResponseEntity<Page<ShopProductResponse>> getPendingProducts(
            @PageableDefault(size = 20) Pageable pageable) {
        log.info("[ADMIN] GET /moderation/pending");
        return ResponseEntity.ok(
                moderationService.getPendingProducts(pageable).map(this::toResponse)
        );
    }

    /**
     * GET /admin/moderation/products?status=APPROVED — Lọc sản phẩm theo status.
     */
    @GetMapping("/products")
    public ResponseEntity<Page<ShopProductResponse>> getProductsByStatus(
            @RequestParam(defaultValue = "PENDING") String status,
            @PageableDefault(size = 20) Pageable pageable) {
        log.info("[ADMIN] GET /moderation/products?status={}", status);
        return ResponseEntity.ok(
                moderationService.getProductsByStatus(status, pageable).map(this::toResponse)
        );
    }

    /**
     * POST /admin/moderation/{id}/approve — Duyệt sản phẩm.
     */
    @PostMapping("/{id}/approve")
    public ResponseEntity<ModerationResponse> approveProduct(
            @PathVariable Long id,
            @RequestHeader(value = "X-User-Id", defaultValue = "system") String adminId) {
        log.info("[ADMIN] POST /moderation/{}/approve by {}", id, adminId);
        return ResponseEntity.ok(moderationService.approveProduct(id, adminId));
    }

    /**
     * POST /admin/moderation/{id}/reject — Từ chối sản phẩm (kèm lý do).
     */
    @PostMapping("/{id}/reject")
    public ResponseEntity<ModerationResponse> rejectProduct(
            @PathVariable Long id,
            @Valid @RequestBody RejectRequest request,
            @RequestHeader(value = "X-User-Id", defaultValue = "system") String adminId) {
        log.info("[ADMIN] POST /moderation/{}/reject by {} — reason: {}", id, adminId, request.getReason());
        return ResponseEntity.ok(moderationService.rejectProduct(id, request.getReason(), adminId));
    }

    /**
     * GET /admin/moderation/stats — Thống kê nhanh cho Dashboard.
     */
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Long>> getModerationStats() {
        long pending = moderationService.countPendingProducts();
        return ResponseEntity.ok(Map.of("pendingCount", pending));
    }

    private static final String MESSAGE_KEY = "message";

    /**
     * PATCH /admin/moderation/{id}/categories — Gán danh mục cho sản phẩm.
     * Thay thế toàn bộ danh mục hiện tại bằng danh sách mới.
     */
    @PatchMapping("/{id}/categories")
    public ResponseEntity<Map<String, String>> assignCategories(
            @PathVariable Long id,
            @RequestBody ProductCategoryAssignRequest request) {
        log.info("[ADMIN] PATCH /moderation/{}/categories — ids: {}", id, request.getCategoryIds());
        moderationService.assignCategories(id, request.getCategoryIds());
        return ResponseEntity.ok(Map.of(MESSAGE_KEY, "Cập nhật danh mục thành công"));
    }

    /**
     * POST /admin/moderation/{id}/feature — Pin sản phẩm nổi bật lên đầu kệ.
     */
    @PostMapping("/{id}/feature")
    public ResponseEntity<Map<String, String>> featureProduct(@PathVariable Long id) {
        log.info("[ADMIN] POST /moderation/{}/feature", id);
        moderationService.setFeatured(id, true);
        return ResponseEntity.ok(Map.of(MESSAGE_KEY, "Đã pin sản phẩm nổi bật"));
    }

    /**
     * POST /admin/moderation/{id}/unfeature — Bỏ pin nổi bật.
     */
    @PostMapping("/{id}/unfeature")
    public ResponseEntity<Map<String, String>> unfeatureProduct(@PathVariable Long id) {
        log.info("[ADMIN] POST /moderation/{}/unfeature", id);
        moderationService.setFeatured(id, false);
        return ResponseEntity.ok(Map.of(MESSAGE_KEY, "Đã bỏ pin nổi bật"));
    }

    // --- Private mapper (ShopProduct entity → ShopProductResponse DTO) ---

    private ShopProductResponse toResponse(com.dealwear.product_service.entity.ShopProduct product) {
        return ShopProductResponse.builder()
                .id(product.getId())
                .shopId(product.getShop().getId())
                .name(product.getName())
                .description(product.getDescription())
                .imageUrl(product.getImageUrl())
                .shopPrice(product.getShopPrice())
                .dealwearPrice(product.getDealwearPrice())
                .category(product.getCategory())
                .status(product.getStatus())
                .createdAt(product.getCreatedAt())
                .updatedAt(product.getUpdatedAt())
                .build();
    }
}
