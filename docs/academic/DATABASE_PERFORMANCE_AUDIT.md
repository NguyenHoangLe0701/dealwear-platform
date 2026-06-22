# 🗄️ BÁO CÁO KIỂM TOÁN & TỐI ƯU DATABASE: DEALWEAR PLATFORM

## Giải quyết Nút thắt cổ chai (Bottlenecks) & Chiến lược chịu tải Triệu người dùng

Tài liệu này tập trung sâu vào tầng dữ liệu — nơi thường là điểm yếu nhất của mọi hệ thống Microservices khi scale lên quy mô lớn.

---

## 1. PHÂN TÍCH NÚT THẮT CỔ CHAI (BOTTLENECKS)

Trong hệ thống Affiliate, Database thường gặp các vấn đề sau:

### 🔴 Vấn đề 1: Cạn kiệt Connection (Connection Exhaustion)

- **Mô tả:** Supabase Free Tier giới hạn số lượng kết nối đồng thời. Với 10+ service, nếu mỗi service lấy 10 connections, hệ thống sẽ sập ngay lập tức.
- **Rủi ro:** Lỗi "Too many connections" khiến toàn bộ hệ thống ngừng hoạt động.
- **Giải pháp:** Cấu hình **HikariCP** chặt chẽ (max-pool-size=5) và sử dụng **PgBouncer** (có sẵn trên Supabase) để quản lý kết nối hiệu quả hơn.

### 🔴 Vấn đề 2: Truy vấn "N+1" xuyên biên giới (Distributed N+1)

- **Mô tả:** Lấy danh sách Sản phẩm (Product Service), sau đó với mỗi sản phẩm lại gọi sang User Service để lấy thông tin người đăng.
- **Rủi ro:** Nếu có 50 sản phẩm, hệ thống gọi 51 lần qua mạng -> Cực chậm.
- **Giải pháp:** Sử dụng **Data Denormalization** (Lưu tạm thông tin cần thiết vào bảng product) hoặc **API Aggregation** ở Gateway.

### 🔴 Vấn đề 3: Khóa bảng khi Migration (Table Locking)

- **Mô tả:** Khi bảng `shop_products` có hàng triệu dòng, việc chạy `ALTER TABLE` để thêm cột mới sẽ làm khóa toàn bộ bảng.
- **Rủi ro:** Web bị "đứng hình" trong vài phút đến vài giờ khi deploy version mới.
- **Giải pháp:** Sử dụng chiến lược **Flyway Migration** thông minh và thực hiện thay đổi schema vào giờ thấp điểm.

---

## 📋 TASK 1: CONNECTION POOL & INFRASTRUCTURE

| # | Task | File/Service | Chi tiết | Trạng thái |
| :--- | :--- | :--- | :--- | :--- |
| 1.1 | HikariCP max-pool-size=5 | auth-service | `application.properties` dòng 37 | ✅ Hoàn thành |
| 1.2 | HikariCP max-pool-size=5 | user-service | `application.properties` dòng 30 | ✅ Hoàn thành |
| 1.3 | HikariCP max-pool-size=5 | product-service | `application.properties` dòng 25 | ✅ Hoàn thành |
| 1.4 | HikariCP max-pool-size=5 | notification-service | `application.yml` dòng 12 | ✅ Hoàn thành |
| 1.5 | HikariCP max-pool-size=5 | affiliate-service | `application.yml` dòng 14 | ✅ Hoàn thành |
| 1.6 | Tắt show-sql=false | Toàn bộ service | Giảm I/O log production | ✅ Hoàn thành |
| 1.7 | Connection timeout/idle | Toàn bộ service | idle-timeout=300s, max-lifetime=1800s, leak-detection=60s | ✅ Hoàn thành |

---

## 2. CHIẾN LƯỢC INDEXING TOÀN DIỆN (B+TREE & GIN)

Để tìm kiếm giữa hàng triệu sản phẩm Affiliate trong < 50ms:

| Loại Index | Cột áp dụng | Mục tiêu |
| :--- | :--- | :--- |
| **B+Tree (Đơn)** | `id`, `user_id`, `created_at` | Tìm chính xác theo ID hoặc sắp xếp theo thời gian đăng bài. |
| **B+Tree (Composite)** | `(status, category_id, price)` | Lọc sản phẩm: "Lấy sản phẩm ĐÃ DUYỆT thuộc loại ÁO THUN có giá từ 100k-200k". |
| **GIN (Full-text)** | `name`, `description` | Tìm kiếm sản phẩm theo từ khóa (Ví dụ: "Váy hoa nhí"). Sử dụng `pg_trgm` để hỗ trợ tìm kiếm không dấu/sai chính tả. |
| **Partial Index** | `WHERE status = 'PENDING'` | Chỉ index các bài viết chờ duyệt. Giúp Admin duyệt bài cực nhanh mà không làm nặng index chung. |

### 📋 TASK 2: INDEXING

