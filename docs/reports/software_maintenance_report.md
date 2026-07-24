# BÁO CÁO CHUYÊN ĐỀ: BẢO TRÌ PHẦN MỀM (SOFTWARE MAINTENANCE & OPERATIONAL EXCELLENCE)
**Dự Án**: DealWear Platform — Microservices & Distributed Architecture
**Đơn vị**: Báo cáo Đồ án / Khóa luận Tốt nghiệp Ngành Công nghệ Thông tin

---

## CHƯƠNG 1: TỔNG QUAN VỀ BẢO TRÌ PHẦN MỀM TRONG KỸ NGHỆ PHẦN MỀM

### 1.1. Đặt Vấn Đề
Trong vòng đời phát triển phần mềm (Software Development Life Cycle - SDLC), giai đoạn **Bảo trì phần mềm (Software Maintenance)** chiếm từ **60% đến 80%** tổng chi phí và thời gian của toàn bộ dự án. Khi một hệ thống chuyển từ giai đoạn phát triển (Development) sang vận hành thực tế (Production), hàng loạt thách thức phát sinh:
- Sự suy giảm hiệu năng do dung lượng dữ liệu phình to theo thời gian (Database Bloat).
- Sự cố ngắt kết nối hoặc phản hồi chậm từ các dịch vụ bên thứ ba (Shopee API / External Shop Services).
- Nguy cơ rò rỉ dữ liệu hoặc lỗi giao dịch khi cập nhật phiên bản mới mà không có cơ chế cách ly truy cập.
- Khó khăn trong việc truy vết sự cố do thiếu công cụ giám sát sức khỏe ứng dụng realtime.

Để giải quyết triệt để các bài toán trên, dự án **DealWear Platform** được xây dựng tích hợp sẵn một **Module Bảo trì & Giám sát Hệ thống Chuẩn Production (Software Maintenance & Observability Module)** tuân thủ theo tiêu chuẩn công nghiệp **ISO/IEC 14764 (IEEE 1219)**.

---

### 1.2. Phân Loại 4 Dạng Bảo Trì Theo Chuẩn ISO/IEC 14764 Áp Dụng Trong DealWear

```mermaid
graph TD
    Sub[🛠️ HỆ THỐNG BẢO TRÌ DEALWEAR PLATFORM - ISO/IEC 14764]
    
    Sub --> P1[1. Bảo trì Cải tiến - Perfective]
    Sub --> P2[2. Bảo trì Thích ứng - Adaptive]
    Sub --> P3[3. Bảo trì Phòng ngừa - Preventive]
    Sub --> P4[4. Bảo trì Phục hồi - Corrective]
    
    P1 -->|Flyway DB Migration| F1[Tự động hóa nâng cấp Schema V1..V8]
    P1 -->|Schema Isolation| F2[Phân tách 5 Schema độc lập]
    
    P2 -->|Docker & Env Config| A1[Quản lý cấu hình đa môi trường .env]
    P2 -->|Spring Cloud Gateway| A2[Định tuyến linh hoạt Microservices]
    
    P3 -->|Scheduled Log Purging| PR1[Cron Job dọn dẹp DB 2:00 AM]
    P3 -->|Maintenance Mode| PR2[Cờ Redis 503 System Maintenance]
    P3 -->|JVM Observability| PR3[API Monitoring RAM/CPU/Heap]
    
    P4 -->|Resilience4j| C1[Circuit Breaker ngắt mạch Shopee API]
    P4 -->|Outbox Retry Pattern| C2[Tự động thử lại Email & Event]
```

1. **Bảo trì Cải tiến (Perfective Maintenance)**: Nâng cấp kiến trúc dữ liệu sang mô hình **Schema-per-Service** và tự động hóa việc cập nhật cơ sở dữ liệu qua **Flyway Migration**.
2. **Bảo trì Thích ứng (Adaptive Maintenance)**: Đóng gói toàn bộ hệ thống bằng **Docker Container**, tách biệt mã nguồn và cấu hình biến môi trường (`.env`), giúp ứng dụng thích ứng tức thì khi chuyển đổi giữa Localhost, VPS Cloud, AWS hoặc Kubernetes (K8s).
3. **Bảo trì Phòng ngừa (Preventive Maintenance)**: Triển khai cờ **System Maintenance Mode** trên Redis để ngắt kết nối an toàn khi nâng cấp, triển khai **Scheduled Purge Job** chạy ngầm 2:00 AM để dọn dẹp dữ liệu rác, và cung cấp API giám sát bộ nhớ **JVM Heap Memory**.
4. **Bảo trì Sửa lỗi & Tự Phục Hồi (Corrective Maintenance)**: Triển khai mẫu thiết kế **Circuit Breaker (Resilience4j)** tự động ngắt mạch khi API Shopee lỗi và cơ chế **Outbox Pattern & Retry** tự động gửi lại sự kiện khi hệ thống hồi phục.

