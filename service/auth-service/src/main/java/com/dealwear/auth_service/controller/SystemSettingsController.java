package com.dealwear.auth_service.controller;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/v1/auth/system-settings")
public class SystemSettingsController {

    private static final String MAINTENANCE_REDIS_KEY = "system:maintenance_mode";
    private static final Map<String, Object> maintenanceSettings = new ConcurrentHashMap<>();
    private static final Map<String, Object> generalSettings = new ConcurrentHashMap<>();

    private final StringRedisTemplate redisTemplate;
    private final org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;

    public SystemSettingsController(ObjectProvider<StringRedisTemplate> redisTemplateProvider,
                                    ObjectProvider<org.springframework.jdbc.core.JdbcTemplate> jdbcTemplateProvider) {
        this.redisTemplate = redisTemplateProvider.getIfAvailable();
        this.jdbcTemplate = jdbcTemplateProvider.getIfAvailable();
    }

    public static boolean isMaintenanceActive() {
        if (isImmediateMaintenance()) {
            return true;
        }
        return isScheduledMaintenanceActive();
    }

    private static boolean isImmediateMaintenance() {
        Object val = maintenanceSettings.get("isMaintenanceMode");
        if (val instanceof Boolean b) {
            return b.booleanValue();
        }
        if (val instanceof String s) {
            return Boolean.parseBoolean(s);
        }
        return false;
    }

    private static boolean isScheduledMaintenanceActive() {
        Object schedVal = maintenanceSettings.get("isScheduledEnable");
        boolean isScheduled = false;
        if (schedVal instanceof Boolean b) {
            isScheduled = b.booleanValue();
        } else if (schedVal instanceof String s) {
            isScheduled = Boolean.parseBoolean(s);
        }

        if (!isScheduled) {
            return false;
        }

        Object dateVal = maintenanceSettings.get("scheduledDate");
        if (dateVal instanceof String dateStr && !dateStr.isBlank()) {
            try {
                java.time.LocalDateTime scheduledTime = java.time.LocalDateTime.parse(dateStr);
                return !java.time.LocalDateTime.now(java.time.ZoneId.systemDefault()).isBefore(scheduledTime);
            } catch (Exception e) {
                return false;
            }
        }
        return false;
    }

    static {
        maintenanceSettings.put("isMaintenanceMode", false);
        maintenanceSettings.put("isScheduledEnable", false);
        maintenanceSettings.put("scheduledDate", "2026-06-30T00:00");
        maintenanceSettings.put("targetDate", "2026-06-30T14:08");
        maintenanceSettings.put("message", "Hệ thống đang bảo trì để nâng cấp định kỳ. Chúng tôi xin lỗi vì sự bất tiện này.");

        generalSettings.put("sitename", "DealWear");
        generalSettings.put("url", "https://dealwear.vn");
        generalSettings.put("bio", "DealWear - Nền tảng Affiliate Marketing chuyên nghiệp.");
        generalSettings.put("email", "dealwearaffiliate@gmail.com");
        generalSettings.put("phone", "0969581049");
        generalSettings.put("address", "UTH Cơ sở 3, Quận 12, TP.HCM");
        generalSettings.put("workingHours", "8:00 - 22:00");
    }

    @GetMapping("/maintenance")
    public ResponseEntity<Map<String, Object>> getMaintenanceSettings() {
        if (redisTemplate != null) {
            boolean active = isMaintenanceActive();
            redisTemplate.opsForValue().set(MAINTENANCE_REDIS_KEY, Boolean.toString(active));
        }
        return ResponseEntity.ok(maintenanceSettings);
    }

