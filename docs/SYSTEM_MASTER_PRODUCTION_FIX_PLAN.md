# 🗺️ TÀI LIỆU TỔNG HỢP LỘ TRÌNH SỬA LỖI TOÀN DIỆN (SYSTEM MASTER PRODUCTION FIX PLAN)

**Hệ thống:** DealWear Platform Full-Stack Microservices Architecture  
**Tài liệu:** Hướng dẫn sửa chữa từng bước (Step-by-Step Master Plan) từ Phase 2 đến Phase 6.  
**Mục tiêu:** Chỉ rõ **chính xác vị trí dòng code bị lỗi**, **bản chất vấn đề** và **cách sửa cụ thể từng bước**.

---

## 📌 BẢNG LỘ TRÌNH THỰC THI THEO THỨ TỰ ƯU TIÊN (EXECUTABLE ROADMAP)

```mermaid
graph TD
    S1[BƯỚC 1: Sửa Code Backend & Database Phase 2-3] --> S2[BƯỚC 2: Sửa Hạ Tầng Docker Phase 4]
    S2 --> S3[BƯỚC 3: An Toàn Dữ Liệu & Log Phase 5]
    S3 --> S4[BƯỚC 4: Tối Ưu AI & K8s Phase 6]
    S4 --> S5[BƯỚC 5: Re-build & Deploy Verification]
```

---

## 🔴 BƯỚC 1: KHẮC PHỤC LỖI MÃ NGUỒN BACKEND & DATABASE (TASKS 1 ➔ 8)

