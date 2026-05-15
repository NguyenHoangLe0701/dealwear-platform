package com.dealwear.affiliate_service.service;

import com.dealwear.affiliate_service.entity.AffiliateClickLog;
import com.dealwear.affiliate_service.entity.AffiliateOrder;
import com.dealwear.affiliate_service.repository.AffiliateClickLogRepository;
import com.dealwear.affiliate_service.repository.AffiliateOrderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class ReconciliationService {

    private final AffiliateOrderRepository orderRepository;
    private final AffiliateClickLogRepository clickLogRepository;

    /**
     * Đối soát đơn hàng từ Shopee.
     * @param orderSn Mã đơn hàng Shopee
     * @param subId ID click của chúng ta (được Shopee trả về qua tham số sub_id)
     * @param orderValue Giá trị đơn hàng
     * @param commission Hoa hồng Shopee trả
     * @param status Trạng thái đơn hàng (PENDING, COMPLETED, CANCELLED)
     */
    @Transactional
    public void reconcileOrder(String orderSn, String subId, BigDecimal orderValue, BigDecimal commission, String status) {
        log.info(">>> [RECONCILIATION] Processing Order: {}, SubID: {}", orderSn, subId);

        Optional<AffiliateOrder> existingOrder = orderRepository.findByOrderSn(orderSn);
        
        if (existingOrder.isPresent()) {
            AffiliateOrder order = existingOrder.get();
            order.setStatus(status);
            order.setOrderValue(orderValue);
            order.setCommission(commission);
            orderRepository.save(order);
            log.info(">>> [RECONCILIATION] Updated Order: {}", orderSn);
        } else {
            AffiliateOrder.AffiliateOrderBuilder builder = AffiliateOrder.builder()
                    .orderSn(orderSn)
                    .orderValue(orderValue)
                    .commission(commission)
                    .status(status)
                    .orderTime(LocalDateTime.now());

            // Tìm kiếm clickId tương ứng
            try {
                Long clickId = Long.parseLong(subId);
                Optional<AffiliateClickLog> clickLog = clickLogRepository.findById(clickId);
                if (clickLog.isPresent()) {
                    builder.clickId(clickId);
                    builder.productId(clickLog.get().getProductId());
                    log.info(">>> [RECONCILIATION] Matched Click ID: {}", clickId);
                } else {
                    log.warn(">>> [RECONCILIATION] Click ID {} not found in logs", clickId);
                }
            } catch (NumberFormatException e) {
                log.warn(">>> [RECONCILIATION] Invalid SubID format: {}", subId);
            }

            orderRepository.save(builder.build());
            log.info(">>> [RECONCILIATION] Created New Order: {}", orderSn);
        }
    }
}