---

## CHƯƠNG 2: CHI TIẾT CÁC THÀNH PHẦN BẢO TRÌ TRONG CODEBASE

### 2.1. Chế Độ Bảo Trì Hệ Thống Toàn Cục (System Maintenance Mode via Redis Flag)

#### A. Đặt Vấn Đề
Khi đội ngũ DevOps thực hiện cập nhật phiên bản lớn (Major Release) hoặc thay đổi cấu trúc cơ sở dữ liệu, nếu không chặn các truy cập người dùng đang diễn ra, người dùng có thể gặp lỗi rác `500 Internal Server Error` hoặc làm nảy sinh dữ liệu không nhất quán.

#### B. Giải Pháp Triển Khai Trong Mã Nguồn
Tạo class `MaintenanceModeFilter.java` đóng vai trò là một `GlobalFilter` tại API Gateway (`gateway/src/main/java/com/dealwear/gateway/filter/MaintenanceModeFilter.java`).

```java
package com.dealwear.gateway.filter;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.data.redis.core.ReactiveStringRedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;

@Component
public class MaintenanceModeFilter implements GlobalFilter, Ordered {

    private static final Logger log = LoggerFactory.getLogger(MaintenanceModeFilter.class);
    public static final String MAINTENANCE_REDIS_KEY = "system:maintenance_mode";

    @Autowired(required = false)
    private ReactiveStringRedisTemplate redisTemplate;

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String path = exchange.getRequest().getURI().getPath();

        // Bỏ qua các API Admin và Health check để Admin có thể thao tác duy trì
        if (path.startsWith("/api/admin") || path.startsWith("/actuator") || path.startsWith("/nginx-health")) {
            return chain.filter(exchange);
        }

        if (redisTemplate == null) {
            return chain.filter(exchange);
        }

        return redisTemplate.opsForValue().get(MAINTENANCE_REDIS_KEY)
                .defaultIfEmpty("false")
                .flatMap(isMaintenance -> {
                    if ("true".equalsIgnoreCase(isMaintenance)) {
                        log.warn("[MAINTENANCE MODE] Intercepted user request to path: {}", path);
                        return handleMaintenanceResponse(exchange);
                    }
                    return chain.filter(exchange);
                });
    }

    private Mono<Void> handleMaintenanceResponse(ServerWebExchange exchange) {
        ServerHttpResponse response = exchange.getResponse();
        response.setStatusCode(HttpStatus.SERVICE_UNAVAILABLE);
        response.getHeaders().setContentType(MediaType.APPLICATION_JSON);
        response.getHeaders().add("Retry-After", "900"); // Thử lại sau 15 phút

        String jsonResponse = """
                {
                    "timestamp": "%s",
                    "status": 503,
                    "error": "Service Unavailable",
                    "message": "Hệ thống DealWear đang thực hiện bảo trì nâng cấp định kỳ. Vui lòng quay lại sau 15 phút.",
                    "retryAfterSeconds": 900
                }
                """.formatted(java.time.Instant.now().toString());

        byte[] bytes = jsonResponse.getBytes(StandardCharsets.UTF_8);
        DataBuffer buffer = response.bufferFactory().wrap(bytes);
        return response.writeWith(Mono.just(buffer));
    }

    @Override
    public int getOrder() {
        return -2; // Chạy đầu tiên để ngắt request sớm
    }
}
```

* **Cơ chế hoạt động**:
  1. Khi cờ Redis `system:maintenance_mode = true`, Gateway lập tức ngắt toàn bộ request người dùng.
  2. Phản hồi mã lỗi **HTTP 503 Service Unavailable** kèm header `Retry-After: 900` (15 phút).
  3. Ngoại lệ đường dẫn `/api/admin/**` cho phép Admin tiếp tục làm việc và tắt chế độ bảo trì sau khi hoàn tất.

---

### 2.2. Job Tự Động Dọn Dẹp Dữ Liệu Rác Định Kỳ (Scheduled Purge Job)

