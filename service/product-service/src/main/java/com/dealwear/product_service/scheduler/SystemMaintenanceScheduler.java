package com.dealwear.product_service.scheduler;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * Scheduled Job thực hiện bảo trì dữ liệu định kỳ (Preventive Database Maintenance).
 * <p>
 * Chạy tự động lúc 2:00 AM hàng ngày để dọn dẹp dữ liệu rác, giải phóng dung lượng DB.
 * </p>
 */
@Component
public class SystemMaintenanceScheduler {

    private static final Logger log = LoggerFactory.getLogger(SystemMaintenanceScheduler.class);

    private final JdbcTemplate jdbcTemplate;

    public SystemMaintenanceScheduler(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    /**
     * Tự động chạy ngầm lúc 2:00 AM mỗi ngày (Cron: 0 0 2 * * ?)
     */
    @Scheduled(cron = "0 0 2 * * ?")
    public void executeDailyMaintenance() {
        log.info("[PREVENTIVE MAINTENANCE] Bắt đầu tiến trình dọn dẹp dữ liệu định kỳ 2:00 AM...");
        try {
            Map<String, Object> results = runDatabaseCleanup();
            log.info("[PREVENTIVE MAINTENANCE] Hoàn tất dọn dẹp DB! Chi tiết: {}", results);
        } catch (Exception e) {
            log.error("[PREVENTIVE MAINTENANCE] Lỗi khi dọn dẹp dữ liệu định kỳ: {}", e.getMessage(), e);
        }
    }

    /**
     * Cho phép Admin kích hoạt dọn dẹp thủ công (Manual Trigger via Admin API)
     */
    public Map<String, Object> runDatabaseCleanup() {
        LocalDateTime outboxThreshold = LocalDateTime.now(java.time.ZoneId.systemDefault()).minusDays(7);
        LocalDateTime reportsThreshold = LocalDateTime.now(java.time.ZoneId.systemDefault()).minusDays(30);

        int deletedOutbox = 0;
        int deletedReports = 0;

        try {
            // 1. Dọn dẹp bảng outbox đã xử lý xong quá 7 ngày
            deletedOutbox = jdbcTemplate.update(
                    "DELETE FROM product_schema.outbox WHERE status = 'PROCESSED' AND created_at < ?",
                    outboxThreshold
            );
        } catch (Exception e) {
            log.warn("Không thể dọn bảng outbox: {}", e.getMessage());
        }

        try {
            // 2. Dọn dẹp các báo cáo deal hỏng đã giải quyết quá 30 ngày
            deletedReports = jdbcTemplate.update(
                    "DELETE FROM product_schema.deal_reports WHERE status IN ('RESOLVED', 'DISMISSED') AND created_at < ?",
                    reportsThreshold
            );
        } catch (Exception e) {
            log.warn("Không thể dọn bảng deal_reports: {}", e.getMessage());
        }

        return Map.of(
                "executedAt", LocalDateTime.now(java.time.ZoneId.systemDefault()).toString(),
                "deletedOutboxRecords", deletedOutbox,
                "deletedResolvedReports", deletedReports,
                "status", "SUCCESS"
        );
    }
}
