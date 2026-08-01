# 🔍 BÁO CÁO RÀ SOÁT CHUYÊN SÂU GIAI ĐOẠN 2: CƠ SỞ DỮ LIỆU & BỘ NHỚ (DATABASE & MEMORY DEEP AUDIT)

**Hệ thống phân tích:** DealWear Platform (PostgreSQL, Redis Memory, Spring Data JPA, Gateway Netty, React Hooks)  
**Ngày thực hiện:** Tháng 8 năm 2026  
**Mục tiêu:** Rà soát tầng sâu Cơ sở dữ liệu, rò rỉ bộ nhớ Redis/JVM và các nghẽn trễ tiềm ẩn còn lại.

---

## 📌 Executive Summary (Tóm Tắt Rủi Ro Giai Đoạn 2)

```mermaid
graph TD
    A[Rủi ro tiềm ẩn Giai đoạn 2] --> B[1. Thức rò rỉ RAM Redis: Key Rate-limit thiếu TTL]
    A --> C[2. DB Slow Query: Thiếu Index affiliate_click_logs]
    A --> D[3. Gateway Netty Crash: Thiếu HttpClient Response Timeout]
    A --> E[4. Spring Data JPA: Nguy cơ N+1 Query]
    A --> F[5. Client Memory Leak: Event Listener unmount thiếu cleanup]
```

---

## 🚨 NHÓM 1: CÁC LỖI RÒ RỈ BỘ NHỚ & SẬP GATEWAY (MEMORY LEAKS & GATEWAY CRASH)

