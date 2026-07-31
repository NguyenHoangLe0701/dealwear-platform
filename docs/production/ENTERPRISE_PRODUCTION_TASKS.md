# 📋 Danh Sách Nâng Cấp Enterprise Production (Task List & Bằng Chứng)

Tài liệu này liệt kê chi tiết các lỗ hổng/thiếu sót của hệ thống hiện tại để đạt chuẩn Enterprise Production. Kèm theo đó là bằng chứng (vị trí file lỗi) và hướng giải quyết cụ thể.

---

## 🛑 Nhóm 1: Ưu Tiên Cao Nhất (Critical - Có thể làm sập hoặc treo hệ thống)

### Task 1.1: Bổ sung Graceful Shutdown (Tránh rớt Request khi Deploy)
- **Chứng minh thiếu sót:** Đã dùng công cụ tìm kiếm trên toàn bộ các file `*.properties` và `*.yml` trong dự án. **Không có bất kỳ service nào** khai báo cấu hình `server.shutdown=graceful`.
  - *Hậu quả:* Khi khởi động lại hoặc deploy version mới lên K8s, Spring Boot sẽ kill process ngay lập tức. Bất kỳ user nào đang thanh toán hoặc gọi API đúng lúc đó sẽ nhận lỗi `502 Bad Gateway`.
- **Cần sửa:** 
  - Mở các file: `gateway/src/main/resources/application.properties`, `auth-service/.../application.properties`, `product-service/.../application.properties`, v.v.
  - Thêm dòng: `server.shutdown=graceful` và `spring.lifecycle.timeout-per-shutdown-phase=30s`.

### Task 1.2: Bật Global Rate Limiter (Chống DDoS diện rộng)
- **Chứng minh thiếu sót:** Tại file `gateway/src/main/resources/application.properties` (Dòng 129-131).
  - *Bằng chứng:* Các dòng cấu hình `spring.cloud.gateway.default-filters[1].args.redis-rate-limiter...` **đang bị comment (vô hiệu hóa)** bằng dấu `#`. Hiện tại chỉ có một số route lẻ tẻ (1, 14, 22, 23) là được bảo vệ.
  - *Hậu quả:* Hacker có thể bắn hàng triệu request vào các route không được bảo vệ làm tràn RAM và sập Database.
- **Cần sửa:** Bỏ comment và điều chỉnh Rate Limit mặc định (VD: 50 request/giây/IP) cho toàn bộ Gateway.

---

## 🛡️ Nhóm 2: Bảo Mật Hệ Thống (Security Hardening)

### Task 2.2: Lộ Mật Khẩu Nhạy Cảm (Secret Management)
- **Chứng minh thiếu sót:** Tại file `docker-compose.prod.yml` (Dòng 44, 50, 89, 92...).
  - *Bằng chứng:* Mật khẩu Database, Redis, và `JWT_SECRET` đang được truyền vào thẳng qua biến môi trường thông thường `${REDIS_PASSWORD}`.
  - *Hậu quả:* Bất kỳ ai có quyền truy cập vào Server (hoặc bị lộ file `.env`) đều nắm toàn quyền.
- **Cần sửa:** Cấu hình dùng Docker Secrets hoặc K8s Secrets (`sealed-secrets`). Tạm thời nếu dùng VPS nhỏ, ít nhất nên dùng `jasypt-spring-boot` để mã hóa mật khẩu trong file properties thay vì để plaintext.

---

## 🚀 Nhóm 3: Tối Ưu Hiệu Năng & Băng Thông (Performance)

### Task 3.1: Bật tính năng nén dữ liệu (HTTP GZIP Compression)
- **Chứng minh thiếu sót:** Quét toàn bộ file `*.properties` không hề có từ khóa `compression`.
  - *Bằng chứng:* Spring Boot mặc định không nén API Response. Các JSON trả về từ danh sách sản phẩm hoặc Affiliate có thể lên tới vài trăm KB.
  - *Hậu quả:* Tốn băng thông máy chủ VPS (có tính phí), user dùng 4G tải trang chậm.
- **Cần sửa:** Thêm vào `gateway` và các service trả dữ liệu lớn:
  ```properties
  server.compression.enabled=true
  server.compression.mime-types=application/json,application/xml,text/html,text/xml,text/plain
  server.compression.min-response-size=2048
  ```

---

## 📊 Nhóm 4: Kiến Trúc Nâng Cao (Advanced Architecture)

### Task 4.1: Thiếu Dead Letter Queue (DLQ) cho Kafka
- **Chứng minh thiếu sót:** Không tìm thấy từ khóa `dlq` hoặc `dead-letter` trong mã nguồn cấu hình Kafka (`application.properties` của `notification-service`).
  - *Bằng chứng:* Nếu `notification-service` không gửi được Email (do SMTP lỗi), Kafka Consumer sẽ throw Exception, có thể dẫn đến việc retry vô tận làm kẹt partition, hoặc bỏ qua message làm mất thông báo của user.
- **Cần sửa:** Cấu hình Error Handler cho Kafka Listener để khi thử gửi 3 lần thất bại, message tự động đẩy sang một Topic dự phòng tên là `dealwear.dlq.notifications`.

---

## 📋 Tóm Tắt Kế Hoạch Triển Khai (Action Plan)

Bạn có thể đánh dấu (x) vào các ô vuông bên dưới khi hoàn thành:

- [ ] (Nhóm 1) Cập nhật `server.shutdown=graceful` cho tất cả service.
- [ ] (Nhóm 1) Bật lại Global Redis Rate Limiter trong API Gateway.
- [ ] (Nhóm 3) Bật GZIP Compression cho Gateway và Product Service.
- [ ] (Nhóm 4) Nghiên cứu cấu hình DLQ cho Kafka (Notification Service).
- [ ] (Nhóm 2) Triển khai mã hóa thông tin nhạy cảm (Jasypt / Vault).
