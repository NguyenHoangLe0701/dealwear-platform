package com.dealwear.affiliate_service.service;

import com.dealwear.affiliate_service.entity.AffiliateClickLog;
import com.dealwear.affiliate_service.entity.AffiliateOrder;
import com.dealwear.affiliate_service.repository.AffiliateClickLogRepository;
import com.dealwear.affiliate_service.repository.AffiliateOrderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.Map;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.springframework.web.multipart.MultipartFile;

import com.dealwear.affiliate_service.entity.CommissionJournal;
import com.dealwear.affiliate_service.repository.CommissionJournalRepository;

@Service
@RequiredArgsConstructor
@Slf4j
public class ReconciliationService {

    private static final String STATUS_PENDING = "PENDING";
    private static final String STATUS_COMPLETED = "COMPLETED";
    private static final String STATUS_CANCELLED = "CANCELLED";

    private final AffiliateOrderRepository orderRepository;
    private final AffiliateClickLogRepository clickLogRepository;
    private final CommissionJournalRepository commissionJournalRepository;
    private final TransactionTemplate transactionTemplate;

    /**
     * Đối soát đơn hàng từ Shopee.
     * @param orderSn Mã đơn hàng Shopee
     * @param subId ID click của chúng ta (được Shopee trả về qua tham số sub_id)
     * @param orderValue Giá trị đơn hàng
     * @param commission Hoa hồng Shopee trả
     * @param status Trạng thái đơn hàng (PENDING, COMPLETED, CANCELLED)
     */
    public void reconcileOrder(String orderSn, String subId, BigDecimal orderValue, BigDecimal commission, String status) {
        log.info(">>> [RECONCILIATION] Processing Order: {}, SubID: {}", orderSn, subId);

        try {
            transactionTemplate.executeWithoutResult(txStatus -> {
                Optional<AffiliateOrder> existingOrder = orderRepository.findByOrderSnForUpdate(orderSn);
                
                if (existingOrder.isPresent()) {
                    updateExistingOrder(existingOrder.get(), orderSn, orderValue, commission, status);
                } else {
                    createNewOrder(orderSn, subId, orderValue, commission, status);
                }
            });
        } catch (org.springframework.dao.DataIntegrityViolationException ex) {
            log.warn(">>> [RECONCILIATION] Duplicate insert detected for order {}. " +
                    "Another thread inserted concurrently. Reloading and updating.", orderSn);
            
            transactionTemplate.executeWithoutResult(txStatus -> {
                Optional<AffiliateOrder> reloaded = orderRepository.findByOrderSn(orderSn);
                if (reloaded.isPresent()) {
                    updateExistingOrder(reloaded.get(), orderSn, orderValue, commission, status);
                    log.info(">>> [RECONCILIATION] Recovered from race condition and updated order {}", orderSn);
                } else {
                    log.error(">>> [RECONCILIATION] CRITICAL: Order {} disappeared after race condition!", orderSn);
                    throw ex;
                }
            });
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
        if (STATUS_CANCELLED.equals(currentStatus)) {
            log.warn(">>> [RECONCILIATION] Order {} is already CANCELLED. Rejecting transition to {}", orderSn, status);
            return;
        }
        if (STATUS_COMPLETED.equals(currentStatus) && STATUS_PENDING.equals(status)) {
            log.warn(">>> [RECONCILIATION] Order {} is already COMPLETED. Rejecting downgrade to PENDING", orderSn);
            return;
        }

        BigDecimal oldCommission = order.getCommission();
        String oldStatus = order.getStatus();

        order.setStatus(status);
        order.setOrderValue(orderValue);
        order.setCommission(commission);
        orderRepository.save(order);
        
        CommissionJournal journal = CommissionJournal.builder()
            .orderId(order.getId())
            .oldCommission(oldCommission)
            .newCommission(commission)
            .oldStatus(oldStatus)
            .newStatus(status)
            .reason("Webhook reconciliation from Shopee API")
            .changedBy("SYSTEM")
            .build();
        commissionJournalRepository.save(journal);
        
        log.info(">>> [AUDIT] Updated Order: {} | Status: {} → {} | Commission: {} → {}", 
            orderSn, oldStatus, status, oldCommission, commission);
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

    public Map<String, Integer> processReconciliationFile(MultipartFile file) throws Exception {
        int processed = 0;
        int success = 0;
        
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8));
             CSVParser csvParser = new CSVParser(reader, CSVFormat.DEFAULT.withFirstRecordAsHeader().withIgnoreHeaderCase().withTrim())) {
             
             for (CSVRecord csvRecord : csvParser) {
                 processed++;
                 try {
                     String orderSn = getColumnValue(csvRecord, "Order ID", "Mã đơn hàng", "Order Sn", "order_sn");
                     String subId = getColumnValue(csvRecord, "SubId 1", "Tracking ID", "Sub ID 1", "sub_id_1");
                     String orderValueStr = getColumnValue(csvRecord, "Order Amount", "Giá trị đơn hàng", "Order Value", "order_amount");
                     String commissionStr = getColumnValue(csvRecord, "Estimated Commission", "Commission", "Hoa hồng", "estimated_commission");
                     String status = getColumnValue(csvRecord, "Status", "Trạng thái", "status");

                     if (orderSn == null || orderSn.isBlank()) {
                         log.warn("Dòng {} thiếu mã đơn hàng, bỏ qua.", processed);
                         continue;
                     }

                     BigDecimal orderValue = parseCurrency(orderValueStr);
                     BigDecimal commission = parseCurrency(commissionStr);
                     String normalizedStatus = normalizeStatus(status);

                     reconcileOrder(orderSn, subId, orderValue, commission, normalizedStatus);
                     success++;
                 } catch (Exception e) {
                     log.error("Lỗi khi xử lý dòng {}: {}", processed, e.getMessage());
                 }
             }
        }
        
        log.info(">>> [RECONCILIATION] Processed {} rows, successfully reconciled {} orders.", processed, success);
        return Map.of("processed", processed, "success", success);
    }

    private String getColumnValue(CSVRecord record, String... possibleNames) {
        for (String name : possibleNames) {
            if (record.isMapped(name)) {
                return record.get(name);
            }
        }
        return null;
    }

    private BigDecimal parseCurrency(String value) {
        if (value == null || value.isBlank()) return BigDecimal.ZERO;
        String cleanValue = value.replaceAll("[^\\d.]", ""); // Giữ lại số và dấu chấm
        if (cleanValue.isBlank()) return BigDecimal.ZERO;
        try {
            return new BigDecimal(cleanValue);
        } catch (NumberFormatException e) {
            return BigDecimal.ZERO;
        }
    }

    private String normalizeStatus(String status) {
        if (status == null) return STATUS_PENDING;
        String s = status.toUpperCase();
        if (s.contains(STATUS_COMPLETED) || s.contains("THÀNH CÔNG") || s.contains("HOÀN THÀNH") || s.contains("ĐÃ GIAO")) return STATUS_COMPLETED;
        if (s.contains(STATUS_CANCELLED) || s.contains("ĐÃ HỦY") || s.contains("HỦY")) return STATUS_CANCELLED;
        return STATUS_PENDING;
    }
}
