package com.dealwear.affiliate_service.job;

import com.dealwear.affiliate_service.entity.AffiliateProduct;
import com.dealwear.affiliate_service.repository.AffiliateProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class AffiliateSyncJob {

    private static final String STATUS_INACTIVE = "inactive";
    private static final String STATUS_ACTIVE = "active";

    private final AffiliateProductRepository productRepository;
    private final SecureRandom random = new SecureRandom();

    /**
     * Chạy tự động vào lúc 02:00 sáng mỗi ngày.
     * Cú pháp Cron: Giây Phút Giờ Ngày Tháng Thứ
     */
    @Scheduled(cron = "0 0 2 * * ?")
    @Transactional
    @CacheEvict(value = "affiliate_products", allEntries = true) // Xóa Cache khi data thay đổi
    public void syncAffiliateProducts() {
        log.info(">>> [CRON JOB] Bắt đầu đồng bộ dữ liệu Affiliate từ Shopee Open API...");
        
        List<AffiliateProduct> products = productRepository.findAll();
        if (products.isEmpty()) {
            log.info(">>> [CRON JOB] Không có sản phẩm nào cần đồng bộ.");
            return;
        }

        int updatedCount = 0;
        int deactivatedCount = 0;

        for (AffiliateProduct product : products) {
            // Mô phỏng (Mockup) gọi HTTP GET tới Shopee API
            boolean isRemovedFromShopee = simulateShopeeApiCheck(product.getSku());
            
            if (isRemovedFromShopee) {
                product.setStatus(STATUS_INACTIVE);
                product.setStock(0);
                deactivatedCount++;
            } else {
                // Giả lập Shopee thay đổi tồn kho. 
                // Thực tế: product.setStock(shopeeResponse.getStock());
                int newStock = simulateShopeeStock(product.getStock());
                product.setStock(newStock);
                
                // Nếu hết hàng thì tự động ẩn để tránh người dùng bấm vào link lỗi
                if (newStock == 0) {
                    product.setStatus(STATUS_INACTIVE);
                } else if (STATUS_INACTIVE.equals(product.getStatus())) {
                    product.setStatus(STATUS_ACTIVE); // Có hàng lại
                }
                updatedCount++;
            }
        }
        
        // Lưu hàng loạt xuống Database (1 query duy nhất thay vì N query)
        productRepository.saveAll(products); 
        
        log.info(">>> [CRON JOB] Hoàn tất đồng bộ. Cập nhật: {}, Đã ẩn (Hết hàng/Gỡ bỏ): {}", updatedCount, deactivatedCount);
    }

    // --- Mock Methods (Thay thế bằng RestTemplate/WebClient khi có AppKey thật) ---
    private boolean simulateShopeeApiCheck(String sku) {
        // Tỉ lệ 5% link bị Shopee gỡ bỏ hoặc Shop bị khóa
        return random.nextInt(100) < 5;
    }

    private int simulateShopeeStock(Integer currentStock) {
        if (currentStock == null) currentStock = 0;
        // Mô phỏng lượng tồn kho bay động do có người mua
        int change = random.nextInt(11) - 5; // Tăng/giảm ngẫu nhiên từ -5 đến 5
        return Math.max(0, currentStock + change);
    }
}
