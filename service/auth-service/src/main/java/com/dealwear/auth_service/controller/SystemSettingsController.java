package com.dealwear.auth_service.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/v1/auth/system-settings")
public class SystemSettingsController {

    private static final Map<String, Object> maintenanceSettings = new ConcurrentHashMap<>();
    private static final Map<String, Object> generalSettings = new ConcurrentHashMap<>();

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
        return ResponseEntity.ok(maintenanceSettings);
    }

    @PostMapping("/maintenance")
    public ResponseEntity<Map<String, Object>> updateMaintenanceSettings(@RequestBody Map<String, Object> settings) {
        maintenanceSettings.putAll(settings);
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
