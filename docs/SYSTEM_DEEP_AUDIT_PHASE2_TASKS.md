# 📋 DANH SÁCH NHIỆM VỤ KHẮC PHỤC LỖI HỆ THỐNG GIAI ĐOẠN 2 & 3 (SYSTEM DEEP AUDIT TASK LIST)

Tài liệu hướng dẫn triển khai mã nguồn khắc phục 8 bài toán rủi ro tầng sâu cho DealWear Platform theo báo cáo phân tích [SYSTEM_DEEP_AUDIT_PHASE2.md](file:///d:/Workspace/dealwear-platform/docs/SYSTEM_DEEP_AUDIT_PHASE2.md).

---

## 🟢 GIAI ĐOẠN 1: CÁC MỤC ĐÃ HOÀN THÀNH VÀ BIÊN DỊCH SUCCESS 100%

- [x] **1. Cấu hình Timeout (3s/5s) cho RestTemplate**: Đã khắc phục tại [CaptchaService.java](file:///d:/Workspace/dealwear-platform/service/auth-service/src/main/java/com/dealwear/auth_service/service/CaptchaService.java#L41) & [TelegramNotificationService.java](file:///d:/Workspace/dealwear-platform/service/product-service/src/main/java/com/dealwear/product_service/service/TelegramNotificationService.java#L27).
- [x] **2. Kích hoạt Redis Lettuce Connection Pooling**: Đã thêm `commons-pool2` vào `pom.xml` của 5 microservices (`auth`, `product`, `affiliate`, `gateway`, `notification`).
- [x] **3. Nâng HikariCP Database Connection Pool**: Nâng `maximum-pool-size=20/30` & `minimum-idle=5` đồng bộ toàn hệ thống.
- [x] **4. Cách ly Thread Pool cho Email Async**: Đã tạo [AsyncConfig.java](file:///d:/Workspace/dealwear-platform/service/notification-service/src/main/java/com/dealwear/notification/config/AsyncConfig.java) định nghĩa `notificationAsyncExecutor`.
- [x] **5. Kiểm thử biên dịch toàn hệ thống**: Lệnh `mvn clean compile -DskipTests` hoàn thành **`BUILD SUCCESS 100%`** trong **30.99s**.

---

## 🔴 GIAI ĐOẠN 2: KHẮC PHỤC LỖI RÒ RỈ BỘ NHỚ & GIAO DỊCH TREO (CRITICAL MEMORY & TRANSACTION FIXES)

### - [ ] Task 1: Khắc phục rò rỉ RAM Redis do Key Rate-Limit thiếu TTL
* **Tệp mã nguồn**: [PublicNotificationController.java](file:///d:/Workspace/dealwear-platform/service/notification-service/src/main/java/com/dealwear/notification/controller/PublicNotificationController.java#L52) (`notification-service`).
* **Mô tả vấn đề**: Lệnh `redisTemplate.expire()` chỉ được gọi khi `ipRequestCount == 1`. IP spam > 5 req khiến key rate-limit đọng vĩnh viễn trong RAM Redis, gây nguy cơ `Redis Out Of Memory`.
* **Hướng dẫn sửa**: Thiết lập TTL `Duration.ofMinutes(10)` vô điều kiện ngay khi nạp key hoặc dùng lệnh atomic `opsForValue().set(key, val, Duration.ofMinutes(10))`.

### - [ ] Task 2: Khắc phục Long Transaction giữ DB Connection khi gọi HTTP Shopee API
* **Tệp mã nguồn**: [AffiliateSyncJob.java](file:///d:/Workspace/dealwear-platform/service/affiliate-service/src/main/java/com/dealwear/affiliate_service/job/AffiliateSyncJob.java#L53) (`affiliate-service`).
* **Mô tả vấn đề**: Annotation `@Transactional` nằm ở hàm cha `syncAffiliateProducts()`, giữ 1 DB Connection liên tục 10-15 phút trong lúc chờ response mạng HTTP Shopee. Cạn kiệt HikariCP làm người dùng thật bị lỗi 500/504 lúc 2:00 AM.
* **Hướng dẫn sửa**: Gỡ `@Transactional` khỏi phương thức tổng `syncAffiliateProducts()`. Chỉ áp dụng `@Transactional` tại phương thức save từng batch `saveAll(batch)`.

### - [ ] Task 3: Giới hạn Batch nạp RAM & loại bỏ Poison Pill Event trong Outbox Relay
* **Tệp mã nguồn**: [OutboxRelay.java](file:///d:/Workspace/dealwear-platform/service/product-service/src/main/java/com/dealwear/product_service/service/OutboxRelay.java#L30) (`product-service`).
* **Mô tả vấn đề**: `outboxRepository.findByProcessedFalseOrderByCreatedAtAsc()` nạp toàn bộ event vào RAM không có LIMIT (`Pageable`). Event JSON hỏng gây lặp vô hạn (Poison Pill).
* **Hướng dẫn sửa**: Đổi query sang `Pageable.ofSize(100)`. Khi catch `JsonProcessingException`, đánh dấu `outbox.setProcessed(true)` hoặc set `status = FAILED` để loại bỏ event hỏng khỏi queue.

---

## 🟠 GIAI ĐOẠN 3: TỐI ƯU TRUY VẤN DB & CHỐNG TRÙNG LẶP WEBHOOK (INDEXES & IDEMPOTENCY)

### - [ ] Task 4: Thêm Composite Index cho bảng `affiliate_click_logs`
* **Tệp tạo mới**: `service/affiliate-service/src/main/resources/db/migration/V14__add_click_logs_index.sql`
* **Mô tả vấn đề**: Bảng `affiliate_click_logs` không có index trên `clicked_at`, gây Sequential Scan khi xem thống kê click 24h qua.
* **Hướng dẫn sửa**: Tạo file SQL Migration mới với câu lệnh:
  `CREATE INDEX IF NOT EXISTS idx_affiliate_click_logs_clicked_at ON affiliate_click_logs(clicked_at DESC);`

### - [ ] Task 5: Thêm Composite Index cho bảng `products`
* **Tệp tạo mới**: `service/product-service/src/main/resources/db/migration/V26__add_category_created_index.sql`
* **Mô tả vấn đề**: Lọc sản phẩm theo danh mục và ngày tạo (`WHERE category = ? ORDER BY created_at DESC`) gây In-Memory Sort nặng cho PostgreSQL.
* **Hướng dẫn sửa**: Tạo file SQL Migration mới với câu lệnh:
  `CREATE INDEX IF NOT EXISTS idx_products_category_created ON products(category, created_at DESC);`

### - [ ] Task 6: Bổ sung Idempotency Check chống trùng lặp Webhook Shopee
* **Tệp mã nguồn**: [WebhookLogService.java](file:///d:/Workspace/dealwear-platform/service/affiliate-service/src/main/java/com/dealwear/affiliate_service/service/WebhookLogService.java#L52) (`affiliate-service`).
* **Mô tả vấn đề**: Shopee retry webhook khiến `logWebhook` lưu các dòng ghi trùng lặp, gây cộng đôi hoa hồng.
* **Hướng dẫn sửa**: Kiểm tra `repository.findByOrderSnAndEventType(orderSn, eventType)` trước khi lưu log mới.

---

## 🟡 GIAI ĐOẠN 4: CHUẨN HÓA BẢO MẬT & CLIENT CLEANUP (SECURITY & FRONTEND TUNING)

### - [ ] Task 7: Xây dựng Trình xử lý lỗi toàn cục (`@RestControllerAdvice`) đồng bộ
* **Tệp mã nguồn**: `auth-service`, `product-service`, `notification-service`.
* **Mô tả vấn đề**: Thiếu `@RestControllerAdvice` khiến exception ném ra HTML 500 kèm tên class nội bộ (Rò rỉ thông tin bảo mật).
* **Hướng dẫn sửa**: Tạo class `GlobalExceptionHandler` bắt `Exception.class` và trả về `ApiResponse.error(HttpStatus.INTERNAL_SERVER_ERROR, "Dịch vụ tạm thời gián đoạn")`.

### - [ ] Task 8: Bổ sung hàm Cleanup cho React Custom Event Listeners
* **Tệp mã nguồn**: [usePageTracker.js](file:///d:/Workspace/dealwear-platform/frontend/my-app/src/hooks/usePageTracker.js) & các custom hooks.
* **Mô tả vấn đề**: Quên `removeEventListener` gây rò rỉ 1GB-2GB RAM trình duyệt sau 30 phút.
* **Hướng dẫn sửa**: Bổ sung `return () => window.removeEventListener(...)` trong hàm `useEffect`.
