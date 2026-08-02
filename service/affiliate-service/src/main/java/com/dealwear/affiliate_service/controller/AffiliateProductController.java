package com.dealwear.affiliate_service.controller;

import com.dealwear.affiliate_service.dto.request.AffiliateProductRequestDTO;
import com.dealwear.affiliate_service.dto.response.AffiliateProductResponseDTO;
import com.dealwear.affiliate_service.entity.AffiliateProduct;
import com.dealwear.affiliate_service.service.AffiliateProductService;
import com.dealwear.affiliate_service.service.ReconciliationService;
import com.dealwear.common_lib.dto.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import com.dealwear.common_lib.audit.AuditLog;

import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@Slf4j
@RestController
@RequestMapping("/v1/affiliates/products")
@RequiredArgsConstructor
public class AffiliateProductController {

    private final AffiliateProductService affiliateProductService;
    private final ReconciliationService reconciliationService;
    private final com.dealwear.affiliate_service.service.ShopeeApiService shopeeApiService;
    private final StringRedisTemplate redisTemplate;

    // Helper: Trích xuất IP khách hàng
    private String getClientIp(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            return xForwardedFor.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }

    // Helper: Phát hiện Bot/Crawler cơ bản
    private boolean isBot(String userAgent) {
        if (userAgent == null) return false; // Cho phép nếu không có UA khi test
        String ua = userAgent.toLowerCase();
        // Cho phép Postman/Java/Curl để tiện test local
        return (ua.contains("bot") || ua.contains("crawl") || ua.contains("spider") 
            || ua.contains("wget")) && !ua.contains("postman");
    }

    /**
     * Public API: Lấy tất cả sản phẩm Affiliate (backward compatibility).
     */
    @GetMapping
    public ApiResponse<List<AffiliateProductResponseDTO>> getAllProducts() {
        log.info("Fetching all affiliate products");
        return ApiResponse.success(affiliateProductService.getAllProducts());
    }

    /**
     * Public API: Lấy chi tiết một sản phẩm Affiliate theo ID.
     */
    @GetMapping("/{id}")
    public ApiResponse<AffiliateProductResponseDTO> getProductById(@PathVariable Long id) {
        log.info("Fetching affiliate product ID: {}", id);
        return ApiResponse.success(affiliateProductService.getProductById(id));
    }

