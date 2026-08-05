package com.dealwear.product_service.controller;

import com.dealwear.product_service.dto.PartnerShopRequest;
import com.dealwear.product_service.dto.PartnerShopResponse;
import com.dealwear.product_service.dto.AiProductSyncRequest;
import com.dealwear.product_service.dto.ShopProductRequest;
import com.dealwear.product_service.dto.ShopProductResponse;
import com.dealwear.product_service.dto.PagedResponse;
import com.dealwear.product_service.service.PartnerShopService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping({"/v1/products/partner-shops", "/v1/partner-shops"})
@RequiredArgsConstructor
public class PartnerShopController {

    private final PartnerShopService partnerShopService;

    // ==========================================
    // PARTNER SHOP ENDPOINTS
    // ==========================================

    @GetMapping
    public ResponseEntity<PagedResponse<PartnerShopResponse>> searchShops(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String status,
            @RequestHeader(value = "X-User-Role", required = false) String userRole,
            @PageableDefault(size = 12) Pageable pageable) {
        boolean isAdmin = "ROLE_ADMIN".equals(userRole) || "ADMIN".equals(userRole);
        String effectiveStatus = "ACTIVE";
        if (isAdmin) {
            effectiveStatus = (status != null && !status.isBlank()) ? status.toUpperCase() : "ALL";
        }
        log.info("GET /partner-shops - keyword: {}, category: {}, status: {} (admin: {})", keyword, category, effectiveStatus, isAdmin);
        return ResponseEntity.ok(partnerShopService.searchShops(keyword, category, effectiveStatus, pageable));
    }

    /**
     * GET /partner-shops/public/products — Sản phẩm đã APPROVED, công khai cho người dùng.
     * Không cần xác thực. Hỗ trợ filter keyword + categorySlug + sort.
     */
    @GetMapping("/public/products")
    public ResponseEntity<PagedResponse<ShopProductResponse>> searchPublicProducts(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String categorySlug,
            @PageableDefault(size = 24) Pageable pageable) {
        log.info("GET /partner-shops/public/products - keyword: {}, categorySlug: {}", keyword, categorySlug);
        return ResponseEntity.ok(partnerShopService.searchPublicProducts(keyword, categorySlug, pageable));
    }

    @GetMapping("/slug/{slug}")
    public ResponseEntity<PartnerShopResponse> getShopBySlug(@PathVariable String slug) {
        return ResponseEntity.ok(partnerShopService.getShopBySlug(slug));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PartnerShopResponse> getShopById(@PathVariable Long id) {
        return ResponseEntity.ok(partnerShopService.getShopById(id));
    }

    @PostMapping
    public ResponseEntity<PartnerShopResponse> createShop(@Valid @RequestBody PartnerShopRequest request) {
        return new ResponseEntity<>(partnerShopService.createShop(request), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<PartnerShopResponse> updateShop(
            @PathVariable Long id, 
            @Valid @RequestBody PartnerShopRequest request) {
        return ResponseEntity.ok(partnerShopService.updateShop(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteShop(@PathVariable Long id) {
        partnerShopService.deleteShop(id);
        return ResponseEntity.noContent().build();
    }

    // ==========================================
    // SHOP PRODUCT ENDPOINTS
    // ==========================================

    @GetMapping("/{shopId}/products")
    public ResponseEntity<PagedResponse<ShopProductResponse>> searchShopProducts(
            @PathVariable Long shopId,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String category,
            @RequestParam(required = false, defaultValue = "APPROVED") String status,
            @RequestHeader(value = "X-User-Role", required = false) String userRole,
            @PageableDefault(size = 12) Pageable pageable) {
        boolean isAdmin = "ROLE_ADMIN".equals(userRole) || "ADMIN".equals(userRole);
        String effectiveStatus = "APPROVED";
        if (isAdmin) {
            effectiveStatus = (status != null && !status.isBlank()) ? status.toUpperCase() : "ALL";
        }
        return ResponseEntity.ok(partnerShopService.searchShopProducts(shopId, keyword, category, effectiveStatus, pageable));
    }

    @PostMapping("/{shopId}/products")
    public ResponseEntity<ShopProductResponse> addShopProduct(
            @PathVariable Long shopId,
            @Valid @RequestBody ShopProductRequest request) {
        return new ResponseEntity<>(partnerShopService.addShopProduct(shopId, request), HttpStatus.CREATED);
    }

    /**
     * API chuyên dụng để n8n gọi vào sau khi AI (Gemini) xử lý xong.
     */
    @PostMapping("/{shopId}/sync-ai")
    public ResponseEntity<ShopProductResponse> syncAiProduct(
            @PathVariable Long shopId,
            @RequestBody AiProductSyncRequest request) {
        log.info("Received AI Sync webhook from n8n for shop: {}", shopId);
        return new ResponseEntity<>(partnerShopService.syncAiProduct(shopId, request), HttpStatus.CREATED);
    }

    @PutMapping("/{shopId}/products/{productId}")
    public ResponseEntity<ShopProductResponse> updateShopProduct(
            @PathVariable Long shopId,
            @PathVariable Long productId,
            @Valid @RequestBody ShopProductRequest request) {
        return ResponseEntity.ok(partnerShopService.updateShopProduct(shopId, productId, request));
    }

    @DeleteMapping("/{shopId}/products/{productId}")
    public ResponseEntity<Void> deleteShopProduct(
            @PathVariable Long shopId,
            @PathVariable Long productId) {
        partnerShopService.deleteShopProduct(shopId, productId);
        return ResponseEntity.noContent().build();
    }
}
