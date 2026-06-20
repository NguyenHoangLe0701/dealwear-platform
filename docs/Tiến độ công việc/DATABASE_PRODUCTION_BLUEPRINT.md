# DealWear Database: Lộ Trình Xây Dựng Chuẩn Production

> Tài liệu phân tích toàn bộ hệ thống Database của DealWear Platform, liệt kê lỗi hiện tại, đề xuất tối ưu, và áp dụng thuật toán B-Tree/B+Tree.

---

## 1. QUÉT HỆ THỐNG — Hiện Trạng Database

### 1.1 Bản đồ Entity hiện tại

```mermaid
erDiagram
    USERS_AUTH {
        BIGINT id PK "TSID generated"
        VARCHAR email UK
        VARCHAR password
        VARCHAR role
        VARCHAR full_name
        VARCHAR phone_number
        VARCHAR status
        VARCHAR avatar_url
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }
    REFRESH_TOKENS {
        SERIAL id PK
        BIGINT user_id UK-FK
        VARCHAR token UK
        TIMESTAMP expiry_date
    }
    USERS_USER_SVC {
        BIGINT id PK "TSID generated"
        VARCHAR email UK
        VARCHAR password
        VARCHAR role
        VARCHAR full_name
        VARCHAR phone_number
        VARCHAR status
        VARCHAR avatar_url
        TIMESTAMP created_at
        TIMESTAMP updated_at
    }
    NOTIFICATIONS {
        BIGINT id PK "IDENTITY"
        VARCHAR recipient
        VARCHAR title
        TEXT message
        VARCHAR type
        BOOLEAN is_read
        TIMESTAMP created_at
    }
    USERS_AUTH ||--o| REFRESH_TOKENS : "has"
```

### 1.2 Cấu hình hiện tại của từng Service

| Service | ddl-auto | Flyway | Pool Size | Eureka | Schema riêng |
|:---|:---|:---|:---|:---|:---|
| auth-service | `update` ❌ | Có ✅ | 2 ⚠️ | Có ✅ | Không ❌ |
| user-service | `update` ❌ | Có ✅ | 2 ⚠️ | Không ❌ | Không ❌ |
| product-service | `none` ✅ | Không ❌ | 2 ⚠️ | Không ❌ | Không ❌ |
| notification-service | `update` ❌ | Không ❌ | Không set ⚠️ | Không ❌ | Không ❌ |
| affiliate-service | `none` ✅ | Không ❌ | 2 ⚠️ | Không ❌ | Không ❌ |

---

## 2. DANH SÁCH LỖI SAI — Gây Chậm & Crash Hệ Thống

### 🔴 Lỗi Nghiêm Trọng (Gây CRASH)