### 1️⃣ Task 1: Khắc phục rò rỉ RAM Redis do Key Rate-Limit thiếu TTL
* 📍 **Vị trí chính xác**: [PublicNotificationController.java](file:///d:/Workspace/dealwear-platform/service/notification-service/src/main/java/com/dealwear/notification/controller/PublicNotificationController.java#L52) (`notification-service`).
* ❌ **Đúng chỗ bị lỗi**: Lệnh `redisTemplate.expire()` nằm bên trong khối `if (ipRequestCount == 1)`. Các IP spam vượt 5 req sẽ tạo key đọng vĩnh viễn trong Redis RAM.
* 🛠️ **Cách sửa chuẩn**: Đưa lệnh set TTL `Duration.ofMinutes(10)` ra ngoài `if` hoặc đổi sang dùng `redisTemplate.opsForValue().set(ipRateKey, value, Duration.ofMinutes(10))`.

---

### 2️⃣ Task 2: Khắc phục Long Transaction giữ DB Connection khi gọi HTTP Shopee
* 📍 **Vị trí chính xác**: [AffiliateSyncJob.java](file:///d:/Workspace/dealwear-platform/service/affiliate-service/src/main/java/com/dealwear/affiliate_service/job/AffiliateSyncJob.java#L53) (`affiliate-service`).
* ❌ **Đúng chỗ bị lỗi**: Annotation `@Transactional` đặt trên hàm cha `syncAffiliateProducts()`, giữ 1 HikariCP DB Connection liên tục 10-15 phút trong lúc chờ response mạng HTTP Shopee.
* 🛠️ **Cách sửa chuẩn**: Xóa `@Transactional` ở hàm tổng `syncAffiliateProducts()`. Chỉ đặt `@Transactional` ở hàm save batch `productRepository.saveAll(batch.getContent())`.

---

### 3️⃣ Task 3: Giới hạn Batch nạp RAM & loại bỏ Poison Pill Event trong Outbox Relay
* 📍 **Vị trí chính xác**: [OutboxRelay.java](file:///d:/Workspace/dealwear-platform/service/product-service/src/main/java/com/dealwear/product_service/service/OutboxRelay.java#L30) (`product-service`).
* ❌ **Đúng chỗ bị lỗi**: `outboxRepository.findByProcessedFalseOrderByCreatedAtAsc()` nạp toàn bộ event vào RAM không có `LIMIT`. Khi gặp JSON hỏng (`JsonProcessingException`), code không set `processed=true` làm lặp vô hạn 5s/lần.
* 🛠️ **Cách sửa chuẩn**: Đổi query sang `Pageable.ofSize(100)`. Khi catch `JsonProcessingException`, set `outbox.setProcessed(true)` hoặc `status = FAILED` để loại bỏ event hỏng khỏi queue.

---

### 4️⃣ Task 4: Bổ sung Composite Index cho bảng `affiliate_click_logs`
* 📍 **Vị trí chính xác**: `service/affiliate-service/src/main/resources/db/migration/V14__add_click_logs_index.sql`
* ❌ **Đúng chỗ bị lỗi**: Bảng `affiliate_click_logs` không có Index trên cột `clicked_at`, gây Sequential Scan đơ DB khi xem thống kê click 24h.
* 🛠️ **Cách sửa chuẩn**: Tạo file SQL Migration mới với câu lệnh:
  ```sql
  CREATE INDEX IF NOT EXISTS idx_affiliate_click_logs_clicked_at ON affiliate_click_logs(clicked_at DESC);
  ```

---

### 5️⃣ Task 5: Bổ sung Composite Index cho bảng `products`
* 📍 **Vị trí chính xác**: `service/product-service/src/main/resources/db/migration/V26__add_category_created_index.sql`
* ❌ **Đúng chỗ bị lỗi**: Truy vấn `WHERE category = ? ORDER BY created_at DESC` khiến PostgreSQL phải thực hiện In-Memory Sort rất nặng.
* 🛠️ **Cách sửa chuẩn**: Tạo file SQL Migration mới với câu lệnh:
  ```sql
  CREATE INDEX IF NOT EXISTS idx_products_category_created ON products(category, created_at DESC);
  ```

---

### 6️⃣ Task 6: Bổ sung Idempotency Check chống trùng lặp Webhook Shopee
* 📍 **Vị trí chính xác**: [WebhookLogService.java](file:///d:/Workspace/dealwear-platform/service/affiliate-service/src/main/java/com/dealwear/affiliate_service/service/WebhookLogService.java#L52) (`affiliate-service`).
* ❌ **Đúng chỗ bị lỗi**: Hàm `logWebhook` lưu log mà không kiểm tra trùng lặp cặp `(orderSn, eventType)`, làm Shopee retry bị cộng đôi hoa hồng.
* 🛠️ **Cách sửa chuẩn**: Thêm câu lệnh `if (repository.existsByOrderSnAndEventType(orderSn, eventType)) return;` trước khi lưu log.

---

### 7️⃣ Task 7: Xây dựng Trình xử lý lỗi toàn cục (`@RestControllerAdvice`)
* 📍 **Vị trí chính xác**: `auth-service`, `product-service`, `notification-service`.
* ❌ **Đúng chỗ bị lỗi**: Thiếu `@RestControllerAdvice` khiến khi có exception ném ra HTML 500 kèm tên class nội bộ (`com.dealwear.auth_service...`), rò rỉ bảo mật.
* 🛠️ **Cách sửa chuẩn**: Tạo class `GlobalExceptionHandler.java` bắt `Exception.class` và trả về `ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, "Dịch vụ tạm thời gián đoạn")`.

---

### 8️⃣ Task 8: Bổ sung Cleanup Function cho React Event Listeners
* 📍 **Vị trí chính xác**: [usePageTracker.js](file:///d:/Workspace/dealwear-platform/frontend/my-app/src/hooks/usePageTracker.js) & các custom hooks.
* ❌ **Đúng chỗ bị lỗi**: Thiếu `removeEventListener` trong `useEffect` gây rò rỉ 1GB-2GB RAM trình duyệt sau 30 phút.
* 🛠️ **Cách sửa chuẩn**: Thêm `return () => window.removeEventListener(...)` vào cuối `useEffect`.

---

## 🔵 BƯỚC 2: KHẮC PHỤC HẠ TẦNG DOCKER & DATABASE CONNECTIONS (TASKS 9 ➔ 10)

### 9️⃣ Task 9: Nâng giới hạn `max_connections` của PostgreSQL trong Docker
* 📍 **Vị trí chính xác**: `docker-compose.yml` & `docker-compose.prod.yml`.
* ❌ **Đúng chỗ bị lỗi**: Tổng HikariCP pools của các service = 90. Giới hạn Postgres mặc định = 100 connections. Deploy lại hoặc chạy Flyway sẽ bị ném lỗi `FATAL: sorry, too many clients already`.
* 🛠️ **Cách sửa chuẩn**: Thêm `command: postgres -c max_connections=200` vào container `postgres` trong Docker Compose.

---

### 🔟 Task 10: Thêm `depends_on` với `condition: service_healthy` trong Docker Compose
* 📍 **Vị trí chính xác**: `docker-compose.prod.yml` (`product-service`, `auth-service`).
* ❌ **Đúng chỗ bị lỗi**: Container `product-service` thiếu `depends_on: redis` và `depends_on: postgres`, dẫn đến khởi động trước khi DB sẵn sàng và bị `CrashLoopBackOff`.
* 🛠️ **Cách sửa chuẩn**: Khai báo `depends_on: redis: { condition: service_healthy }` cho tất cả microservices.

---

## 🟣 BƯỚC 3: AN TOÀN DỮ LIỆU & LOG ROTATION (TASKS 11 ➔ 12)

### 1️⃣1️⃣ Task 11: Tạo Bash Script sao lưu PostgreSQL tự động (`pg_dump`)
* 📍 **Vị trí chính xác**: `scripts/backup-db.sh`
* ❌ **Đúng chỗ bị lỗi**: Chưa có Cron Job tự động sao lưu DB. Chết đĩa VPS = mất sạch dữ liệu vĩnh viễn.
* 🛠️ **Cách sửa chuẩn**: Viết script Bash `pg_dump` chạy tự động 03:00 AM hàng ngày, nén `.tar.gz` và đẩy về S3 / Google Drive.

---

### 1️⃣2️⃣ Task 12: Giới hạn dung lượng Log Docker (`max-size: 10m`)
* 📍 **Vị trí chính xác**: `docker-compose.prod.yml`
* ❌ **Đúng chỗ bị lỗi**: Một số container thiếu `max-size: 10m`, khiến file log phình to 30GB-50GB làm tràn 100% SSD VPS.
* 🛠️ **Cách sửa chuẩn**: Gán `logging: *default-logging` cho 100% container trong Docker Compose.

---

## 🤖 BƯỚC 4: TỐI ƯU AI GEMINI & KUBERNETES SCALING (TASKS 13 ➔ 14)

### 1️⃣3️⃣ Task 13: Gỡ bỏ blocking `.block()` trong `LlmGatewayService`
* 📍 **Vị trí chính xác**: [LlmGatewayService.java](file:///d:/Workspace/dealwear-platform/service/product-service/src/main/java/com/dealwear/product_service/ai/LlmGatewayService.java#L60) (`product-service`).
* ❌ **Đúng chỗ bị lỗi**: Lệnh `.block()` ép luồng Tomcat đứng chờ Gemini API 25s, gây ném `IllegalStateException` trên luồng Reactive.
* 🛠️ **Cách sửa chuẩn**: Chuyển sang trả về `Mono<String>` hoặc bọc trong `@Async` CompletableFuture với Fallback Regex.

---

### 1️⃣4️⃣ Task 14: Cấu hình Flyway Lock Retry cho Kubernetes Multi-Pod Scaling
* 📍 **Vị trí chính xác**: `application.properties` / `application.yml` của tất cả microservices.
* ❌ **Đúng chỗ bị lỗi**: Khi scale > 1 Pod trên K8s, nhiều Pod tranh giành Flyway lock gây `FlywayException: Unable to obtain lock`.
* 🛠️ **Cách sửa chuẩn**: Thêm `spring.flyway.lock-retry-count=10` vào file cấu hình.

---

## 🚀 KẾT LUẬN & QUY TRÌNH THỰC THI NGÀY MAI

1. Mở tệp **[SYSTEM_MASTER_PRODUCTION_FIX_PLAN.md](file:///d:/Workspace/dealwear-platform/docs/SYSTEM_MASTER_PRODUCTION_FIX_PLAN.md)**.
2. Tiến hành thực thi tuần tự từ **Task 1 ➔ Task 14**.
3. Sau khi hoàn tất mỗi Task, chạy `mvn clean compile -DskipTests` để đảm bảo hệ thống luôn biên dịch thành công!