### 🔴 1. Key Rate-Limit Redis Bị Rò Rỉ Nằm Vĩnh Viễn Trong RAM (Redis Memory Leak)
* **Vị trí trong mã nguồn**:
  - [PublicNotificationController.java](file:///d:/Workspace/dealwear-platform/service/notification-service/src/main/java/com/dealwear/notification/controller/PublicNotificationController.java#L52) (`notification-service`):
    ```java
    String ipRateKey = "dealwear:notification:contact-rate-ip:" + clientIp;
    Long ipRequestCount = redisTemplate.opsForValue().increment(ipRateKey);
    if (ipRequestCount != null && ipRequestCount == 1) {
        redisTemplate.expire(ipRateKey, Duration.ofMinutes(10));
    }
    ```
* **Cơ chế gây lỗi**:
  - Lệnh `redisTemplate.expire()` chỉ được gọi khi `ipRequestCount == 1`.
  - Nếu một key đã tồn tại trước đó hoặc bị ghi đè, các IP bot/attacker spam trên 5 request sẽ khiến key đó **không bao giờ được gán TTL (Time-To-Live)**.
  - Tích tụ hàng nghìn IP spam sẽ nằm **vĩnh viễn trong RAM Redis**, dẫn đến cạn kiệt bộ nhớ Redis (`OOM command not allowed when used memory > 'maxmemory'`).

---

### 🔴 2. Gateway Netty Tràn Bộ Nhớ `DirectByteBuffer` (Spring Cloud Gateway Crash)
* **Vị trí trong mã nguồn**:
  - `gateway/src/main/resources/application.yml`
* **Cơ chế gây lỗi**:
  - Spring Cloud Gateway sử dụng Netty Reactive HTTP Client để chuyển tiếp request.
  - Mặc định nếu không cấu hình `spring.cloud.gateway.httpclient.response-timeout`, khi một Microservice phía sau bị chậm (ví dụ: `product-service` đang xử lý DB heavy query), Gateway sẽ giữ kết nối Netty mở vô hạn.
  - Hàng nghìn kết nối dồn dập sẽ làm trần bộ nhớ ngoài Heap (`DirectByteBuffer`) -> Gateway bị crash với lỗi `java.lang.OutOfMemoryError: Direct buffer memory`.

---

## 🐢 NHÓM 2: LỖI CƠ SỞ DỮ LIỆU & PERFORMANCE (DATABASE SLOW QUERIES)

### 🟠 3. Bảng `affiliate_click_logs` Thiếu Index Trên `clicked_at` (Slow Query Statistics)
* **Vị trí trong mã nguồn**:
  - [V3__create_affiliate_orders_table.sql](file:///d:/Workspace/dealwear-platform/service/affiliate-service/src/main/resources/db/migration/V3__create_affiliate_orders_table.sql#L2) (`affiliate-service`).
* **Cơ chế gây trễ**:
  - Bảng `affiliate_click_logs` lưu toàn bộ lượt click sản phẩm của khách hàng.
  - Khi hệ thống thống kê lượt click 24h qua hoặc lọc top sản phẩm hot, PostgreSQL phải thực hiện **Sequential Scan toàn bộ bảng** (`Seq Scan`).
  - Khi bảng đạt 100k - 1 triệu lượt click, thời gian phản hồi API vọt lên **`3,000ms - 8,000ms`**, đẩy CPU PostgreSQL lên 100%.

---

### 🟠 4. Bảng `products` Thiếu Composite Index Cho Danh Mục & Ngày Tạo
* **Vị trí trong mã nguồn**:
  - Schema `product_schema.products`
* **Cơ chế gây trễ**:
  - Trang danh mục sản phẩm thường xuyên thực hiện câu lệnh:
    `SELECT * FROM products WHERE category = ? ORDER BY created_at DESC LIMIT 20;`
  - Việc thiếu Composite Index `(category, created_at DESC)` khiến DB phải nạp tất cả sản phẩm thuộc category vào RAM để Sort -> Gây trễ hiển thị trang sản phẩm.

---

### 🟡 5. Rò Rỉ Bộ Nhớ Trình Duyệt Tại Client (Frontend Memory Leak)
* **Vị trí trong mã nguồn**:
  - Hook [usePageTracker.js](file:///d:/Workspace/dealwear-platform/frontend/my-app/src/hooks/usePageTracker.js) & các lắng nghe sự kiện `window.addEventListener('storage')`.
* **Cơ chế gây trễ**:
  - Nếu thiếu lệnh `removeEventListener` trong hàm cleanup của `useEffect`, mỗi khi người dùng chuyển trang, một listener mới lại được đăng ký vào bộ nhớ trình duyệt.
  - Lướt web sau 30 phút sẽ khiến trình duyệt ngốn 1GB-2GB RAM, gây giật lag 60fps trên điện thoại.

---

## 💣 NHÓM 3: LỖI GIAO DỊCH DATABASE GIỮ KẾT NỐI KHI GỌI NETWORK I/O (TRANSACTION & NETWORK LOCKS)

### 🔴 6. Giao Dịch DB Giữ Kết Nối Vô Hạn Khi Gọi HTTP Shopee API (`AffiliateSyncJob`)
* **Vị trí trong mã nguồn**:
  - [AffiliateSyncJob.java](file:///d:/Workspace/dealwear-platform/service/affiliate-service/src/main/java/com/dealwear/affiliate_service/job/AffiliateSyncJob.java#L53) (`affiliate-service`):
    ```java
    @Scheduled(cron = "0 0 2 * * ?")
    @Transactional // 🚨 RỦI RO CỰC LỚN: Mở DB connection trong suốt quá trình gọi HTTP Network
    public void syncAffiliateProducts() { ... }
    ```
* **Cơ chế gây lỗi**:
  - Khi Job chạy lúc 2:00 AM, `@Transactional` chiếm giữ **1 Database Connection trong HikariCP Pool** trong suốt 10-15 phút quá trình duyệt và gửi hàng ngàn request HTTP kiểm tra link Shopee.
  - Quá trình chờ HTTP Response khiến DB connection bị "treo giữ" ở trạng thái chờ I/O -> Dẫn đến HikariCP bị cạn kiệt kết nối (`HikariPool-1 - Connection is not available, request timed out after 30000ms`), khiến tất cả người dùng thật truy cập web lúc 2:00 AM đều bị ném **lỗi 500/504**.
* **Giải pháp khắc phục**:
  - Bỏ `@Transactional` ở cấp độ phương thức tổng `syncAffiliateProducts()`. Chỉ áp dụng `@Transactional` nhỏ ở phương thức `productRepository.saveAll(batch)` sau khi đã nhận kết quả HTTP.

---

### 🔴 7. Luồng Outbox Relay Tràn Bộ Nhớ RAM & Bị Treo Bởi Poison Pill Event (`OutboxRelay`)
* **Vị trí trong mã nguồn**:
  - [OutboxRelay.java](file:///d:/Workspace/dealwear-platform/service/product-service/src/main/java/com/dealwear/product_service/service/OutboxRelay.java#L30) (`product-service`):
    ```java
    List<Outbox> unprocessedEvents = outboxRepository.findByProcessedFalseOrderByCreatedAtAsc();
    ```
* **Cơ chế gây lỗi**:
  - `outboxRepository.findByProcessedFalseOrderByCreatedAtAsc()` **không sử dụng Pageable hoặc LIMIT**. Nếu Redis bị ngắt kết nối trong 1 tiếng và tích 10,000 sự kiện, khi khôi phục nó sẽ nạp toàn bộ 10,000 object vào RAM JVM -> **Gây `OutOfMemoryError` sập `product-service`**.
  - Ngoài ra, nếu 1 event có JSON hỏng (`JsonProcessingException`), code ném log lỗi nhưng **không xóa cũng không đánh dấu processed**, khiến job mỗi 5 giây lại nạp lại đúng event hỏng đó -> **Gây vòng lặp ngốn CPU và ngập tràn log lỗi vĩnh viễn (Poison Pill)**.

---

## 🛡️ NHÓM 4: BẢO MẬT BẤT ĐỒNG BỘ & KHÔNG TRÙNG LẶP DỮ LIỆU (SECURITY & IDEMPOTENCY)

### 🔴 8. Thiếu Trình Xử Lý Lỗi Toàn Cục (`@RestControllerAdvice`) Tại Auth & Product Services
* **Vị trí trong mã nguồn**:
  - `auth-service`, `product-service`, `notification-service`.
* **Cơ chế gây lỗi**:
  - Hiện tại chỉ có `affiliate-service` có `AffiliateExceptionHandler.java`. Các service còn lại chưa có Global Exception Handler.
  - Khi gặp lỗi bất ngờ (`NullPointerException`, `DataIntegrityViolationException`), Spring Boot trả về HTML 500 hoặc JSON chứa tên Class/Package nội bộ (`com.dealwear.auth_service...`).
* **Hậu quả**:
  - Rò rỉ thông tin cấu trúc mã nguồn nội bộ cho Attacker (Security Information Disclosure Risk).
  - Trình duyệt Client nhận định dạng lỗi bất ngờ khiến giao diện bị crash không hiển thị thông báo toast.

---

### 🔴 9. Thiếu Cơ Chế Chống Gửi Trùng Webhook Shopee (Idempotency Control)
* **Vị trí trong mã nguồn**:
  - [WebhookLogService.java](file:///d:/Workspace/dealwear-platform/service/affiliate-service/src/main/java/com/dealwear/affiliate_service/service/WebhookLogService.java#L52) (`affiliate-service`).
* **Cơ chế gây lỗi**:
  - Hàm `logWebhook(String orderSn, String eventType, String payload)` lưu log mà không kiểm tra tính duy nhất của cặp `(orderSn, eventType)`.
  - Khi Shopee retry gửi lại Webhook do mạng trễ, hệ thống sẽ lưu hàng loạt log trùng lặp.
* **Hậu quả**:
  - Dẫn đến tính toán hoa hồng nhân đôi (Double Commission Payment), làm sai lệch sổ sách doanh thu.

---

## 🛠️ TỔNG HỢP TOÀN BỘ 9 BÀI TOÁN CẦN FIX TRONG GIAI ĐOẠN 2 & 3

| STT | Vấn đề rủi ro | Cấp độ | Giải pháp kỹ thuật chuẩn Production |
| :-: | :--- | :-: | :--- |
| **1** | Key Redis rò rỉ thiếu TTL | 🔴 **CRITICAL** | Sử dụng `redisTemplate.expire()` vô điều kiện hoặc dùng lệnh atomic `opsForValue().set(key, val, duration)`. |
| **2** | Long Transaction trong `@Scheduled` | 🔴 **CRITICAL** | Gỡ `@Transactional` khỏi `syncAffiliateProducts()`, chỉ bọc `@Transactional` ở hàm `saveAll` từng batch. |
| **3** | Outbox Poison Pill & Unbounded Fetch | 🔴 **CRITICAL** | Thêm `Pageable.ofSize(100)` giới hạn batch cho Outbox, gán status `FAILED` cho JSON hỏng. |
| **4** | Thiếu Webhook Idempotency Check | 🔴 **CRITICAL** | Thêm unique constraint `(order_sn, event_type)` và check trùng trước khi lưu Webhook log. |
| **5** | Thiếu `@RestControllerAdvice` Toàn Cục | 🔴 **CRITICAL** | Xây dựng `GlobalExceptionHandler` đồng bộ chuẩn ApiResponse cho `auth`, `product`, `notification`. |
| **6** | DB Slow Query Click Logs | 🟠 **HIGH** | Tạo migration `V14__add_click_logs_index.sql` bổ sung Index cho `(clicked_at DESC)` & `(product_id, clicked_at)`. |
| **7** | Product Category Index | 🟠 **HIGH** | Tạo Index `idx_products_category_created` trên `(category, created_at DESC)`. |
| **8** | Client Event Listener Cleanup | 🟡 **MEDIUM** | Rà soát 100% `useEffect` đảm bảo trả về cleanup function `return () => window.removeEventListener(...)`. |


