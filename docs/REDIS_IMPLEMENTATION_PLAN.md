# KẾ HOẠCH TRIỂN KHAI REDIS CHUẨN DOANH NGHIỆP
**Dự án:** DealWear Platform (Hệ thống Thương mại điện tử Microservices)
**Công nghệ:** Java / Spring Boot 3.x / Spring Data Redis
**Vai trò:** Solution Architect

---

## 1. Chiến lược lưu trữ (Storage Strategy)
Quy tắc cốt lõi: Chỉ lưu trữ (cache) những dữ liệu **Đọc nhiều - Ghi ít (Read-heavy, Write-light)** và dữ liệu tính toán tốn kém.

| Loại Dữ liệu | Ví dụ thực tế trong DealWear | Tần suất | Lý do đưa vào Cache |
| :--- | :--- | :--- | :--- |
| **Query DB Results** | Danh sách sản phẩm Hot, Thông tin chi tiết sản phẩm, Danh mục. | Cao | Chống sập DB (Supabase) khi lượng người dùng lớn truy cập Homepage. |
| **Session / Token** | Access Token Blacklist, Refresh Token, Thông tin user đăng nhập. | Rất Cao | Gateway và Auth Service cần check Auth liên tục cho mọi Request. Tránh query bảng Users liên tục. |
| **Config & Metadata** | Tỉ lệ hoa hồng Affiliate (Rate), Campaign Rule đang chạy. | Trung bình | Dữ liệu cấu hình ít thay đổi nhưng service Affiliate cần tính toán tiền liên tục. |
| **Rate Limiting** | Số lượng request / giây của một IP vào Gateway. | Cực Cao | Chống tấn công DDOS, spam API. |

---

## 2. Thiết kế cấu trúc Key (Key Design & Naming Convention)
Mô hình chung (Mẫu chuẩn phân cấp có dấu `:`): 
`[app_name]:[service_name]:[entity_name]:[id_hoặc_tham_số]`

*Ví dụ:*
- Cache một Product (ID=123): `dealwear:product-service:product:123`
- Cache danh sách Product trang 1: `dealwear:product-service:products:page:1`
- Blacklist Token JWT: `dealwear:auth-service:blacklist:token_hash`
- Rate Limiting (IP): `dealwear:gateway:ratelimit:192.168.1.1`

*Lợi ích:* Trên các công cụ soi Redis (như RedisInsight), nó sẽ tự gom nhóm thành các folder `dealwear` -> `product-service` -> `product` rất gọn gàng.

---

## 3. Mô hình Vận hành (Operational Model)
| Hạng mục | Đề xuất cho DealWear hiện tại | Lý do lựa chọn |
| :--- | :--- | :--- |
| **Mô hình kiến trúc** | **Standalone** (Khởi đầu) tiến tới **Sentinel** (Sau khi có doanh thu). | Dự án đang giai đoạn đầu (MVP), Standalone đáp ứng đủ hiệu suất (100k rq/s) và tiết kiệm chi phí VPS. |
| **Eviction Policy (Loại bỏ DL)** | `allkeys-lru` (Least Recently Used). | Khi RAM Redis đầy, tự động xóa các dữ liệu (sản phẩm, token) đã lâu không ai truy cập để nhường chỗ cho dữ liệu mới. Tránh lỗi Out of Memory. |

---

## 4. Kế hoạch Bảo mật & Hiệu suất (Security & Performance)

### A. Quản lý kết nối (Connection Pooling)
- Sử dụng **Lettuce** (Mặc định của Spring Boot) thay vì Jedis vì nó hỗ trợ Non-blocking (Reactive) cực tốt cho Gateway và WebFlux.
- Cấu hình Pool (Max Active: 100, Max Idle: 50, Min Idle: 10) để chống quá tải kết nối (Connection Timeouts).

### B. Cấu hình thời gian sống (TTL - Time to Live)
Tuyệt đối **KHÔNG CÓ KEY NÀO ĐƯỢC LƯU VĨNH VIỄN** (Trừ cấu hình hệ thống).
- *Product Detail:* TTL = 1 giờ (Sản phẩm ít đổi giá).
- *Homepage Hot Products:* TTL = 10 - 30 phút.
- *Token Blacklist:* TTL = Đúng bằng thời gian hết hạn còn lại của JWT (VD: 15 phút).
- *Rate Limiting:* TTL = 1 giây hoặc 1 phút.

