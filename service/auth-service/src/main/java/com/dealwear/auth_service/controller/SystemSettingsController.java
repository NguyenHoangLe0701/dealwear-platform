package com.dealwear.auth_service.controller;

import org.springframework.beans.factory.ObjectProvider;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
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
            redisTemplate.opsForValue().set(MAINTENANCE_REDIS_KEY, String.valueOf(active));
        }
        return ResponseEntity.ok(maintenanceSettings);
    }

    @PostMapping("/maintenance")
    public ResponseEntity<Map<String, Object>> updateMaintenanceSettings(@RequestBody Map<String, Object> settings) {
        maintenanceSettings.putAll(settings);
        boolean active = isMaintenanceActive();
        if (redisTemplate != null) {
            redisTemplate.opsForValue().set(MAINTENANCE_REDIS_KEY, String.valueOf(active));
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

    @GetMapping("/general")
    public ResponseEntity<Map<String, Object>> getGeneralSettings() {
        return ResponseEntity.ok(generalSettings);
    }

    @PostMapping("/general")
    public ResponseEntity<Map<String, Object>> updateGeneralSettings(@RequestBody Map<String, Object> settings) {
        generalSettings.putAll(settings);
        return ResponseEntity.ok(generalSettings);
    }
}