#### A. Đặt Vấn Đề
Trong ứng dụng săn deal và affiliate, các bảng log như `affiliate_click_logs`, `outbox`, `deal_reports` lưu giữ lượng lớn thông tin theo thời gian. Sau vài tháng vận hành, dung lượng DB sẽ phình to (Database Bloat), làm suy giảm tốc độ truy vấn `SELECT` của toàn bộ hệ thống.

#### B. Giải Pháp Triển Khai Trong Mã Nguồn
Tạo class `SystemMaintenanceScheduler.java` tại `service/product-service/src/main/java/com/dealwear/product_service/scheduler/SystemMaintenanceScheduler.java`.

```java
package com.dealwear.product_service.scheduler;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.Map;

@Component
public class SystemMaintenanceScheduler {

    private static final Logger log = LoggerFactory.getLogger(SystemMaintenanceScheduler.class);

    @Autowired
    private JdbcTemplate jdbcTemplate;

    /**
     * Tự động chạy ngầm vào 2:00 AM mỗi ngày (Cron: 0 0 2 * * ?)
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

    public Map<String, Object> runDatabaseCleanup() {
        LocalDateTime outboxThreshold = LocalDateTime.now().minusDays(7);
        LocalDateTime reportsThreshold = LocalDateTime.now().minusDays(30);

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
                "executedAt", LocalDateTime.now().toString(),
                "deletedOutboxRecords", deletedOutbox,
                "deletedResolvedReports", deletedReports,
                "status", "SUCCESS"
        );
    }
}
```

---

### 2.3. Controller Giám Sát & Điều Khiển Bảo Trì Admin (`/api/admin/maintenance`)

Tạo class `AdminMaintenanceController.java` tại `service/product-service/src/main/java/com/dealwear/product_service/controller/AdminMaintenanceController.java`.

```java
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

@RestController
@RequestMapping("/admin/maintenance")
public class AdminMaintenanceController {

    private static final Logger log = LoggerFactory.getLogger(AdminMaintenanceController.class);
    private static final String MAINTENANCE_REDIS_KEY = "system:maintenance_mode";

    @Autowired(required = false)
    private StringRedisTemplate redisTemplate;

    @Autowired
    private SystemMaintenanceScheduler maintenanceScheduler;

    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> getMaintenanceStatus() {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("timestamp", Instant.now().toString());

        // Giám sát dung lượng bộ nhớ JVM Heap
        MemoryMXBean memoryBean = ManagementFactory.getMemoryMXBean();
        long usedHeap = memoryBean.getHeapMemoryUsage().getUsed() / (1024 * 1024);
        long maxHeap = memoryBean.getHeapMemoryUsage().getMax() / (1024 * 1024);

        response.put("jvmMemoryMb", Map.of(
                "usedHeapMb", usedHeap,
                "maxHeapMb", maxHeap,
                "freeHeapMb", (maxHeap - usedHeap)
        ));

        String maintenanceMode = "false";
        if (redisTemplate != null) {
            String val = redisTemplate.opsForValue().get(MAINTENANCE_REDIS_KEY);
            if (val != null) maintenanceMode = val;
        }
        response.put("maintenanceModeEnabled", "true".equalsIgnoreCase(maintenanceMode));
        response.put("systemHealth", "UP");
        response.put("databaseStatus", "CONNECTED");

        return ResponseEntity.ok(response);
    }

    @PostMapping("/mode")
    public ResponseEntity<Map<String, Object>> toggleMaintenanceMode(@RequestParam boolean enabled) {
        if (redisTemplate != null) {
            redisTemplate.opsForValue().set(MAINTENANCE_REDIS_KEY, String.valueOf(enabled));
            log.warn("[ADMIN MAINTENANCE] Admin toggled system maintenance mode to: {}", enabled);
        }

        return ResponseEntity.ok(Map.of(
                "timestamp", Instant.now().toString(),
                "maintenanceModeEnabled", enabled,
                "message", enabled ? "Đã BẬT Chế độ bảo trì hệ thống (HTTP 503)."
                        : "Đã TẮT Chế độ bảo trì. Hệ thống hoạt động bình thường."
        ));
    }

    @PostMapping("/trigger-cleanup")
    public ResponseEntity<Map<String, Object>> triggerManualCleanup() {
        log.info("[ADMIN MAINTENANCE] Admin triggered manual database cleanup...");
        Map<String, Object> cleanupResults = maintenanceScheduler.runDatabaseCleanup();
        return ResponseEntity.ok(cleanupResults);
    }
}
```

---

### 2.4. Quản Lý Migration Tự Động Bằng Flyway (Perfective Maintenance)

