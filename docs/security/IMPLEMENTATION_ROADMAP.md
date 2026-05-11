# 🗺️ LỘ TRÌNH TRIỂN KHAI (IMPLEMENTATION ROADMAP)
## DealWear Platform: Từ Startup đến Quy mô Triệu người dùng

Lộ trình này chia làm 4 giai đoạn chiến lược để đưa hệ thống đạt chuẩn **Production-grade Security & Scalability**.

---

## 🏗️ GIAI ĐOẠN 1: CỦNG CỐ NỀN TẢNG (HARDENING FOUNDATION)
*Mục tiêu: Đảm bảo hệ thống an toàn tuyệt đối ở tầng hạ tầng và dữ liệu.*

- [x] **Docker Hardening**: Chuyển toàn bộ 13 container sang chạy Non-root user (`dealwear`).
- [x] **Explicit Build Context**: Tối ưu Dockerfile, loại bỏ `COPY . .` dư thừa, sử dụng `.dockerignore`.
- [x] **Database Indexing**: Áp dụng B+Tree Indexes cho các truy vấn quan trọng (Auth, Product, Notification).
- [x] **Nginx Gateway**: Cấu hình Rate Limiting, ẩn Port nội bộ, ép HTTPS.
- [wip] **Supabase RLS**: Triển khai Row Level Security cho 100% các bảng dữ liệu nhạy cảm.

---

## 📊 GIAI ĐOẠN 2: KHẢ NĂNG QUAN SÁT & ỔN ĐỊNH (OBSERVABILITY & RESILIENCE)
*Mục tiêu: Biết được hệ thống đang xảy ra chuyện gì và tự động phục hồi.*

- [x] **Centralized Logging**: Cấu hình Logback JSON Encoder (Logstash) sẵn sàng cho **Grafana Loki**.
- [ ] **Metrics Dashboard**: Thiết lập **Prometheus & Grafana** để theo dõi CPU, RAM, Latency và Error Rate.
- [x] **Healthcheck API**: Kích hoạt `/actuator/health` qua `common-lib` cho 100% các services.
- [ ] **Distributed Tracing**: Tích hợp **OpenTelemetry/Jaeger** để theo dõi đường đi của request qua các Microservices.

---

## 🚀 GIAI ĐOẠN 3: TỐI ƯU HIỆU NĂNG CAO (HIGH PERFORMANCE)
*Mục tiêu: Giảm thời gian phản hồi xuống < 100ms cho 1 triệu user.*

- [ ] **Global Redis Cache**: Triển khai Redis cho `product-service` để lưu thông tin sản phẩm "hot".
- [x] **Session Store**: Đã chuyển toàn bộ quản lý Session & Refresh Token sang Redis (Sub-millisecond validation).
- [ ] **Read/Write Splitting**: Cấu hình Spring Boot để tự động gửi các câu lệnh SELECT tới Read Replicas của PostgreSQL.
- [ ] **Kafka Async Tasks**: Chuyển các tác vụ gửi Email, Notification, và Webhook sang xử lý bất đồng bộ qua **Apache Kafka**.

---

## 🌐 GIAI ĐOẠN 4: CLOUD NATIVE & AUTO-SCALING
*Mục tiêu: Sẵn sàng cho quy mô toàn cầu.*

- [ ] **Kubernetes (K8s) Orchestration**: Triển khai hệ thống lên K8s (EKS/GKE) để tự động Scale-out instance khi tải tăng.
- [ ] **CDN Integration**: Sử dụng **Cloudflare** để cache hình ảnh và file tĩnh tại các máy chủ gần người dùng nhất.
- [ ] **CI/CD Pipeline Security**: Tích hợp SonarQube và Snyk vào GitHub Actions để tự động quét lỗ hổng bảo mật mỗi khi commit code.
- [ ] **Load Testing (k6)**: Thực hiện Stress Test với k6 để giả lập 500,000 - 1,000,000 users nhằm tìm ra "điểm gãy" của hệ thống.

---

## 📅 LỊCH TRÌNH DỰ KIẾN (TIMELINE)

| Giai đoạn | Thời gian | Trạng thái |
| :--- | :--- | :--- |
| **Giai đoạn 1** | Tuần 1-2 | Đã hoàn thành 90% |
| **Giai đoạn 2** | Tuần 3 | **Đã hoàn thành 50%** |
| **Giai đoạn 3** | Tuần 4-5 | **Đã hoàn thành 20%** |
| **Giai đoạn 4** | Tuần 6+ | Tầm nhìn dài hạn |

---

## 📝 GỢI Ý CÁC COMMIT VỪA THỰC HIỆN (SUGGESTED COMMITS)

1. `feat(common): tích hợp spring-boot-starter-actuator cho toàn bộ hệ thống`
2. `perf(auth): chuyển logic refresh token sang redis để tối ưu hiệu năng và bảo mật`
3. `chore(logging): chuẩn hóa logback json encoder sẵn sàng cho centralized logging`
4. `test(auth): sửa lỗi sonar và tối ưu unit test cho auth-service`

---
*Ghi chú: Lộ trình này cần sự phối hợp chặt chẽ giữa Backend, DevOps và Security Team.*