| # | Task | Entity/Table | Chi tiết triển khai | Trạng thái |
| :--- | :--- | :--- | :--- | :--- |
| 2.1 | Khai báo `@Index` trên JPA Entity | `User` | Index cột `email` (unique, đã có) | ✅ Hoàn thành |
| 2.2 | Khai báo `@Index` trên JPA Entity | `RefreshToken` | Index cột `token_family`, `expiryDate`, `revoked` | ✅ Hoàn thành |
| 2.3 | Khai báo `@Index` trên | `ShopProduct` | Composite index cho `(shop_id, status)` và `category` | ✅ Hoàn thành |
| 2.4 | Khai báo `@Index` trên JPA Entity | `UserSession` | Index cột `userId` và `sessionId` | ✅ Hoàn thành |

---

## 3. XỬ LÝ LOAD DỮ LIỆU LỚN (AFFILIATE CRAWLER DATA)

Vì bạn làm web Affiliate, dữ liệu từ Shopee/Lazada đổ về rất lớn:

1. **Batch Insert:** Không bao giờ dùng `save()` từng dòng trong vòng lặp. Luôn sử dụng `saveAll()` hoặc `JdbcTemplate.batchUpdate()` để đẩy hàng ngàn dòng vào DB trong 1 lần kết nối.
2. **Read/Write Splitting:**
    - **Write DB:** Chỉ dùng cho Crawler cập nhật giá và User đăng bài.
    - **Read Replicas:** Các máy chủ phụ chỉ phục vụ việc xem hàng của 1 triệu user.
3. **Database Partitioning (Phân mảnh):** Chia bảng `notifications` hoặc `tracking_logs` theo tháng. Giúp việc truy vấn dữ liệu cũ không làm chậm dữ liệu mới.

### 📋 TASK 3: BATCH PROCESSING & CACHING

| # | Task | File/Service | Chi tiết triển khai | Trạng thái |
| :--- | :--- | :--- | :--- | :--- |
| 3.1 | Chuyển `save()` sang `saveAll()` | product-service | Dùng batch cho crawler insert sản phẩm | ⚠️ Phase tiếp theo |
| 3.2 | Cấu hình `hibernate.jdbc.batch_size` | auth/user/product | `batch_size=20`, `order_inserts=true`, `order_updates=true` | ✅ Hoàn thành |
| 3.3 | Redis Cache cho danh sách sản phẩm | product-service | Dùng `@Cacheable` cho API PartnerShop | ✅ Hoàn thành |
| 3.4 | Redis Cache cho thông tin User | user-service | Dùng `@Cacheable` cho API getUserById/list | ✅ Hoàn thành |

---

## 4. RỦI RO & PHÒNG NGỪA (RISK MITIGATION)

| Rủi ro | Giải pháp phòng ngừa |
| :--- | :--- |
| **Sập Database chính** | Thiết lập **Automatic Failover** (Tự động chuyển sang DB dự phòng). |
| **Dữ liệu rác/hết hạn** | Viết **Scheduled Tasks (Spring Cron)** để tự động xóa các Refresh Token và link Affiliate đã hết hạn mỗi đêm. |
| **SQL Injection** | Tuyệt đối không cộng chuỗi SQL. 100% dùng **JPA/Hibernate** hoặc **Prepared Statements**. |

### 📋 TASK 4: DỌN DẸP & BẢO TRÌ TỰ ĐỘNG

| # | Task | File/Service | Chi tiết triển khai | Trạng thái |
| :--- | :--- | :--- | :--- | :--- |
| 4.1 | Xóa Refresh Token hết hạn | auth-service | `TokenCleanupScheduler` chạy 2h sáng | ✅ Hoàn thành |
| 4.2 | Xóa Refresh Token đã revoke | auth-service | `DatabaseCleanupJob` chạy 2h sáng | ✅ Hoàn thành |
| 4.3 | Dùng JPA/Hibernate toàn bộ | Toàn hệ thống | Không có raw SQL nào bị nối chuỗi | ✅ Hoàn thành |
| 4.4 | Khai báo `@Version` | `BaseEntity` (common-lib) | Thêm `@Version` vào `BaseEntity` (common-lib) | ✅ Hoàn thành |

---

## 5. KẾT LUẬN CHO HỆ THỐNG TRIỆU USER

Để DB không phải là nút thắt, quy tắc vàng là: **"Hãy làm mọi cách để request KHÔNG chạm vào Database"**.

- Dùng **Redis** để chặn 90% traffic ở lớp trên.
- DB chỉ xử lý 10% các thao tác thực sự quan trọng.
- Khi DB phải xử lý, nó phải được hỗ trợ bởi **Index chuẩn** và **Connection Pool tối ưu**.

---

### Ghi chú quan trọng

*Tài liệu phân tích kỹ thuật Database - DealWear Team*
*Cập nhật lần cuối: 11/05/2026*