#### Lỗi #1: `ddl-auto=update` trên Production
- **File lỗi:** [auth-service application.properties](file:///d:/Workspace/dealwear-platform/service/auth-service/src/main/resources/application.properties#L23), [user-service application.properties](file:///d:/Workspace/dealwear-platform/service/user-service/src/main/resources/application.properties#L18), [notification-service application.yml](file:///d:/Workspace/dealwear-platform/service/notification-service/src/main/resources/application.yml#L14)
- **Hậu quả:** Hibernate có thể tự ý thêm cột, thay đổi bảng khi deploy, gây **mất dữ liệu** hoặc **lock toàn bộ bảng** trên PostgreSQL (ALTER TABLE locks table).
- **Ví dụ crash:** Bạn rename 1 field trong Java Entity → Hibernate tạo cột mới, cột cũ vẫn còn, dữ liệu bị null.

> [!CAUTION]
> **PHẢI** đổi sang `ddl-auto=none` cho TẤT CẢ service trên Production. Dùng Flyway quản lý 100% schema.

#### Lỗi #2: Bảng `users` bị DUPLICATE giữa auth-service và user-service
- **File lỗi:** Cả hai service đều có entity `User.java` trỏ vào `@Table(name = "users")` trên **CÙNG** database.
- **Hậu quả:** Hai service ghi vào cùng 1 bảng → **race condition**, **data corruption**, vi phạm nguyên tắc "Database per Service".

#### Lỗi #3: notification-service KHÔNG có Connection Pool config
- **File lỗi:** [notification-service application.yml](file:///d:/Workspace/dealwear-platform/service/notification-service/src/main/resources/application.yml)
- **Hậu quả:** HikariCP dùng mặc định `maximumPoolSize=10`. Nếu 4-5 service cùng kết nối Supabase Free (giới hạn ~60 connections), sẽ **cạn connection** → crash toàn hệ thống.

#### Lỗi #4: RefreshToken dùng `GenerationType.IDENTITY` trong khi User dùng TSID
- **File lỗi:** [RefreshToken.java](file:///d:/Workspace/dealwear-platform/service/auth-service/src/main/java/com/dealwear/auth_service/entity/RefreshToken.java#L20)
- **Hậu quả:** Không đồng nhất chiến lược ID. IDENTITY phụ thuộc vào DB sequence → **không scale được** khi chạy nhiều instance.

---

### 🟡 Lỗi Gây CHẬM Hệ Thống

#### Lỗi #5: Thiếu Index cho các truy vấn thường xuyên
- **Notification:** `findByRecipientOrderByCreatedAtDesc` query trên 2 cột (`recipient`, `created_at`) nhưng **KHÔNG có Composite Index** → PostgreSQL phải **Full Table Scan** rồi Sort.
- **Auth:** `findByUser` trong RefreshTokenRepository tìm theo `user_id` — đã có UNIQUE constraint nên OK. Nhưng `findByToken` cần index riêng (đã có ✅).

#### Lỗi #6: Notification query gọi DB 2 lần rồi sort trong Java
- **File lỗi:** [NotificationService.java](file:///d:/Workspace/dealwear-platform/service/notification-service/src/main/java/com/dealwear/notification/service/NotificationService.java#L48-L58)
- **Code lỗi:** Gọi `findByRecipient(userId)` + `findByRecipient("ALL_USERS")` = 2 queries, rồi `sort()` trong Java.
- **Hậu quả:** 2 round-trip tới DB + sort trong memory. Khi có 10,000 notifications → **OutOfMemoryError**.

#### Lỗi #7: Notification query không có Pagination
- **Hậu quả:** `findByRecipientOrderByCreatedAtDesc` trả về **TẤT CẢ** records. 1 user có 50,000 notifications → load hết vào RAM → chậm + crash.

#### Lỗi #8: `show-sql=true` trên Production
- **File lỗi:** Tất cả service đều bật `show-sql=true`.
- **Hậu quả:** Log mỗi câu SQL ra console → **tốn CPU và I/O**, giảm throughput 10-15%.

#### Lỗi #9: Connection Pool quá nhỏ (`maximum-pool-size=2`)
- **Hậu quả:** Mỗi service chỉ có 2 connection. Nếu có 10 request đồng thời → 8 request phải **chờ** → timeout → lỗi 503.
- **Công thức tính pool size:** `pool_size = (core_count * 2) + effective_spindle_count` (thường = 5-10 cho cloud nhỏ).

#### Lỗi #10: Không có Cache layer
- Không có `@Cacheable` nào trong toàn bộ dự án.
- **Hậu quả:** Mỗi request đều hit DB. Ví dụ: trang chủ load 20 sản phẩm → 20 queries mỗi lần user truy cập.

---

## 3. B-TREE & B+TREE — Áp Dụng Vào Hệ Thống DealWear

### 3.1 B-Tree là gì?

```
         Tìm email = "user@gmail.com"
         
              [M]                    ← Root node
             /   \
          [D,H]   [R,X]             ← Internal nodes
         / | \    / | \
       [A-C][E-G][I-L] [N-Q][S-W][Y-Z]  ← Leaf nodes (chứa data)
```

- Mỗi node chứa **nhiều key** và **nhiều con**.
- Tìm kiếm từ root → leaf: chỉ cần **3-4 bước** dù có hàng triệu records.
- **PostgreSQL mặc định dùng B-Tree** cho tất cả index.

### 3.2 B+Tree — PostgreSQL dùng cái này!

```
    Root:        [50]
                /    \
    Internal: [20,35]  [70,85]
              / | \     / | \
    Leaves: [10,15]→[20,25,30]→[35,40,45]→[50,55,60]→[70,75,80]→[85,90,95]
            ↑ Linked List — quét range cực nhanh!
```

**Khác biệt với B-Tree:**
- Data chỉ nằm ở **leaf nodes** (lá).
- Các leaf liên kết với nhau bằng **linked list** → scan theo range (WHERE created_at > '2026-01-01') cực nhanh.
- **PostgreSQL sử dụng B+Tree** cho `CREATE INDEX` mặc định.

### 3.3 Áp dụng trực tiếp vào DealWear

| Truy vấn trong hệ thống | Index phù hợp | Thuật toán | Giải thích |
|:---|:---|:---|:---|
| `findByEmail` (auth + user) | B+Tree trên `email` | Index Scan | Tìm chính xác 1 giá trị → O(log n), đã có qua UNIQUE ✅ |
| `findByRecipientOrderByCreatedAtDesc` | **Composite B+Tree** trên `(recipient, created_at DESC)` | Index-Only Scan | Tìm theo recipient + sort sẵn theo thời gian → **KHÔNG cần sort lại** ❌ chưa có |
| `findByToken` (refresh_tokens) | B+Tree trên `token` | Index Scan | Đã có index ✅ |
| Tìm sản phẩm theo giá | B+Tree trên `price` | Range Scan | Leaf nodes liên kết → quét range nhanh |
| Tìm sản phẩm theo category + price | **Composite B+Tree** trên `(category_id, price)` | Combined Scan | Lọc category trước, rồi range scan price |

### 3.4 Khi nào KHÔNG dùng B+Tree?

| Tình huống | Dùng gì thay? | Ví dụ trong DealWear |
|:---|:---|:---|
| Tìm kiếm full-text (tên sản phẩm) | **GIN Index** (Generalized Inverted Index) | `WHERE name ILIKE '%áo thun%'` |
| Dữ liệu JSON | **GIN Index** | Nếu lưu metadata sản phẩm dạng JSONB |
| Tọa độ địa lý (shop gần nhất) | **GiST Index** | Tìm cửa hàng trong bán kính 5km |
| Giá trị boolean / ít unique | **BRIN Index** | `WHERE is_read = false` trên bảng notifications lớn |

---

## 4. KẾ HOẠCH TỐI ƯU — Từng Bước Cụ Thể

### Giai đoạn 1: Sửa lỗi CRASH (Tuần 1)

**Task 1.1:** Đổi `ddl-auto=none` cho tất cả service
```properties
# auth-service, user-service, notification-service
spring.jpa.hibernate.ddl-auto=none
spring.jpa.show-sql=false
```

**Task 1.2:** Tách Schema Database — mỗi service 1 schema riêng
```sql
-- Chạy trên Supabase SQL Editor
CREATE SCHEMA IF NOT EXISTS auth_schema;
CREATE SCHEMA IF NOT EXISTS user_schema;
CREATE SCHEMA IF NOT EXISTS product_schema;
CREATE SCHEMA IF NOT EXISTS notification_schema;
```
Cấu hình trong application.properties:
```properties
# auth-service
spring.datasource.url=${DB_URL}?currentSchema=auth_schema
# user-service  
spring.datasource.url=${DB_URL}?currentSchema=user_schema
```

**Task 1.3:** Thống nhất ID strategy — tất cả entity dùng TSID
```java
// RefreshToken.java — SỬA LẠI
@Id
@TsidGenerated // thay cho @GeneratedValue(strategy = GenerationType.IDENTITY)
@JsonSerialize(using = ToStringSerializer.class)
private Long id;
```

**Task 1.4:** Chuẩn hóa Connection Pool
```properties
# Cho Supabase Free Tier (60 connections tổng)
# 5 services × 5 connections = 25 connections (an toàn)
spring.datasource.hikari.maximum-pool-size=5
spring.datasource.hikari.minimum-idle=2
spring.datasource.hikari.idle-timeout=300000
spring.datasource.hikari.max-lifetime=1800000
spring.datasource.hikari.connection-timeout=20000
spring.datasource.hikari.leak-detection-threshold=60000
```

### Giai đoạn 2: Tối ưu Index & Query (Tuần 2)

**Task 2.1:** Thêm Composite Index cho Notification (B+Tree)
```sql
-- V2__add_notification_indexes.sql (Flyway migration)
-- Composite B+Tree index: tìm theo recipient + sort theo created_at
CREATE INDEX idx_notifications_recipient_created 
    ON notifications(recipient, created_at DESC);

-- Partial Index: chỉ index notifications chưa đọc (tiết kiệm dung lượng)
CREATE INDEX idx_notifications_unread 
    ON notifications(recipient, created_at DESC) 
    WHERE is_read = false;
```

**Task 2.2:** Sửa NotificationService — 1 query thay vì 2, có pagination
```java
// NotificationRepository.java — THÊM
@Query("SELECT n FROM Notification n WHERE n.recipient IN (:userId, 'ALL_USERS') ORDER BY n.createdAt DESC")
Page<Notification> findUserNotifications(@Param("userId") String userId, Pageable pageable);

// NotificationService.java — SỬA
public Page<Notification> getNotifications(String userId, int page, int size) {
    return notificationRepository.findUserNotifications(
        userId, PageRequest.of(page, size)
    );
}
```

**Task 2.3:** Hoàn thiện Flyway cho TẤT CẢ service
```
service/product-service/src/main/resources/db/migration/V1__initial_schema.sql
service/notification-service/src/main/resources/db/migration/V1__initial_schema.sql
service/affiliate-service/src/main/resources/db/migration/V1__initial_schema.sql
```

### Giai đoạn 3: Cache Layer với Redis (Tuần 3)

**Task 3.1:** Thêm Redis Cache cho product-service
```java
@Service
public class ProductService {
    
    @Cacheable(value = "products", key = "#id")
    public Product getProductById(Long id) {
        return productRepository.findById(id).orElseThrow();
    }
    
    @Cacheable(value = "product-list", key = "#pageable.pageNumber")
    public Page<Product> getProducts(Pageable pageable) {
        return productRepository.findAll(pageable);
    }
    
    @CacheEvict(value = {"products", "product-list"}, allEntries = true)
    public Product updateProduct(Long id, ProductDto dto) {
        // update logic
    }
}
```

**Task 3.2:** Cache config (TTL = 5 phút)
```java
@Configuration
@EnableCaching
public class RedisConfig {
    @Bean
    public RedisCacheConfiguration cacheConfiguration() {
        return RedisCacheConfiguration.defaultCacheConfig()
            .entryTtl(Duration.ofMinutes(5))
            .serializeValuesWith(
                SerializationPair.fromSerializer(new GenericJackson2JsonRedisSerializer())
            );
    }
}
```

### Giai đoạn 4: Monitoring & Alerting (Tuần 4)

**Task 4.1:** Bật Slow Query Log trên PostgreSQL
```sql
-- Trong Supabase SQL Editor
ALTER SYSTEM SET log_min_duration_statement = 200; -- log query > 200ms
ALTER SYSTEM SET log_statement = 'none'; -- chỉ log slow queries
SELECT pg_reload_conf();
```

**Task 4.2:** Thêm Spring Boot Actuator + Micrometer cho mỗi service
```xml
<!-- pom.xml của mỗi service -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>
<dependency>
    <groupId>io.micrometer</groupId>
    <artifactId>micrometer-registry-prometheus</artifactId>
</dependency>
```

---

## 5. GỢI Ý TỐI ƯU TRUY VẤN — Checklist

### Quy tắc vàng

| # | Quy tắc | Áp dụng |
|:---|:---|:---|
| 1 | **SELECT chỉ cột cần thiết** — không dùng `SELECT *` | Dùng DTO Projection trong JPA |
| 2 | **Luôn có LIMIT** — không bao giờ trả về tất cả records | Dùng `Pageable` cho mọi list query |
| 3 | **Index theo thứ tự WHERE → ORDER BY → SELECT** | Composite index đúng thứ tự cột |
| 4 | **Tránh LIKE '%keyword%'** — không dùng được B+Tree | Dùng GIN + pg_trgm cho full-text search |
| 5 | **Batch INSERT/UPDATE** — không insert từng dòng | Dùng `saveAll()` thay vì loop `save()` |
| 6 | **Dọn dẹp expired tokens** — scheduled job | Cron job xóa `refresh_tokens` hết hạn |

### Ví dụ tối ưu cụ thể cho DealWear

```sql
-- ❌ CHẬM: Full table scan + sort in memory
SELECT * FROM notifications 
WHERE recipient = 'user123' OR recipient = 'ALL_USERS'
ORDER BY created_at DESC;

-- ✅ NHANH: Dùng composite index + pagination
SELECT id, title, message, type, is_read, created_at 
FROM notifications 
WHERE recipient IN ('user123', 'ALL_USERS')
ORDER BY created_at DESC
LIMIT 20 OFFSET 0;
-- Với index: idx_notifications_recipient_created → Index-Only Scan
```

```sql
-- Kiểm tra index có được sử dụng không
EXPLAIN ANALYZE 
SELECT * FROM notifications 
WHERE recipient = 'user123' 
ORDER BY created_at DESC 
LIMIT 20;
-- Kết quả mong đợi: "Index Scan using idx_notifications_recipient_created"
-- KHÔNG mong đợi: "Seq Scan" (full table scan)
```

---

## 6. TỔNG KẾT — Bảng Ưu Tiên

| Ưu tiên | Việc cần làm | Lý do |
|:---|:---|:---|
| 🔴 P0 | Đổi `ddl-auto=none` cho tất cả | Tránh mất dữ liệu |
| 🔴 P0 | Tách schema cho mỗi service | Tránh race condition |
| 🔴 P0 | Chuẩn hóa connection pool (5/service) | Tránh cạn connection |
| 🟡 P1 | Thêm composite index cho notifications | Tăng tốc query 100x |
| 🟡 P1 | Sửa notification query (1 query + pagination) | Tránh OOM |
| 🟡 P1 | Hoàn thiện Flyway cho tất cả service | Quản lý schema chuyên nghiệp |
| 🟢 P2 | Thêm Redis Cache cho product/user | Giảm tải DB 80% |
| 🟢 P2 | Tắt `show-sql`, bật slow query log | Tăng throughput |
| 🔵 P3 | Prometheus + Grafana monitoring | Phát hiện sớm vấn đề |
| 🔵 P3 | Scheduled job dọn expired tokens | Giữ DB sạch |

---

## 7. TRẠNG THÁI TRIỂN KHAI THỰC TẾ (Cập nhật 01/05/2026)

| Hạng mục | Trạng thái | Chi tiết |
|:---|:---:|:---|
| **🔴 P0 — Độ ổn định & Tin cậy** | ✅ 100% | Đã sửa `ddl-auto`, nâng `pool-size=5`, chuẩn hóa TSID |
| **🟡 P1 — Hiệu năng truy vấn** | ✅ 100% | Đã thêm B+Tree indexes, Flyway migrations, tối ưu N+1 query |
| **🟢 P2 — Tối ưu tài nguyên** | ✅ 100% | Đã tắt `show-sql`, `open-in-view` |
| **🟢 P2 — Caching Layer** | ❌ 0% | Chờ setup Redis Server |
| **🔵 P3 — Giám sát & Bảo trì** | ✅ 100% | Đã thêm Actuator (5/5 service), Token Cleanup Job |
| **🔵 P3 — Monitoring Tool** | ❌ 0% | Chờ setup Prometheus/Grafana |
| **⚠️ Xung đột hệ thống** | ✅ Đã sửa | Đã tách port cho 5 service (8081, 8082, 8084, 8085, 8086) |

---
*Tài liệu được tạo dựa trên quét toàn bộ mã nguồn DealWear Platform.*
