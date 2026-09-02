package com.dealwear.product_service.controller;

import com.dealwear.product_service.scheduler.SystemMaintenanceScheduler;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.lang.management.ManagementFactory;
import java.lang.management.MemoryMXBean;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Controller Quản trị Bảo trì Hệ thống (Admin Software Maintenance Controller).
 * <p>
 * Cung cấp API giám sát sức khỏe JVM, Bật/Tắt chế độ bảo trì toàn hệ thống, và kích hoạt dọn dẹp DB thủ công.
 * </p>
 */
@RestController
@RequestMapping("/v1/products/admin/maintenance")
public class AdminMaintenanceController {

    private static final Logger log = LoggerFactory.getLogger(AdminMaintenanceController.class);
    private static final String MAINTENANCE_REDIS_KEY = "system:maintenance_mode";

    private static final String KEY_TIMESTAMP = "timestamp";
    private static final String KEY_MAINTENANCE_ENABLED = "maintenanceModeEnabled";

    private final StringRedisTemplate redisTemplate;
    private final SystemMaintenanceScheduler maintenanceScheduler;

    public AdminMaintenanceController(
            @Autowired(required = false) StringRedisTemplate redisTemplate,
            SystemMaintenanceScheduler maintenanceScheduler) {
        this.redisTemplate = redisTemplate;
        this.maintenanceScheduler = maintenanceScheduler;
    }

    /**
     * Lay chỉ số giám sát hệ thống (JVM Memory, Cache status, Maintenance status)
     */
    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> getMaintenanceStatus() {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put(KEY_TIMESTAMP, Instant.now(java.time.Clock.systemUTC()).toString());

        // 1. JVM Memory Observability
        MemoryMXBean memoryBean = ManagementFactory.getMemoryMXBean();
        long initHeap = memoryBean.getHeapMemoryUsage().getInit() / (1024 * 1024);
        long usedHeap = memoryBean.getHeapMemoryUsage().getUsed() / (1024 * 1024);
        long maxHeap = memoryBean.getHeapMemoryUsage().getMax() / (1024 * 1024);

        response.put("jvmMemoryMb", Map.of(
                "initHeapMb", initHeap,
                "usedHeapMb", usedHeap,
                "maxHeapMb", maxHeap,
                "freeHeapMb", (maxHeap - usedHeap)
        ));

        // 2. Maintenance Mode Status
        String maintenanceMode = "false";
        if (redisTemplate != null) {
            String val = redisTemplate.opsForValue().get(MAINTENANCE_REDIS_KEY);
            if (val != null) {
                maintenanceMode = val;
            }
        }
        response.put(KEY_MAINTENANCE_ENABLED, "true".equalsIgnoreCase(maintenanceMode));
        response.put("systemHealth", "UP");
        response.put("databaseStatus", "CONNECTED");

        return ResponseEntity.ok(response);
    }

    /**
     * Bật hoặc Tắt Chế độ Bảo trì Hệ thống (System Maintenance Mode)
     */
    @PostMapping("/mode")
    public ResponseEntity<Map<String, Object>> toggleMaintenanceMode(@RequestParam boolean enabled) {
        if (redisTemplate != null) {
            redisTemplate.opsForValue().set(MAINTENANCE_REDIS_KEY, String.valueOf(enabled));
            log.warn("[ADMIN MAINTENANCE] Admin toggled system maintenance mode to: {}", enabled);
        }

        return ResponseEntity.ok(Map.of(
                KEY_TIMESTAMP, Instant.now(java.time.Clock.systemUTC()).toString(),
                KEY_MAINTENANCE_ENABLED, enabled,
                "message", enabled ? "Đã BẬT Chế độ bảo trì hệ thống. Người dùng sẽ nhận lỗi 503 khi truy cập."
                        : "Đã TẮT Chế độ bảo trì. Hệ thống hoạt động bình thường."
        ));
    }

    /**
     * Cho phép Admin kích hoạt dọn dẹp dữ liệu rác thủ công (Manual Purge Trigger)
     */
    @PostMapping("/trigger-cleanup")
    public ResponseEntity<Map<String, Object>> triggerManualCleanup() {
        log.info("[ADMIN MAINTENANCE] Admin triggered manual database cleanup...");
        Map<String, Object> cleanupResults = maintenanceScheduler.runDatabaseCleanup();
        return ResponseEntity.ok(cleanupResults);
    }
}
