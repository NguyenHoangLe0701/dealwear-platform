# 📋 Lộ Trình Hoàn Thiện Service - [Hoàng Lê]

Checklist này dành riêng cho Hoàng Lê để xử lý và nâng cấp các Microservices trong thư mục `service/` lên chuẩn Production.

---

## 🔥 1. Nhóm Ưu Tiên: Bảo Mật & Sửa Lỗi Gấp (Security & Hotfixes)

*Các mục này cần xử lý ngay để hệ thống an toàn.*

- [x] **Fix Webhook Security:** Thêm logic xác thực chữ ký (Signature) cho API nhận đơn từ Shopee tại `WebhookLogController`.
- [x] **Externalize Secrets:** Chuyển các Key bảo mật (HMAC secret, mật khẩu DB) ra khỏi code, dùng `application.yml` + biến môi trường.
- [x] **Fix Grafana Monitoring:** Sửa URL Prometheus thành `http://prometheus:9090` để xem được biểu đồ giám sát.
- [x] **Service-level Auth:** Cấu hình Spring Security cho các service con để dùng được `@PreAuthorize`.

---

## 🛠️ 2. Nhóm Phát Triển: Backend & Logic Nghiệp Vụ

*Tối ưu hóa code và đảm bảo dữ liệu chuẩn xác.*

- [x] **Chuẩn hóa Error Handling:** Tạo `@RestControllerAdvice` tập trung để xử lý lỗi chuyên nghiệp cho mọi service.
- [x] **Data Validation:** Sử dụng `@Valid` và `jakarta.validation` để kiểm tra dữ liệu đầu vào (Giá tiền, Link, Email...).
- [x] **Audit Logging:** Triển khai ghi log "Ai đã làm gì" cho các thao tác Admin nhạy cảm.
- [x] **Caching:** Tối ưu hóa Redis Cache cho danh sách sản phẩm Affiliate (giảm tải cho Postgres).

---

## 🚀 3. Nhóm Vận Hành: Độ Tin Cậy (Reliability & Observability)

*Giúp hệ thống không bị "sập dây chuyền" và dễ dàng tìm lỗi.*

- [x] **Resilience (Khả năng chịu lỗi):** Thêm **Circuit Breaker** (Resilience4j) cho các API gọi liên dịch vụ.
- [x] **Distributed Tracing:** Đảm bảo tất cả các service đều gửi log về **Zipkin** kèm theo `TraceID`.
- [ ] **Alerting:** Cấu hình để nhận thông báo về Telegram khi có bất kỳ service nào bị lỗi 5xx.
- [ ] **Performance Testing:** Chạy thử tải (Load test) cho API lấy Link Affiliate để đảm bảo chịu được lượng click lớn.

---

## 📅 Kế hoạch của Hoàng Lê

- [x] Giai đoạn 1: Xong toàn bộ mục **🔥 1. Nhóm Ưu Tiên**.
- [x] Giai đoạn 2: Hoàn thiện mục **🛠️ 2. Nhóm Phát Triển**.
- [ ] Giai đoạn 3: Tối ưu mục **🚀 3. Nhóm Vận Hành**.

---

*Ghi chú: Nếu cần code mẫu cho bất kỳ mục nào phía trên, hãy gọi Antigravity!*
