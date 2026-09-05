package com.dealwear.affiliate_service.service;

import com.dealwear.affiliate_service.dto.request.AffiliateProductRequestDTO;
import com.dealwear.affiliate_service.dto.response.AffiliateProductResponseDTO;
import com.dealwear.affiliate_service.entity.AffiliateProduct;
import com.dealwear.affiliate_service.entity.AffiliateClickLog;
import com.dealwear.affiliate_service.repository.AffiliateClickLogRepository;
import com.dealwear.affiliate_service.repository.AffiliateOrderRepository;
import com.dealwear.affiliate_service.repository.AffiliateProductRepository;
import com.dealwear.common_lib.exception.AppException;
import com.dealwear.common_lib.exception.CommonErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Base64;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import io.github.resilience4j.bulkhead.annotation.Bulkhead;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;

@Service
@RequiredArgsConstructor
@Slf4j
public class AffiliateProductService {

    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final AffiliateProductRepository productRepository;
    private final AffiliateClickLogRepository clickLogRepository;
    private final AffiliateOrderRepository orderRepository;

    @Value("${affiliate.security.secret}")
    private String secretKey;

    /**
     * Lấy tất cả sản phẩm (backward compatibility cho các endpoint cũ).
     * Cache TTL = 15 phút (cấu hình trong application.yml).
     */
    @Cacheable(value = "affiliate_products_v2", key = "'all'")
    public List<AffiliateProductResponseDTO> getAllProducts() {
        return productRepository.findAll().stream()
                .map(this::mapToResponse)
                .toList();
    }

    /**
     * Lấy sản phẩm CÓ TÌM KIẾM VÀ PHÂN TRANG — Endpoint chính cho Production.
     * Tránh OOM khi có hàng chục ngàn sản phẩm.
     * Cache theo page number + size + search params để tránh cache cục bộ.
     */
    @Cacheable(value = "affiliate_products_v2", key = "'page_' + #pageable.pageNumber + '_' + #pageable.pageSize + '_' + (#keyword ?: '') + '_' + (#categoryId ?: '') + '_' + (#status ?: '')")
    public Page<AffiliateProductResponseDTO> getProducts(String keyword, String categoryId, String status, Pageable pageable) {
        return productRepository.searchProducts(keyword, categoryId, status, pageable)
                .map(this::mapToResponse);
    }

    @org.springframework.transaction.annotation.Transactional
    @CacheEvict(value = "affiliate_products", allEntries = true)
    public AffiliateProductResponseDTO addProduct(AffiliateProductRequestDTO request) {
        try {
            log.info("Attempting to save product: {}", request.getName());
            AffiliateProduct product = mapToEntity(request);
            AffiliateProduct saved = productRepository.save(product);
            log.info("Product saved successfully with ID: {}", saved.getId());
            return mapToResponse(saved);
        } catch (Exception e) {
            log.error("CRITICAL ERROR adding product: {}. Reason: {}", request.getName(), e.getMessage(), e);
            throw new AppException(CommonErrorCode.INTERNAL_SERVER_ERROR);
        }
    }

    @org.springframework.transaction.annotation.Transactional
    @CacheEvict(value = "affiliate_products", allEntries = true)
    public List<AffiliateProductResponseDTO> addBulkProducts(List<AffiliateProductRequestDTO> requests) {
        try {
            log.info("Attempting to bulk save {} products", requests.size());
            
            // Validate & Map
            List<AffiliateProduct> products = requests.stream()
                    .filter(req -> req.getName() != null && !req.getName().isEmpty() && req.getAffiliateLink() != null)
                    .map(this::mapToEntity)
                    .toList();

            if (products.isEmpty()) {
                throw new AppException(CommonErrorCode.BAD_REQUEST);
            }

            List<AffiliateProduct> savedProducts = productRepository.saveAll(products);
            log.info("Successfully bulk saved {} products", savedProducts.size());
            
            return savedProducts.stream()
                    .map(this::mapToResponse)
                    .toList();
        } catch (AppException e) {
            throw e;
        } catch (Exception e) {
            log.error("CRITICAL ERROR bulk adding products. Reason: {}", e.getMessage(), e);
            throw new AppException(CommonErrorCode.INTERNAL_SERVER_ERROR);
        }
    }

