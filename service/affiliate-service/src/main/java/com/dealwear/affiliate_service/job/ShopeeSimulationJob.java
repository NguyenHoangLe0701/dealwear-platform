package com.dealwear.affiliate_service.job;

import com.dealwear.affiliate_service.entity.AffiliateClickLog;
import com.dealwear.affiliate_service.repository.AffiliateClickLogRepository;
import com.dealwear.affiliate_service.service.ReconciliationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.util.List;
import io.hypersistence.tsid.TSID;

/**
 * Job mô phỏng việc nhận dữ liệu đơn hàng từ Shopee.
 * Trong thực tế, đây sẽ là nơi gọi Shopee Open API hoặc nhận Webhook.
 */
@Component
@RequiredArgsConstructor
@Slf4j
@ConditionalOnProperty(name = "affiliate.simulation.enabled", matchIfMissing = false)
public class ShopeeSimulationJob {

    private final AffiliateClickLogRepository clickLogRepository;
    private final ReconciliationService reconciliationService;
    private final SecureRandom random = new SecureRandom();

    @Scheduled(fixedDelayString = "${affiliate.simulation.delay:60000}") // Mặc định 60 giây chạy một lần
    public void simulateShopeeOrders() {
        log.info(">>> [SIMULATION] Starting Shopee Order Simulation...");
        
        // Lấy 5 click gần nhất để "biến" thành đơn hàng
        List<AffiliateClickLog> recentClicks = clickLogRepository.findAll(
                org.springframework.data.domain.PageRequest.of(0, 5, 
                org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "clickedAt"))
        ).getContent();

        if (recentClicks.isEmpty()) {
            log.info(">>> [SIMULATION] No clicks found to simulate orders.");
            return;
        }

        // Chọn ngẫu nhiên 1-2 click để tạo đơn hàng
        int ordersToCreate = random.nextInt(2) + 1;
        for (int i = 0; i < ordersToCreate && i < recentClicks.size(); i++) {
            AffiliateClickLog click = recentClicks.get(i);
            
            String orderSn = "SHP-" + TSID.fast().toString().substring(0, 8).toUpperCase();
            String subId = String.valueOf(click.getId());
            
            // Giá trị đơn hàng từ 100k - 2tr
            BigDecimal orderValue = BigDecimal.valueOf(100000L + random.nextInt(1900000));
            // Hoa hồng từ 5-15%
            BigDecimal commission = orderValue.multiply(BigDecimal.valueOf(0.05 + (0.10 * random.nextDouble())));
            
            String status = random.nextDouble() > 0.2 ? "PENDING" : "COMPLETED";

            reconciliationService.reconcileOrder(orderSn, subId, orderValue, commission, status);
        }
        
        log.info(">>> [SIMULATION] Simulation finished.");
    }
}
