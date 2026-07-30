package com.dealwear.product_service.service;

import com.dealwear.product_service.dto.ModerationResponse;
import com.dealwear.product_service.entity.ProductCategory;
import com.dealwear.product_service.entity.ShopProduct;
import com.dealwear.product_service.exception.ResourceNotFoundException;
import com.dealwear.product_service.repository.ProductCategoryRepository;
import com.dealwear.product_service.repository.ShopProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Service xử lý nghiệp vụ Moderation (Duyệt/Từ chối sản phẩm) cho Admin.
 *
 * Luồng hoạt động:
 * 1. User submit sản phẩm → status = PENDING
 * 2. Admin duyệt → status = APPROVED (sản phẩm hiển thị trên trang chủ)
 * 3. Admin từ chối → status = REJECTED (kèm lý do)
 */
@Service
@Slf4j
@RequiredArgsConstructor
public class ModerationService {

    private static final String PRODUCT_NOT_FOUND = "Không tìm thấy sản phẩm ID: ";

    private final ShopProductRepository shopProductRepository;
    private final ProductCategoryRepository productCategoryRepository;
    private final PartnerShopService partnerShopService;

    /**
     * Lấy danh sách sản phẩm đang chờ duyệt (PENDING).
     */
    @Transactional(readOnly = true)
    public Page<ShopProduct> getPendingProducts(Pageable pageable) {
        return shopProductRepository.findByStatus("PENDING", pageable);
    }

    /**
     * Lấy danh sách sản phẩm theo status bất kỳ.
     */
    @Transactional(readOnly = true)
    public Page<ShopProduct> getProductsByStatus(String status, Pageable pageable) {
        return shopProductRepository.findByStatus(status, pageable);
    }

    /**
     * Admin duyệt sản phẩm: PENDING → APPROVED.
     */
    @Transactional
    public ModerationResponse approveProduct(Long productId, String adminId) {
        ShopProduct product = shopProductRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException(PRODUCT_NOT_FOUND + productId));

        String previousStatus = product.getStatus();
        product.setStatus("APPROVED");
        product.setModeratedBy(adminId);
        product.setModeratedAt(LocalDateTime.now(java.time.ZoneId.systemDefault()));
        product.setRejectReason(null);
        shopProductRepository.save(product);

        // Xóa cache Redis để trang public hiển thị đúng ngay sau khi duyệt
        if (partnerShopService != null && product.getShop() != null) {
            partnerShopService.evictProductCaches(product.getShop().getId());
        }

        log.info("[MODERATION] Product {} approved by admin {}. Status: {} → APPROVED",
                productId, adminId, previousStatus);

        return buildModerationResponse(product, previousStatus, "APPROVED", adminId, null);
    }

    /**
     * Admin từ chối sản phẩm: PENDING → REJECTED (kèm lý do).
     */
    @Transactional
    public ModerationResponse rejectProduct(Long productId, String reason, String adminId) {
        ShopProduct product = shopProductRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException(PRODUCT_NOT_FOUND + productId));

        String previousStatus = product.getStatus();
        product.setStatus("REJECTED");
        product.setRejectReason(reason);
        product.setModeratedBy(adminId);
        product.setModeratedAt(LocalDateTime.now(java.time.ZoneId.systemDefault()));
        shopProductRepository.save(product);

        // Xóa cache Redis để trang public ẩn sản phẩm bị từ chối ngay lập tức
        if (partnerShopService != null && product.getShop() != null) {
            partnerShopService.evictProductCaches(product.getShop().getId());
        }

        log.info("[MODERATION] Product {} rejected by admin {}. Reason: {}",
                productId, adminId, reason);

        return buildModerationResponse(product, previousStatus, "REJECTED", adminId, reason);
    }

    /**
     * Đếm số sản phẩm chờ duyệt (cho Dashboard widget).
     */
    @Transactional(readOnly = true)
    public long countPendingProducts() {
        return shopProductRepository.countByStatus("PENDING");
    }

    // --- Private Helper ---

    /**
     * Gán danh mục cho sản phẩm (thay thế toàn bộ list cũ).
     */
    @Transactional
    public void assignCategories(Long productId, List<Long> categoryIds) {
        ShopProduct product = shopProductRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException(PRODUCT_NOT_FOUND + productId));

        Set<ProductCategory> categories = new HashSet<>();
        if (categoryIds != null && !categoryIds.isEmpty()) {
            List<ProductCategory> found = productCategoryRepository.findAllById(categoryIds);
            categories.addAll(found);
        }
        product.setCategories(categories);
        shopProductRepository.save(product);
        partnerShopService.evictProductCaches(product.getShop().getId());
        log.info("[MODERATION] Product {} categories updated: {}", productId, categoryIds);
    }

    /**
     * Đặt / bỏ pin nổi bật cho sản phẩm.
     */
    @Transactional
    public void setFeatured(Long productId, boolean featured) {
        ShopProduct product = shopProductRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException(PRODUCT_NOT_FOUND + productId));
        product.setFeatured(featured);
        shopProductRepository.save(product);
        partnerShopService.evictProductCaches(product.getShop().getId());
        log.info("[MODERATION] Product {} featured = {}", productId, featured);
    }

    // --- Private Helper ---

    private ModerationResponse buildModerationResponse(
            ShopProduct product, String previousStatus, String newStatus, String adminId, String reason) {
        return ModerationResponse.builder()
                .productId(product.getId())
                .shopId(product.getShop().getId())
                .productName(product.getName())
                .shopName(product.getShop().getName())
                .previousStatus(previousStatus)
                .newStatus(newStatus)
                .moderatedBy(adminId)
                .rejectReason(reason)
                .moderatedAt(LocalDateTime.now(java.time.ZoneId.systemDefault()))
                .build();
    }
}
