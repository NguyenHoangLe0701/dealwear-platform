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
            updateExistingOrder(existingOrder.get(), orderSn, orderValue, commission, status);
        } else {
            createNewOrder(orderSn, subId, orderValue, commission, status);
        }
    }

    private void updateExistingOrder(AffiliateOrder order, String orderSn, BigDecimal orderValue, BigDecimal commission, String status) {
        // 1. Cơ chế Idempotency (Lũy đẳng): Nếu cùng trạng thái và giá trị thì bỏ qua (chặn Webhook bị lặp)
        if (status.equals(order.getStatus()) && orderValue.compareTo(order.getOrderValue()) == 0) {
            log.info(">>> [RECONCILIATION] Idempotency matched. Skipping duplicated webhook for Order: {}", orderSn);
            return;
        }

        // 2. Order State Machine: Chặn các luồng trạng thái ngược
        String currentStatus = order.getStatus();
        if ("CANCELLED".equals(currentStatus)) {
            log.warn(">>> [RECONCILIATION] Order {} is already CANCELLED. Rejecting transition to {}", orderSn, status);
            return;
        }
        if ("COMPLETED".equals(currentStatus) && "PENDING".equals(status)) {
            log.warn(">>> [RECONCILIATION] Order {} is already COMPLETED. Rejecting downgrade to PENDING", orderSn);
            return;
        }

        order.setStatus(status);
        order.setOrderValue(orderValue);
        order.setCommission(commission);
        orderRepository.save(order);
        log.info(">>> [RECONCILIATION] Updated Order: {} to status: {}", orderSn, status);
    }

    private void createNewOrder(String orderSn, String subId, BigDecimal orderValue, BigDecimal commission, String status) {
        AffiliateOrder.AffiliateOrderBuilder builder = AffiliateOrder.builder()
                .orderSn(orderSn)
                .orderValue(orderValue)
                .commission(commission)
                .status(status)
                .orderTime(LocalDateTime.now(java.time.ZoneId.of("Asia/Ho_Chi_Minh")));

        // Tìm kiếm clickLog qua trackingId (được truyền về qua tham số sub_sub_id_1 của Shopee)
        if (subId != null && !subId.isBlank()) {
            Optional<AffiliateClickLog> clickLog = clickLogRepository.findByTrackingId(subId);
            if (clickLog.isPresent()) {
                builder.clickId(clickLog.get().getId());
                builder.productId(clickLog.get().getProductId());
                log.info(">>> [RECONCILIATION] Matched Tracking ID: {}", subId);
            } else {
                log.warn(">>> [RECONCILIATION] Tracking ID {} not found in logs", subId);
            }
        } else {
            log.warn(">>> [RECONCILIATION] Missing SubID in Shopee webhook payload");
        }

        orderRepository.save(builder.build());
        log.info(">>> [RECONCILIATION] Created New Order: {}", orderSn);
    }
}
