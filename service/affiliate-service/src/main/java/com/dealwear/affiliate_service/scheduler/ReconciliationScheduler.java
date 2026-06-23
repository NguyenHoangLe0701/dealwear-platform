package com.dealwear.affiliate_service.scheduler;

import com.dealwear.affiliate_service.entity.ShopeeWebhookLog;
import com.dealwear.affiliate_service.repository.ShopeeWebhookLogRepository;
import com.dealwear.affiliate_service.service.ReconciliationService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
@EnableScheduling
public class ReconciliationScheduler {

    private final ShopeeWebhookLogRepository webhookLogRepository;
    private final ReconciliationService reconciliationService;
    private final ObjectMapper objectMapper;
    private final com.dealwear.affiliate_service.service.AlertService alertService;

    /**
     * Tự động quét và đối soát các webhook PENDING hàng ngày lúc 0h sáng.
     * Cấu hình cron: "0 0 0 * * ?"
     */
    @Scheduled(cron = "0 0 0 * * ?")
    public void runDailyReconciliation() {
        log.info("⏰ Starting Daily Affiliate Reconciliation Job at 00:00...");
        
        List<ShopeeWebhookLog> pendingLogs = webhookLogRepository.findPendingAndRetryable();
        if (pendingLogs.isEmpty()) {
            log.info("✅ No pending or retryable Shopee webhook logs found for reconciliation.");
            return;
        }

        log.info("🔍 Found {} pending/retryable Shopee webhook logs to reconcile.", pendingLogs.size());

        for (ShopeeWebhookLog logEntry : pendingLogs) {
            try {
                processWebhookLog(logEntry);
                logEntry.setProcessStatus("SUCCESS");
                logEntry.setErrorMessage(null);
            } catch (Exception e) {
                log.error("❌ Error reconciling webhook log ID {}: {}", logEntry.getId(), e.getMessage());
                logEntry.setProcessStatus("FAILED");
                logEntry.setErrorMessage(e.getMessage());
                if (logEntry.getRetryCount() == null) {
                    logEntry.setRetryCount(1);
                } else {
                    logEntry.setRetryCount(logEntry.getRetryCount() + 1);
                }
                
                if (logEntry.getRetryCount() >= 3) {
                    alertService.sendAlert("Webhook Order " + logEntry.getOrderSn() + " processing FAILED after 3 retries! Potential revenue loss. Error: " + e.getMessage());
                }
            }
            webhookLogRepository.save(logEntry);
        }
        
        log.info("🏁 Finished Daily Affiliate Reconciliation Job.");
    }

    private void processWebhookLog(ShopeeWebhookLog logEntry) throws com.fasterxml.jackson.core.JsonProcessingException {
        JsonNode root = objectMapper.readTree(logEntry.getRawPayload());
        
        // Trích xuất các tham số từ payload webhook Shopee
        String orderSn = logEntry.getOrderSn();
        
        // Thường Shopee webhook gửi kèm sub_id (chứa clickId), order_value, commission, và status
        String subId = root.has("sub_id") ? root.get("sub_id").asText() : "";
        
        BigDecimal orderValue = root.has("order_value") 
                ? new BigDecimal(root.get("order_value").asText()) 
                : BigDecimal.ZERO;
                
        BigDecimal commission = root.has("commission") 
                ? new BigDecimal(root.get("commission").asText()) 
                : BigDecimal.ZERO;
                
        String status = root.has("status") ? root.get("status").asText() : "PENDING";

        // Thực hiện đối soát đơn hàng
        reconciliationService.reconcileOrder(orderSn, subId, orderValue, commission, status);
    }
}
