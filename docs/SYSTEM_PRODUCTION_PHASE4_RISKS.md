# 🚀 BÁO CÁO RÀ SOÁT RỦI RO KHI TRIỂN KHAI PRODUCTION (PRODUCTION DEPLOYMENT PHASE 4 RISKS)

**Hệ thống phân tích:** DealWear Platform Production Deployment (Docker Compose, Nginx SSL, PostgreSQL Max Connections, Redis PubSub vs RabbitMQ, JVM RAM Heap Limits)  
**Mục tiêu:** Nhận diện các nguyên nhân có thể gây **SẬP HỆ THỐNG THỰC TẾ (PRODUCTION DOWN/CRASH)** khi deploy lên VPS / Cloud Server.

---

## 📌 Executive Summary (Tóm Tắt Rủi Ro Sập Production Phase 4)

```mermaid
graph TD
    A[Rủi ro sập Production Phase 4] --> B[1. FATAL: sorry, too many clients already - Vượt quá PostgreSQL max_connections]
    A --> C[2. Mất thông báo hoàn toàn: Dùng Redis PubSub thay vì RabbitMQ Persistent Queue]
    A --> D[3. Sập Container lúc Deploy: Thiếu depends_on PostgreSQL/Redis Healthcheck]
    A --> E[4. Lỗi Mixed Content HTTPS/HTTP trên Frontend Browser]
```

---

## 🚨 NHÓM RỦI RO SẬP HỆ THỐNG KHI DEPLOY PRODUCTION

### 🔴 1. DB Sập Với Lỗi `FATAL: sorry, too many clients already` (PostgreSQL Max Connections Limit)
* **Vị trí**: Cấu hình HikariCP trên các microservices & `docker-compose.prod.yml`.
* **Cơ chế gây sập**:
  - `product-service` (Max 20) + `auth-service` (Max 20) + `affiliate-service` (Max 30) + `notification-service` (Max 20) = **Tổng cộng 90 HikariCP DB Connections**.
  - Giới hạn mặc định `max_connections` của PostgreSQL tiêu chuẩn trên VPS/RDS là **100 kết nối**.
  - Khi triển khai Deploy lại (hoặc khi Flyway migration chạy, Admin mở DBeaver/pgAdmin), tổng số kết nối vọt lên > 100.
  - PostgreSQL ném lỗi từ chối kết nối `FATAL: sorry, too many clients already`, khiến tất cả Microservice **đồng loạt crash ném lỗi 500**.
* **Giải pháp Production**:
  - Thêm cấu hình `command: postgres -c max_connections=200` vào container PostgreSQL hoặc nâng `max_connections = 200` trong `postgresql.conf`.

---

### 🔴 2. Mất Thông Báo Đẩy Sản Phẩm / Mã Giảm Giá Vĩnh Viễn (Redis PubSub Data Loss)
* **Vị trí**: [OutboxRelay.java](file:///d:/Workspace/dealwear-platform/service/product-service/src/main/java/com/dealwear/product_service/service/OutboxRelay.java#L42) (`product-service`).
* **Cơ chế gây sập**:
  - `OutboxRelay` gửi sự kiện qua `redisTemplate.convertAndSend("product-events", event)`.
  - Redis PubSub là cơ chế gửi tin tạm thời (Fire-and-Forget), **KHÔNG LƯU GIỮ QUEUE VÀ KHÔNG CÓ ACKNOWLEDGEMENT (ACK)**.
  - Nếu `notification-service` đang restart (hoặc bị khựng GC 2 giây) đúng lúc `OutboxRelay` gửi event, sự kiện đó sẽ **BỊ XÓA VĨNH VIỄN KHÔNG DẤU VẾT**.
* **Giải pháp Production**:
  - Chuyển từ Redis PubSub sang **RabbitMQ Persistent Queue** (dùng `RabbitTemplate.convertAndSend`) với `durable = true` và `manual ACK` để đảm bảo không mất tin nhắn dù service có bị ngắt kết nối.

---

### 🔴 3. Microservice Sập Lúc Khởi Động Do Thiếu `depends_on` PostgreSQL/Redis Healthcheck
* **Vị trí**: `docker-compose.yml` & `docker-compose.prod.yml`.
* **Cơ chế gây sập**:
  - Container `product-service` trong `docker-compose.prod.yml` không khai báo `depends_on: postgres` và `depends_on: redis`.
  - Khi chạy lệnh `docker compose up -d`, `product-service` khởi động trước khi PostgreSQL / Redis kịp chạy xong Flyway Migration.
  - Spring Boot throw `CannotGetJdbcConnectionException` và bị **CrashLoopBackOff**.
* **Giải pháp Production**:
  - Bổ sung `depends_on: redis` và `depends_on: postgres` với `condition: service_healthy` cho 100% các business microservice trong Docker Compose.

---

### 🟠 4. Frontend Bị Trình Duyệt Chặn Kết Nối Lỗi `Mixed Content` (HTTPS vs HTTP API)
* **Vị trí**: `frontend/my-app/Dockerfile` & biến môi trường `VITE_API_URL`.
* **Cơ chế gây trễ/lỗi**:
  - Khi bạn cài SSL HTTPS cho Domain (`https://dealwear.vn`), trình duyệt Chrome/Safari sẽ **chặn toàn bộ request API gọi về HTTP không bảo mật** (`http://api.dealwear.vn:8080`).
  - Trang web hiển thị giao diện trắng hoặc báo lỗi console `Blocked loading mixed active content`.
* **Giải pháp Production**:
  - Đảm bảo Nginx Reverse Proxy forward toàn bộ sub-domain API qua cổng HTTPS `443` (SSL Let's Encrypt Certbot) và `VITE_API_URL` bắt đầu bằng `https://`.

---

## 🛠️ BẢNG TỔNG HỢP NÂNG CẤP DÀNH CHO PHASE 4 (PRODUCTION HARDENING)

| STT | Rủi ro Production | Mức độ | Hướng xử lý chuẩn Production |
| :-: | :--- | :-: | :--- |
| **1** | PostgreSQL `too many clients` | 🔴 **CRITICAL** | Nâng `max_connections=200` trong `postgresql.conf` hoặc Docker command. |
| **2** | Redis PubSub Mất Event | 🔴 **CRITICAL** | Chuyển OutboxRelay sang gửi qua RabbitMQ Queue tin cậy (Persistent Queue). |
| **3** | CrashLoopBackOff lúc Deploy | 🔴 **CRITICAL** | Thêm `depends_on` với `condition: service_healthy` cho tất cả Microservices. |
| **4** | Mixed Content Block API | 🟠 **HIGH** | Cấu hình Nginx SSL Certificate Let's Encrypt 100% cho `https://dealwear.vn/api`. |