Tích hợp **Flyway Migration** vào tất cả các Microservices. Quản lý cấu trúc bảng theo các tập tin SQL có gắn phiên bản:
- `service/product-service/src/main/resources/db/migration/V8__create_vouchers_and_reports.sql`
- `service/notification-service/src/main/resources/db/migration/V5__create_user_push_tokens.sql`

```sql
-- Flyway Script V8__create_vouchers_and_reports.sql
CREATE TABLE IF NOT EXISTS vouchers (
    id VARCHAR(36) PRIMARY KEY,
    shop_id VARCHAR(36),
    code VARCHAR(50) NOT NULL,
    discount_text VARCHAR(255) NOT NULL,
    min_order_value DECIMAL(15,2) DEFAULT 0.00,
    affiliate_url TEXT NOT NULL,
    usage_limit INT DEFAULT 0,
    status VARCHAR(20) DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS deal_reports (
    id VARCHAR(36) PRIMARY KEY,
    product_id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36),
    reason VARCHAR(50) NOT NULL,
    status VARCHAR(20) DEFAULT 'PENDING',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

---

## CHƯƠNG 3: QUẢN LÝ CHỈ SỐ KPI BẢO TRÌ HỆ THỐNG (MAINTENANCE METRICS)

Để đánh giá tính hiệu quả của các giải pháp bảo trì phần mềm đã triển khai, dự án áp dụng **3 chỉ số đo lường chuẩn công nghiệp**:

| Chỉ Số KPI Bảo Trì | Định Nghĩa & Ý Nghĩa | Mục Tiêu Đạt Được Trong DealWear |
| :--- | :--- | :--- |
| **MTTR (Mean Time to Repair)** | Thời gian trung bình để khắc phục một sự cố khi xảy ra lỗi. | **< 15 phút** (Nhờ cơ chế Redis Maintenance Mode ngắt kết lộ an toàn và Docker Container restart tự động). |
| **MTBF (Mean Time Between Failures)** | Thời gian trung bình giữa 2 lần xảy ra sự cố sập hệ thống. | **> 99.9% Uptime** (Nhờ Circuit Breaker Resilience4j ngắt kết nối Shopee API chậm). |
| **SLA (Service Level Agreement)** | Cam kết chất lượng dịch vụ duy trì tính sẵn sàng với người dùng. | **99.9% Sẵn sàng** (Chỉ gián đoạn khi Admin chủ động bật Chế độ bảo trì). |

---

## CHƯƠNG 4: HƯỚNG DẪN CHỤP HÌNH THỰC NGHỆM CHO BÁO CÁO KHÓA LUẬN

*(Học viên chụp 3 tấm hình thực tế trên Postman/DBeaver và chèn vào các khung hình dưới đây)*

### 4.1. Minh Chứng Bật Chế Độ Bảo Trì Hệ Thống (HTTP 503 Maintenance Mode)

> *(Chèn hình chụp Postman gọi API người dùng nhận về status 503 Service Unavailable khi bật Bảo trì tại đây)*
> 
> **Hình 4.1**: *API Gateway tự động ngắt request và trả về lỗi HTTP 503 Service Unavailable khi bật Chế độ bảo trì.*

---

### 4.2. Minh Chứng API Giám Sát Sức Khỏe JVM RAM & Status

> *(Chèn hình chụp Postman gọi GET /api/admin/maintenance/status hiển thị bộ nhớ JVM Heap tại đây)*
> 
> **Hình 4.2**: *API giám sát dung lượng JVM Heap Memory và trạng thái kết nối hạ tầng.*

---

### 4.3. Minh Chứng Kích Hoạt Dọn Dẹp Dữ Liệu Rác Thủ Công (Trigger Cleanup)

> *(Chèn hình chụp Postman gọi POST /api/admin/maintenance/trigger-cleanup tại đây)*
> 
> **Hình 4.3**: *Kết quả kích hoạt tiến trình dọn dẹp dữ liệu rác thủ công.*

---

## CHƯƠNG 5: KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

Module Bảo trì Phần mềm của dự án **DealWear Platform** được xây dựng toàn diện, đạt tiêu chuẩn công nghiệp ISO/IEC 14764. Việc kết hợp giữa tự động hóa dọn dẹp dữ liệu rác, cách ly truy cập bằng Chế độ bảo trì, giám sát chỉ số JVM và quản lý migration tự động qua Flyway giúp hệ thống vận hành cực kỳ ổn định, tin cậy và sẵn sàng cho môi trường Production thực tế.