### C. Bảo mật (Security)
- Redis phải nằm trong **Private Network** (Docker Network), không mở Port `6379` ra ngoài Public Internet.
- Bắt buộc phải có `requirepass` (Mật khẩu) cấu hình trong `docker-compose.yml`.

---

## 5. Lộ trình Thực hiện (Implementation To-Do List)

- [x] **Bước 1: Hạ tầng (Infrastructure)**
  - Thêm Redis 7.0 vào `docker-compose.yml` (Đã có sẵn).
  - ~~Cấu hình password cho Redis `REDIS_PASSWORD` (Hiện đang thiếu password trong file compose).~~
  - ✅ Đã thêm `requirepass`, `maxmemory 200mb`, `maxmemory-policy allkeys-lru` vào Docker.

- [x] **Bước 2: Cấu hình Spring Boot (Global Configuration)**
  - ✅ Tích hợp `spring-boot-starter-data-redis` vào `common-lib` (tất cả service tự động kế thừa).
  - ✅ `RedisConfig.java` trong `common-lib` với `RedisTemplate` + `RedisCacheManager`.
  - ✅ `RedisCacheManager` cấu hình TTL riêng cho từng cache name:
    - `user`: 15 phút
    - `product`: 1 giờ
    - `products`: 30 phút
    - `commission-rate`: 6 giờ
    - `ai-response`: 1 giờ
    - `hot-products`: 10 phút
  - ✅ Redis config (host, port, password, Lettuce pool) thêm vào `auth-service`, `user-service`, `affiliate-service`, `ai-service`.
  - ✅ Xóa `RedisConfig.java` trùng lặp trong `affiliate-service` (dùng chung từ common-lib).

- [x] **Bước 3: Tích hợp vào Logic (Caching Data) — Đã triển khai một phần**
  - ✅ `user-service`: `@Cacheable(value = "user", key = "#id")` trên `getUserById()`.
  - ✅ `user-service`: `@CacheEvict(value = "user")` trên `deleteUser()` và `deleteUsers()`.
  - ✅ `auth-service`: `TokenBlacklistService` dùng `RedisTemplate` trực tiếp (key: `dealwear:auth-service:blacklist:*`).
  - ⬜ `product-service`: Cần bổ sung `@Cacheable` khi có entity (hiện chưa có).

- [ ] **Bước 4: Áp dụng Rate Limiting & Auth**
  - Tại `gateway`: Cấu hình Spring Cloud Gateway RequestRateLimiter dùng Redis.
  - Tại `auth-service`: ✅ Logic chặn Token đã đăng xuất (Logout Blacklist) — đã hoàn thành.

- [ ] **Bước 5: Giám sát (Monitor & Analytics)**
  - Cài đặt *RedisInsight* (GUI) để Team dễ dàng theo dõi Key và dung lượng RAM của Redis.
  - Tích hợp Metrics của Redis đẩy về Prometheus/Grafana.

---

## 6. Trạng thái Kết nối Redis của Từng Service (Cập nhật 2026-05-06)

| Service | `spring-data-redis` | Config (host/port/pass) | Lettuce Pool | Sử dụng Cache | Trạng thái |
|---|:---:|:---:|:---:|---|:---:|
| `common-lib` | ✅ pom.xml | — | — | `RedisConfig.java`, `RedisCacheManager` | 🟢 |
| `auth-service` | ✅ kế thừa | ✅ properties | ✅ | `TokenBlacklistService` (trực tiếp) | 🟢 |
| `user-service` | ✅ kế thừa | ✅ properties | ✅ | `@Cacheable("user")` | 🟢 |
| `affiliate-service` | ✅ pom.xml | ✅ yml | ✅ | Chưa dùng @Cacheable | 🟡 |
| `ai-service` | ✅ pom.xml | ✅ yml | ✅ | Chưa implement (placeholder) | 🟡 |
| `product-service` | ✅ kế thừa | ❌ chưa thêm | ❌ | Skeleton — chưa có entity | 🔴 |
| `notification-service` | ✅ kế thừa | ❌ chưa thêm | ❌ | Chưa dùng | 🔴 |
| `gateway` | ❌ | ❌ | ❌ | Cần cho Rate Limiting | 🔴 |