    /**
     * Public API: Lấy sản phẩm Affiliate CÓ PHÂN TRANG (Production endpoint).
     * Ví dụ: GET /affiliates/products/paged?page=0&size=20
     */
    @GetMapping("/paged")
    public ApiResponse<org.springframework.data.domain.Page<AffiliateProductResponseDTO>> getProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String categoryId,
            @RequestParam(required = false) String status) {
        log.info("Fetching affiliate products page={}, size={}, keyword={}", page, size, keyword);
        // Giới hạn tối đa 100 sản phẩm/trang để tránh abuse
        int safeSize = Math.min(size, 100);
        org.springframework.data.domain.Pageable pageable = 
            org.springframework.data.domain.PageRequest.of(page, safeSize, 
                org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "clickCount"));
        return ApiResponse.success(affiliateProductService.getProducts(keyword, categoryId, status, pageable));
    }

    /**
     * Admin API: Thêm sản phẩm.
     */
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @AuditLog(action = "CREATE_AFFILIATE_PRODUCT", description = "Admin tạo sản phẩm affiliate mới")
    public ApiResponse<AffiliateProductResponseDTO> addProduct(@Valid @RequestBody AffiliateProductRequestDTO request) {
        log.info("Admin adding affiliate product: {}", request.getName());
        return ApiResponse.success(affiliateProductService.addProduct(request));
    }

    /**
     * Admin API: Import hàng loạt từ Crawler.
     */
    @PostMapping("/bulk-import-from-data")
    @PreAuthorize("hasRole('ADMIN')")
    @AuditLog(action = "BULK_IMPORT_PRODUCTS", description = "Admin import hàng loạt sản phẩm từ tool cào")
    public ResponseEntity<ApiResponse<Integer>> bulkImportProducts(@Valid @RequestBody List<AffiliateProductRequestDTO> requestDTOs) {
        log.info("Received request to bulk import {} products from scraped data", requestDTOs.size());
        List<AffiliateProductResponseDTO> importedProducts = affiliateProductService.addBulkProducts(requestDTOs);
        return ResponseEntity.ok(ApiResponse.success(importedProducts.size()));
    }

    @PostMapping("/analytics/orders/import")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Integer>>> importOrdersReconciliation(@RequestParam("file") MultipartFile file) {
        log.info("Received file for reconciliation: {}", file.getOriginalFilename());
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error(400, "File is empty"));
        }
        try {
            Map<String, Integer> result = reconciliationService.processReconciliationFile(file);
            return ResponseEntity.ok(ApiResponse.success(result));
        } catch (Exception e) {
            log.error("Error processing reconciliation file", e);
            return ResponseEntity.internalServerError().body(ApiResponse.error(500, "Error processing file: " + e.getMessage()));
        }
    }

    /**
     * Admin API: Cập nhật sản phẩm.
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @AuditLog(action = "UPDATE_AFFILIATE_PRODUCT", description = "Admin cập nhật sản phẩm affiliate")
    public ApiResponse<AffiliateProductResponseDTO> updateProduct(@PathVariable Long id, @Valid @RequestBody AffiliateProductRequestDTO request) {
        log.info("Admin updating affiliate product ID: {}", id);
        return ApiResponse.success(affiliateProductService.updateProduct(id, request));
    }

    /**
     * Admin API: Xóa sản phẩm.
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @AuditLog(action = "DELETE_AFFILIATE_PRODUCT", description = "Admin xóa sản phẩm affiliate")
    public ApiResponse<Void> deleteProduct(@PathVariable Long id) {
        log.info("Admin deleting affiliate product ID: {}", id);
        affiliateProductService.deleteProduct(id);
        return ApiResponse.success(null);
    }

    /**
     * Admin API: Thống kê Click.
     */
    @GetMapping("/analytics/top-clicked")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<java.util.List<java.util.Map<String, Object>>> getTopClickedProducts() {
        log.info("Fetching top clicked affiliate products");
        return ApiResponse.success(affiliateProductService.getTopClickedProducts());
    }

    @GetMapping("/analytics/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<java.util.Map<String, Object>> getDashboardStats(
            @RequestParam(required = false) Integer days,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        return ApiResponse.success(affiliateProductService.getDashboardStats(days, startDate, endDate));
    }

    @GetMapping("/analytics/recent-clicks")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Object> getRecentClicks(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ApiResponse.success(affiliateProductService.getRecentClicks(page, size));
    }

    @GetMapping("/analytics/recent-orders")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<java.util.List<com.dealwear.affiliate_service.entity.AffiliateOrder>> getRecentOrders() {
        return ApiResponse.success(affiliateProductService.getRecentOrders());
    }

    @GetMapping("/analytics/revenue-chart")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<Map<String, Object>> getRevenueChartData(
            @RequestParam(required = false) Integer days,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        log.info("Fetching revenue chart data with days={}, startDate={}, endDate={}", days, startDate, endDate);
        return ApiResponse.success(affiliateProductService.getRevenueChartData(days, startDate, endDate));
    }

    /**
     * API Tạo Link An Toàn (Được gọi bởi Frontend trước khi User click)
     */
    @GetMapping("/{id}/generate-secure-link")
    public ApiResponse<String> generateSecureLink(
            @PathVariable Long id, 
            @RequestParam(required = false) String utmSource,
            @RequestParam(required = false) String utmCampaign,
            HttpServletRequest request) {
        String clientIp = getClientIp(request);
        long expires = System.currentTimeMillis() + TimeUnit.MINUTES.toMillis(5); // Link chỉ sống 5 phút
        String signature = affiliateProductService.generateHmac(id, expires, clientIp);
        
        String secureUrl = String.format("/api/v1/affiliates/products/secure-go/%d?exp=%d&sig=%s", id, expires, signature);
        if (utmSource != null && !utmSource.isEmpty()) secureUrl += "&utmSource=" + utmSource;
        if (utmCampaign != null && !utmCampaign.isEmpty()) secureUrl += "&utmCampaign=" + utmCampaign;
        return ApiResponse.success(secureUrl);
    }

    /**
     * Link Redirector Cấp Độ Production (HMAC + Rate Limit + Anti-Bot)
     */
    @GetMapping("/secure-go/{id}")
    public ResponseEntity<Object> secureRedirectToAffiliate(
            @PathVariable Long id,
            @RequestParam("exp") Long expires,
            @RequestParam("sig") String signature,
            @RequestParam(required = false) String utmSource,
            @RequestParam(required = false) String utmCampaign,
            HttpServletRequest request) {
            
        String userAgent = request.getHeader(HttpHeaders.USER_AGENT);
        String referer = request.getHeader(HttpHeaders.REFERER);
        String clientIp = getClientIp(request);

        // 0. Lớp giáp Tuyệt Đối: Xác thực Chữ Ký HMAC & Thời Gian Sống
        if (System.currentTimeMillis() > expires) {
            log.warn(">>> [SECURITY] Link expired. ID: {}, IP: {}", id, clientIp);
            return ResponseEntity.status(HttpStatus.GONE).body("Link đã hết hạn (Phòng chống Replay Attack)");
        }

        String expectedSignature = affiliateProductService.generateHmac(id, expires, clientIp);
        if (!expectedSignature.equals(signature)) {
            log.warn(">>> [SECURITY] Invalid HMAC Signature. Possible Tampering! IP: {}", clientIp);
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Chữ ký không hợp lệ (Phòng chống giả mạo)");
        }

        // 1. Lớp giáp 1: Chống Bot & Crawler (User-Agent Filter)
        if (isBot(userAgent)) {
            log.warn(">>> [SECURITY] Blocked bot or empty UA. IP: {}, UA: {}", clientIp, userAgent);
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access Denied: Invalid Agent");
        }

        // 2. Lớp giáp 2: Kiểm tra nguồn gốc (Referer Validation - Anti-Hijacking)
        // Trong thực tế sẽ thay "localhost" bằng domain thật (vd: dealwear.vn)
        // Chú ý: Khi Frontend dùng target="_blank" kèm rel="noopener noreferrer", Referer sẽ bị null.
        if (referer != null && !referer.contains("localhost") && !referer.contains("dealwear.vn")) {
             log.warn(">>> [SECURITY] Blocked invalid referer. IP: {}, Referer: {}", clientIp, referer);
             return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access Denied: Invalid Origin");
        }

        // 3. Lớp giáp 3: Giới hạn tần suất (Rate Limiting via Redis)
        String redisKey = "rate_limit:affiliate:go:" + clientIp;
        Long clicks = redisTemplate.opsForValue().increment(redisKey);
        if (clicks != null) {
            if (clicks == 1) {
                redisTemplate.expire(redisKey, 1, TimeUnit.MINUTES);
            } else {
                Long ttl = redisTemplate.getExpire(redisKey);
                if (ttl != null && ttl == -1) {
                    redisTemplate.expire(redisKey, 1, TimeUnit.MINUTES);
                }
            }
        }
        if (clicks != null && clicks > 15) { // Tối đa 15 clicks / phút / IP
            log.warn(">>> [SECURITY] Rate limit exceeded for IP: {}", clientIp);
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body("Too Many Requests");
        }

        AffiliateProduct p = affiliateProductService.getProductEntityById(id);
        
        // 4. Sinh TSID làm sub_id để đối soát hoa hồng với Shopee sau này (đồng bộ với chuẩn ID của hệ thống)
        String trackingId = io.hypersistence.tsid.TSID.fast().toString();

        // 5. Gắn SubID vào link Shopee qua Shopee Open API (Chống mất hoa hồng do tự nối chuỗi)
        String finalUrl = shopeeApiService.generateCustomLink(p.getAffiliateLink(), trackingId).join();

        // 6. Ghi log ASYNC (fire-and-forget): Redirect trả về ngay, log ghi ngầm phía sau
        affiliateProductService.logClickAsync(id, clientIp, userAgent, trackingId, utmSource, utmCampaign);

        log.info("Redirecting to affiliate: {} for IP: {}", p.getName(), clientIp);
        
        return ResponseEntity.status(HttpStatus.FOUND)
                .location(java.net.URI.create(finalUrl))
                .build();
    }

    /**
     * Public Campaign Redirector (Không yêu cầu HMAC vì link mang đi share public)
     * Dành cho các chiến dịch quảng cáo TikTok, Facebook, Instagram
     */
    @GetMapping("/{id}/redirect")
    public ResponseEntity<Object> publicCampaignRedirect(
            @PathVariable Long id,
            @RequestParam(name = "utm_source", required = false) String utmSource,
            @RequestParam(name = "utm_campaign", required = false) String utmCampaign,
            HttpServletRequest request) {
            
        String userAgent = request.getHeader(HttpHeaders.USER_AGENT);
        String clientIp = getClientIp(request);

        // 1. Chống Bot/Crawler spam click ảo
        if (isBot(userAgent)) {
            log.warn(">>> [SECURITY] Blocked bot from public redirect. IP: {}, UA: {}", clientIp, userAgent);
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Access Denied: Invalid Agent");
        }

        // 2. Giới hạn tần suất (Rate Limiting via Redis)
        String redisKey = "rate_limit:affiliate:campaign:" + clientIp;
        Long clicks = redisTemplate.opsForValue().increment(redisKey);
        if (clicks != null) {
            if (clicks == 1) {
                redisTemplate.expire(redisKey, 1, TimeUnit.MINUTES);
            } else {
                Long ttl = redisTemplate.getExpire(redisKey);
                if (ttl != null && ttl == -1) {
                    redisTemplate.expire(redisKey, 1, TimeUnit.MINUTES);
                }
            }
        }
        if (clicks != null && clicks > 30) { // Cân nhắc mức limit hợp lý cho public
            log.warn(">>> [SECURITY] Rate limit exceeded on public redirect for IP: {}", clientIp);
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body("Too Many Requests");
        }

        AffiliateProduct p = affiliateProductService.getProductEntityById(id);
        
        // 3. Sinh TSID siêu tốc làm sub_id để đối soát
        String trackingId = io.hypersistence.tsid.TSID.fast().toString();

        // 4. Gắn SubID vào link Shopee
        String finalUrl = shopeeApiService.generateCustomLink(p.getAffiliateLink(), trackingId).join();

        // 5. Ghi log ASYNC (fire-and-forget) - tốc độ phản hồi cực nhanh cho người dùng
        affiliateProductService.logClickAsync(id, clientIp, userAgent, trackingId, utmSource, utmCampaign);

        log.info("Public Campaign Redirect: {} for IP: {} [source={}, campaign={}]", p.getName(), clientIp, utmSource, utmCampaign);
        
        return ResponseEntity.status(HttpStatus.FOUND)
                .location(java.net.URI.create(finalUrl))
                .build();
    }
}