    @PostMapping("/admin/maintenance")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> updateMaintenanceSettings(@RequestBody Map<String, Object> settings) {
        maintenanceSettings.putAll(settings);
        boolean active = isMaintenanceActive();
        if (redisTemplate != null) {
            redisTemplate.opsForValue().set(MAINTENANCE_REDIS_KEY, Boolean.toString(active));
        }
        if (jdbcTemplate != null) {
            try {
                String performedBy = String.valueOf(settings.getOrDefault("enabledBy", "Quản trị viên (Admin)"));
                String statusStr = active ? "BẬT" : "TẮT";
                jdbcTemplate.update(
                    "INSERT INTO auth_schema.maintenance_audit_logs (id, action, status, performed_by, note) VALUES (?, ?, ?, ?, ?)",
                    java.util.UUID.randomUUID().toString(),
                    "TOGGLE_MAINTENANCE",
                    statusStr,
                    performedBy,
                    "Cập nhật cấu hình bảo trì hệ thống"
                );
            } catch (Exception e) {
                // Ignore if db table is not yet migrated in test env
            }
        }
        return ResponseEntity.ok(maintenanceSettings);
    }

    /**
     * Lấy lịch sử nhật ký kiểm toán bảo trì (Maintenance Audit Log History).
     * Chỉ Admin được phép xem dữ liệu này để đảm bảo an toàn thông tin.
     */
    @GetMapping("/admin/audit-logs")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Map<String, Object>>> getMaintenanceAuditLogs() {
        List<Map<String, Object>> logs = new ArrayList<>();
        if (jdbcTemplate != null) {
            try {
                logs = jdbcTemplate.queryForList(
                    "SELECT id, action, status, performed_by, performed_at, note " +
                    "FROM auth_schema.maintenance_audit_logs " +
                    "ORDER BY performed_at DESC " +
                    "LIMIT 50"
                );
            } catch (Exception e) {
                // Table may not exist in local dev environment — return empty list gracefully
            }
        }
        return ResponseEntity.ok(logs);
    }

    /**
     * Ghi nhận sự kiện Sao lưu CSDL thủ công do Admin kích hoạt (Manual Backup Trigger).
     * Chỉ Admin mới có quyền kích hoạt lệnh này.
     */
    @PostMapping("/admin/backup-trigger")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> triggerManualBackup(@RequestBody(required = false) Map<String, Object> body) {
        String performedBy = "Quản trị viên (Admin)";
        if (body != null && body.containsKey("performedBy")) {
            performedBy = String.valueOf(body.get("performedBy"));
        }
        String backupId = "BK-" + java.time.LocalDateTime.now(java.time.ZoneId.systemDefault())
                .format(java.time.format.DateTimeFormatter.ofPattern("yyyyMMdd-HHmmss"));

        if (jdbcTemplate != null) {
            try {
                jdbcTemplate.update(
                    "INSERT INTO auth_schema.maintenance_audit_logs (id, action, status, performed_by, note) VALUES (?, ?, ?, ?, ?)",
                    java.util.UUID.randomUUID().toString(),
                    "MANUAL_BACKUP",
                    "TRIGGERED",
                    performedBy,
                    "Sao lưu CSDL thủ công kích hoạt bởi Admin. Backup ID: " + backupId
                );
            } catch (Exception e) {
                // Ignore if db table is not yet migrated in test env
            }
        }

        return ResponseEntity.ok(Map.of(
            "backupId", backupId,
            "triggeredAt", java.time.Instant.now(java.time.Clock.systemUTC()).toString(),
            "triggeredBy", performedBy,
            "status", "TRIGGERED",
            "message", "Đã ghi nhận lệnh Sao lưu CSDL. Script backup-cron.sh sẽ thực thi trong chu kỳ tiếp theo (2:00 AM) hoặc liên hệ DevOps để chạy thủ công ngay lập tức.",
            "note", "Backup ID: " + backupId + " đã được lưu vào Audit Log."
        ));
    }

    @GetMapping("/general")
    public ResponseEntity<Map<String, Object>> getGeneralSettings() {
        return ResponseEntity.ok(generalSettings);
    }

    @PostMapping("/admin/general")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> updateGeneralSettings(@RequestBody Map<String, Object> settings) {
        generalSettings.putAll(settings);
        return ResponseEntity.ok(generalSettings);
    }
}