    @org.springframework.transaction.annotation.Transactional
    @CacheEvict(value = "affiliate_products", allEntries = true)
    public AffiliateProductResponseDTO updateProduct(Long id, AffiliateProductRequestDTO request) {
        AffiliateProduct existing = productRepository.findById(id)
                .orElseThrow(() -> new AppException(CommonErrorCode.NOT_FOUND));

        existing.setName(request.getName());
        existing.setSku(request.getSku());
        existing.setDescription(request.getDescription());
        existing.setPrice(request.getPrice());
        existing.setOriginalPrice(request.getOriginalPrice());
        existing.setDiscount(request.getDiscount());
        existing.setCommission(request.getCommission());
        existing.setCategory(request.getCategory());
        existing.setBrand(request.getBrand());
        existing.setStock(request.getStock());
        existing.setImageUrl(request.getImageUrl());
        existing.setAffiliateLink(request.getAffiliateLink());
        existing.setStatus(request.getStatus());

        AffiliateProduct updated = productRepository.save(existing);
        return mapToResponse(updated);
    }

    @org.springframework.transaction.annotation.Transactional
    @CacheEvict(value = "affiliate_products", allEntries = true)
    public void deleteProduct(Long id) {
        AffiliateProduct existing = productRepository.findById(id)
                .orElseThrow(() -> new AppException(CommonErrorCode.NOT_FOUND));
        productRepository.delete(existing);
    }

