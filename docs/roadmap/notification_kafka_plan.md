# Chiến lược Phát triển Notification Service: Từ Hiện tại đến Production

Tài liệu này phân tích trạng thái hiện tại của dịch vụ thông báo và vạch ra lộ trình chi tiết để đạt tiêu chuẩn **Production-Ready** trong kiến trúc Microservices.

---

## 📍 Giai đoạn 1: Trạng thái Hiện tại (Current State)
*Đây là những gì đã được thiết lập để hệ thống có thể chạy được (MVP).*

### 1. Hạ tầng cơ bản
- **Message Broker**: Sử dụng Apache Kafka (Single Node) tích hợp qua Docker Compose.
- **Service**: `notification-service` đã sẵn sàng nhận tin từ Kafka.

### 2. Mô hình sự kiện (Event Model)
- Đã định nghĩa `NotificationEvent` trong `common-lib`.
- Hỗ trợ các thông tin cơ bản: Người nhận, Tiêu đề, Nội dung, Loại thông báo (Email, SMS, Push).

### 3. Logic xử lý
- **Consumer**: Lắng nghe topic `notification-topic` và xử lý tuần tự.
- **Channels**: 
    - Gửi Email qua SMTP (JavaMailSender).
    - Gửi Push Notification real-time qua WebSocket (Stomp/SockJS).
- **Lưu trữ**: Lưu lịch sử vào PostgreSQL (đã đánh index cơ bản cho `recipient`).

---

## 🚀 Giai đoạn 2: Lộ trình hướng tới Production (Production Roadmap)
*Để hệ thống chịu tải lớn, tin cậy và dễ bảo trì.*

### 1. Độ tin cậy & Khả năng phục hồi (Resilience)
- [ ] **Retry Mechanism**: Triển khai `DefaultErrorHandler` với **Exponential Backoff**. Nếu gửi email lỗi, hệ thống sẽ thử lại sau (1s, 5s, 30s...) để tránh bị nhà cung cấp khóa API.
- [ ] **Dead Letter Queue (DLQ)**: Các thông báo lỗi vĩnh viễn sẽ được đẩy vào topic `notification-topic-dlq` để Admin xử lý thủ công, tránh làm treo hàng đợi chính.
- [ ] **Idempotency**: Kiểm tra `eventId` trong Database trước khi gửi để đảm bảo một khách hàng không nhận 2 email giống hệt nhau nếu Kafka gửi trùng message.

### 2. Kiến trúc & Mở rộng (Architecture & Scaling)
- [ ] **Strategy Pattern**: Tách biệt logic xử lý cho từng channel (Email, SMS, Push, In-app) vào các Class riêng biệt. Giúp dễ dàng thêm channel mới (như Zalo, Telegram) mà không sửa code cũ.
- [ ] **Email Templates**: Tích hợp **Thymeleaf** để quản lý mẫu email dưới dạng file HTML chuyên nghiệp, thay vì ghép chuỗi String thô sơ.
- [ ] **Consumer Groups**: Cấu hình nhiều Partitions cho Kafka Topic để có thể chạy song song nhiều instance của `notification-service`, tăng tốc độ xử lý khi có hàng triệu user.

### 3. Giám sát & Vận hành (Observability)
- [ ] **Distributed Tracing**: Tích hợp **Micrometer Tracing** (Zipkin/Jaeger) để theo dõi hành trình của một thông báo từ lúc phát sinh ở Auth-Service cho đến lúc gửi thành công.
- [ ] **Structured Logging**: Sử dụng JSON logging với Correlation ID để dễ dàng tìm kiếm log lỗi trên các hệ thống như ELK hoặc Grafana Loki.
- [ ] **Metrics & Dashboard**: Theo dõi số lượng tin nhắn thành công/thất bại, thời gian phản hồi của nhà cung cấp Email trên Grafana.

### 4. Bảo mật & Quy định (Security & Compliance)
- [ ] **Rate Limiting**: Giới hạn số lượng thông báo gửi đến 1 user trong một khoảng thời gian (Ví dụ: tối đa 5 OTP/giờ) để tránh lạm dụng và tiết kiệm chi phí.
- [ ] **Data Masking**: Che giấu thông tin nhạy cảm trong log (như số điện thoại, email) để tuân thủ quy định bảo mật dữ liệu.

---

## 🛠️ Hành động tiếp theo (Next Actions)

1. **Ưu tiên 1**: Cấu hình Retry & DLQ trong Kafka để đảm bảo tính tin cậy.
2. **Ưu tiên 2**: Triển khai hệ thống Template HTML cho Email (Thymeleaf).
3. **Ưu tiên 3**: Tách handlers theo Strategy Pattern để code sạch hơn.

> [!TIP]
> Việc tách biệt hiện tại và tương lai giúp chúng ta tập trung hoàn thiện từng module nhỏ nhưng vững chắc, thay vì cố gắng làm tất cả cùng lúc dẫn đến hệ thống phức tạp và khó gỡ lỗi.
