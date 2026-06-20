# 🚀 DealWear Platform: Production Readiness Checklist

Tài liệu này tổng hợp danh sách các công việc bắt buộc phải hoàn thành để đưa hệ thống DealWear từ môi trường Phát triển (Development) sang Sản xuất (Production) một cách an toàn và chuyên nghiệp.

---

## 🛡️ 1. Bảo Mật & Xác Thực (Security - CRITICAL)
*Các task này nhằm bảo vệ dữ liệu người dùng và ngăn chặn tấn công vào hệ thống microservices.*

- [x] **Đồng bộ Bảo mật nội bộ (Internal Security):**
    - [x] Đưa `RoleHeaderAuthenticationFilter.java` vào `common-lib` dùng chung.
    - [x] Triển khai `SecurityConfig` (Zero Trust) cho tất cả microservices, xóa bỏ `permitAll()`.
- [x] **Thắt chặt cơ chế JWT:**
    - [x] Giảm `JWT_EXPIRATION` xuống còn **30 phút**.
    - [x] Triển khai logic **Refresh Token Rotation** và chống Replay Attack.
    - [x] Kiểm tra Header `Referer` và `Origin` tại Gateway qua `OriginCheckFilter`.
- [x] **Quản lý Bí mật (Secrets Management):**
    - [x] Loại bỏ hardcode secrets, sử dụng biến môi trường và K8s Secrets.
- [x] **Phân quyền RBAC chi tiết:**
    - [x] Hoàn thiện `RbacFilter` tại Gateway để kiểm soát quyền ADMIN.

---

## 🏗️ 2. Hạ Tầng & CI/CD (Infrastructure - HIGH)
*Đảm bảo hệ thống có thể triển khai tự động, mở rộng linh hoạt và tự phục hồi.*

- [x] **Cấu hình Kubernetes (K8s):**
    - [x] Thiết lập `Resources Limit` (CPU/RAM) trong Helm Chart.
    - [x] Bật `Liveness Probe` và `Readiness Probe` (Actuator).
    - [x] Cấu hình **HPA (Horizontal Pod Autoscaler)** cho các service.
- [x] **Mạng & SSL:**
    - [x] Cấu hình HTTPS toàn bộ hệ thống bằng `cert-manager`.
    - [x] Thiết lập **Network Policies** (Đã có mẫu và cấu hình cơ bản).
- [x] **Tự động hóa (CI/CD):**
    - [x] Hoàn thiện GitHub Actions pipeline.
    - [x] Kết nối ArgoCD (Cấu hình đã sẵn sàng).

---

## 📈 3. Giám Sát & Vận Hành (Observability - HIGH)
*Giúp team kỹ thuật phát hiện lỗi trước khi người dùng phàn nàn.*

- [x] **Log Tập trung (Centralized Logging):**
    - [x] Cấu hình `Promtail` thu gom log Docker và đẩy về `Loki`.
    - [x] Log định dạng JSON chuẩn `logstash-encoder`.
- [x] **Metrics & Dashboards:**
    - [x] Cấu hình Dashboard **Golden Signals**: Latency, Throughput, Error Rate (DW Premium Dashboard).
    - [x] Theo dõi chỉ số JVM (Heap memory, GC duration).
- [ ] **Hệ thống Cảnh báo (Alerting):**
    - [ ] Cài đặt cảnh báo qua **Telegram/Slack** (Cần thiết lập AlertManager).

---

## ⚙️ 4. Ổn Định Backend (Backend Resilience - MEDIUM)
*Tăng khả năng chịu tải và chống lỗi dây chuyền.*

- [x] **Circuit Breaker (Resilience4j):**
    - [x] Cấu hình Circuit Breaker cho Gateway và Affiliate Service.
    - [x] Thiết lập `Fallback` logic cho các API quan trọng.
- [x] **Tối ưu Database:**
    - [x] Cấu hình connection pool HikariCP.
    - [x] Bật `leak-detection-threshold` để phát hiện rò rỉ kết nối.
- [x] **Cấu hình Cache:**
    - [x] Redis Eviction Policy (`allkeys-lru`) và giới hạn `maxmemory`.
    - [x] Thiết lập TTL cho các key nhạy cảm.

---

## 📦 5. Dữ Liệu & Nghiệp Vụ (Data & Business - MEDIUM)
*Đảm bảo tính đúng đắn của dữ liệu Affiliate.*

- [x] **Dữ liệu thật (Live Data):**
    - [x] Đã tắt `simulation.enabled` (Mặc định false).
    - [x] Cấu hình Webhook Secret để xác thực dữ liệu từ Shopee.
- [x] **Audit Logs (Truy vết):**
    - [x] Triển khai `AuditLogAspect` để tự động ghi lại các thay đổi quan trọng.
- [x] **Sao lưu (Backup):**
    - [x] Lập lịch backup Database Supabase tự động hàng ngày qua K8s CronJob.

---

## 📅 Lộ trình ưu tiên thực hiện (Timeline)

1. **Tuần 1:** Tập trung 100% vào **Nhóm 1 (Security)** và **Nhóm 3 (Logging)**. (DONE)
2. **Tuần 2:** Triển khai **Nhóm 2 (K8s/SSL)** và **Nhóm 4 (Resilience)**. (DONE)
3. **Tuần 3:** Kiểm thử tải (Load Test), tối ưu Database và **Go Live**.

---
*Checklist được cập nhật bởi Antigravity AI - 2026 sau khi rà soát codebase.*