    @Cacheable(value = "affiliate_products_v2", key = "#id")
    public AffiliateProduct getProductEntityById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new AppException(CommonErrorCode.NOT_FOUND));
    }

    @Cacheable(value = "affiliate_products_v2", key = "'dto_' + #id")
    public AffiliateProductResponseDTO getProductById(Long id) {
        AffiliateProduct product = productRepository.findById(id)
                .orElseThrow(() -> new AppException(CommonErrorCode.NOT_FOUND));
        return mapToResponse(product);
    }

    /**
     * Ghi log click BẤT ĐỒNG BỘ (Async).
     * Controller gọi method này rồi redirect ngay, không cần chờ DB INSERT.
     * Thread pool "clickTrackingExecutor" xử lý ngầm phía sau.
     */
    @org.springframework.scheduling.annotation.Async("clickTrackingExecutor")
    @org.springframework.transaction.annotation.Transactional
    public void logClickAsync(Long productId, String ip, String ua, String trackingId, String utmSource, String utmCampaign) {
        try {
            AffiliateClickLog logEntity = AffiliateClickLog.builder()
                    .productId(productId)
                    .ipAddress(ip)
                    .userAgent(ua)
                    .trackingId(trackingId)
                    .utmSource(utmSource)
                    .utmCampaign(utmCampaign)
                    .clickedAt(LocalDateTime.now(VN_ZONE))
                    .build();
            clickLogRepository.save(logEntity);

            // Atomic increment: DB tự cộng 1, không cần đọc lên rồi ghi lại
            productRepository.incrementClickCount(productId);

            log.debug("[ASYNC] Logged click for product {} with trackingId {}", productId, trackingId);
        } catch (Exception e) {
            log.error("[ASYNC] Failed to log click for product {}", productId, e);
        }
    }

    /** Giữ lại method cũ cho backward compatibility (analytics endpoints) */
    public AffiliateClickLog logClick(Long productId, String ipAddress, String userAgent) {
        try {
            AffiliateClickLog clickLog = AffiliateClickLog.builder()
                    .productId(productId)
                    .ipAddress(ipAddress)
                    .userAgent(userAgent)
                    .clickedAt(LocalDateTime.now(VN_ZONE))
                    .build();
            return clickLogRepository.save(clickLog);
        } catch (Exception e) {
            log.error("Failed to log click for product {}", productId, e);
            return null;
        }
    }

    public List<com.dealwear.affiliate_service.entity.AffiliateOrder> getRecentOrders() {
        return orderRepository.findAll(org.springframework.data.domain.PageRequest.of(0, 10, org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "orderTime"))).getContent();
    }

    public List<Map<String, Object>> getTopClickedProducts() {
        List<Map<String, Object>> topClicked = clickLogRepository.findTopClickedProducts();
        // Enrich với tên, danh mục, tỉ lệ hoa hồng từ bảng sản phẩm
        return topClicked.stream().map(row -> {
            Map<String, Object> enriched = new HashMap<>(row);
            Object pidObj = row.get("productid");
            if (pidObj != null) {
                try {
                    Long pid = Long.parseLong(pidObj.toString());
                    productRepository.findById(pid).ifPresent(product -> {
                        enriched.put("name", product.getName());
                        enriched.put("category", product.getCategory() != null ? product.getCategory() : "Chưa phân loại");
                        enriched.put("commission", product.getCommission() != null ? product.getCommission() : 0.0);
                        enriched.put("price", product.getPrice());
                    });
                } catch (NumberFormatException e) {
                    log.warn("Invalid productId in click logs: {}", pidObj);
                }
            }
            return enriched;
        }).toList();
    }

    private java.time.LocalDateTime[] resolveDateRanges(Integer days, String startDateStr, String endDateStr) {
        java.time.LocalDateTime startDate = null;
        java.time.LocalDateTime endDate = null;
        java.time.LocalDateTime prevStart = null;
        java.time.LocalDateTime prevEnd = null;

        if (days != null && days > 0) {
            endDate = java.time.LocalDateTime.now(VN_ZONE);
            startDate = endDate.minusDays(days);
            prevEnd = startDate;
            prevStart = prevEnd.minusDays(days);
        } else if (startDateStr != null && !startDateStr.isBlank() && endDateStr != null && !endDateStr.isBlank()) {
            try {
                startDate = java.time.LocalDate.parse(startDateStr).atStartOfDay();
                endDate = java.time.LocalDate.parse(endDateStr).atTime(23, 59, 59);
                long periodDays = Math.max(1, java.time.Duration.between(startDate.atZone(VN_ZONE), endDate.atZone(VN_ZONE)).toDays());
                prevEnd = startDate;
                prevStart = prevEnd.minusDays(periodDays);
            } catch (Exception e) {
                log.warn("Invalid date format: startDate={}, endDate={}", startDateStr, endDateStr);
            }
        } else if (days != null && days == 0) {
            // "Toàn thời gian" (All time): Query everything without date boundaries
            startDate = null;
            endDate = null;
            prevStart = null;
            prevEnd = null;
        } else {
            // Default when no params provided: 30 days
            endDate = java.time.LocalDateTime.now(VN_ZONE);
            startDate = endDate.minusDays(30);
            prevEnd = startDate;
            prevStart = prevEnd.minusDays(30);
        }
        return new java.time.LocalDateTime[]{startDate, endDate, prevStart, prevEnd};
    }

    public Map<String, Object> getDashboardStats(Integer days, String startDateStr, String endDateStr) {
        java.time.LocalDateTime[] dates = resolveDateRanges(days, startDateStr, endDateStr);
        java.time.LocalDateTime startDate = dates[0];
        java.time.LocalDateTime endDate = dates[1];
        java.time.LocalDateTime prevStart = dates[2];
        java.time.LocalDateTime prevEnd = dates[3];

        // ── Kỳ hiện tại ──
        long activeProducts = productRepository.countByStatus("active");
        long totalClicks = clickLogRepository.count(startDate, endDate);
        if (totalClicks == 0) {
            long productClicksSum = productRepository.findAll().stream()
                    .mapToLong(p -> p.getClickCount() != null ? p.getClickCount() : 0)
                    .sum();
            if (productClicksSum > 0) {
                totalClicks = productClicksSum;
            }
        }

        long totalConversions = orderRepository.countConversionOrders(startDate, endDate);
        Double commissionResult = orderRepository.getTotalCompletedCommission(startDate, endDate);
        double totalCommission = commissionResult != null ? commissionResult : 0.0;
        double epc = totalClicks > 0 ? totalCommission / totalClicks : 0.0;
        double conversionRate = totalClicks > 0 ? (double) totalConversions / totalClicks * 100 : 0.0;

        // ── Kỳ trước (Previous Period) để tính % thay đổi ──
        long prevClicks = (prevStart != null) ? clickLogRepository.count(prevStart, prevEnd) : 0;
        Double prevCommResult = (prevStart != null) ? orderRepository.getTotalCompletedCommission(prevStart, prevEnd) : null;
        double prevCommission = prevCommResult != null ? prevCommResult : 0.0;
        long prevConversions = (prevStart != null) ? orderRepository.countConversionOrders(prevStart, prevEnd) : 0;
        double prevEpc = prevClicks > 0 ? prevCommission / prevClicks : 0.0;
        double prevConvRate = prevClicks > 0 ? (double) prevConversions / prevClicks * 100 : 0.0;

        // ── Tính % thay đổi so với kỳ trước ──
        Map<String, Object> result = new HashMap<>();
        result.put("totalProducts", activeProducts);
        result.put("totalClicks", totalClicks);
        result.put("totalCommission", totalCommission);
        result.put("epc", Math.round(epc * 100.0) / 100.0);
        result.put("conversionRate", Math.round(conversionRate * 100.0) / 100.0);
        result.put("clicksChange", calcChange(totalClicks, prevClicks));
        result.put("commissionChange", calcChange(totalCommission, prevCommission));
        result.put("epcChange", calcChange(epc, prevEpc));
        result.put("conversionChange", calcChange(conversionRate, prevConvRate));
        result.put("sectorDistribution", orderRepository.getSectorDistribution(startDate, endDate));
        result.put("campaigns", clickLogRepository.getCampaignPerformance(startDate, endDate));
        return result;
    }

    /** Tính phần trăm thay đổi giữa 2 kỳ. Trả 0 nếu kỳ trước = 0. */
    private double calcChange(double current, double previous) {
        if (previous == 0) return current > 0 ? 100.0 : 0.0;
        return Math.round((current - previous) / previous * 100.0 * 10.0) / 10.0;
    }

    public Map<String, Object> getRevenueChartData(Integer days, String startDateStr, String endDateStr) {
        java.time.LocalDateTime startDate = null;
        java.time.LocalDateTime endDate = null;

        if (days != null && days > 0) {
            startDate = java.time.LocalDateTime.now(VN_ZONE).minusDays(days);
            endDate = java.time.LocalDateTime.now(VN_ZONE);
        } else if (startDateStr != null && !startDateStr.isBlank() && endDateStr != null && !endDateStr.isBlank()) {
            try {
                startDate = java.time.LocalDate.parse(startDateStr).atStartOfDay();
                endDate = java.time.LocalDate.parse(endDateStr).atTime(23, 59, 59);
            } catch (Exception e) {
                log.warn("Invalid date format: startDate={}, endDate={}", startDateStr, endDateStr);
            }
        } else if (days != null && days == 0) {
            // "Toàn thời gian" (All time): return all historical revenue & clicks
            startDate = null;
            endDate = null;
        } else {
            // Default when no params provided: 30 days
            startDate = java.time.LocalDateTime.now(VN_ZONE).minusDays(30);
            endDate = java.time.LocalDateTime.now(VN_ZONE);
        }

        Map<String, Object> result = new HashMap<>();
        result.put("revenue", orderRepository.getRevenueBetween(startDate, endDate));
        result.put("clicks", clickLogRepository.getClicksBetween(startDate, endDate));
        return result;
    }

    public Object getRecentClicks(int page, int size) {
        org.springframework.data.domain.Pageable pageable = org.springframework.data.domain.PageRequest.of(
                page, size, org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "clickedAt"));
        org.springframework.data.domain.Page<AffiliateClickLog> result = clickLogRepository.findAll(pageable);
        Map<String, Object> response = new HashMap<>();
        response.put("content", result.getContent());
        response.put("totalPages", result.getTotalPages());
        response.put("totalElements", result.getTotalElements());
        response.put("page", result.getNumber());
        response.put("size", result.getSize());
        return response;
    }

    public List<AffiliateClickLog> getRecentClicks() {
        return clickLogRepository.findAll(org.springframework.data.domain.PageRequest.of(0, 10, org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "clickedAt"))).getContent();
    }

    /**
     * Giả lập gọi API bên ngoài (Shopee) với Circuit Breaker, Retry và Bulkhead.
     */
    @CircuitBreaker(name = "shopeeService", fallbackMethod = "shopeeFallback")
    @Retry(name = "shopeeService")
    @Bulkhead(name = "shopeeService")
    public String callExternalShopeeApi() {
        // Trong thực tế sẽ dùng FeignClient hoặc RestTemplate gọi Shopee
        // Nếu Shopee lỗi, Circuit Breaker sẽ ngắt và gọi fallback
        log.info("Calling external Shopee API...");
        return "Shopee Data Sync Success";
    }

    public String shopeeFallback(Exception e) {
        log.error(">>> [CIRCUIT BREAKER] Shopee API is down! Reason: {}. Using fallback.", e.getMessage());
        return "Dữ liệu tạm thời (Fallback Mode)";
    }

    public String generateHmac(Long id, long expires, String clientIp) {
        try {
            String payload = id + ":" + expires + ":" + clientIp;
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKeySpec = new SecretKeySpec(secretKey.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(secretKeySpec);
            byte[] hash = mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
            return Base64.getUrlEncoder().withoutPadding().encodeToString(hash);
        } catch (Exception e) {
            log.error("Error generating HMAC for ID {}: {}", id, e.getMessage());
            throw new AppException(CommonErrorCode.INTERNAL_SERVER_ERROR);
        }
    }

    private AffiliateProduct mapToEntity(AffiliateProductRequestDTO dto) {
        return AffiliateProduct.builder()
                .name(dto.getName())
                .sku(dto.getSku())
                .description(dto.getDescription())
                .price(dto.getPrice())
                .originalPrice(dto.getOriginalPrice())
                .discount(dto.getDiscount())
                .commission(dto.getCommission())
                .category(dto.getCategory())
                .brand(dto.getBrand())
                .stock(dto.getStock())
                .imageUrl(dto.getImageUrl())
                .affiliateLink(dto.getAffiliateLink())
                .status(dto.getStatus())
                .build();
    }

    private AffiliateProductResponseDTO mapToResponse(AffiliateProduct entity) {
        return AffiliateProductResponseDTO.builder()
                .id(entity.getId() != null ? entity.getId().toString() : null)
                .name(entity.getName())
                .sku(entity.getSku())
                .description(entity.getDescription())
                .price(entity.getPrice())
                .originalPrice(entity.getOriginalPrice())
                .discount(entity.getDiscount())
                .commission(entity.getCommission())
                .category(entity.getCategory())
                .brand(entity.getBrand())
                .stock(entity.getStock())
                .imageUrl(entity.getImageUrl())
                .affiliateLink(entity.getAffiliateLink())
                .status(entity.getStatus())
                .clickCount(entity.getClickCount() != null ? entity.getClickCount() : 0)
                .build();
    }
}
