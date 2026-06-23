# 🚀 ROADMAP: TUẤN ANH - INFRASTRUCTURE & PERFORMANCE (SPRINT 1-3)

## 🎯 MỤC TIÊU CỐT LÕI
Thiết lập hạ tầng giám sát chuyên sâu, thực hiện các bài kiểm thử tải khốc liệt và xây dựng kịch bản vận hành cho 1 triệu người dùng trên nền tảng Cloud-Native.

---

## 📅 LỘ TRÌNH CHI TIẾT

### SPRINT 1: BASELINE & MONITORING SETUP
- **Thiết lập Baseline**: Chạy k6 test với 50 VUs (Virtual Users) để xác định ngưỡng tài nguyên tiêu thụ chuẩn.
- **Observability Stack**:
    - Hoàn thiện Prometheus + Grafana Dashboards cho JVM, Redis, và Kafka.
    - Setup AlertManager: Cảnh báo qua Telegram khi CPU > 80% hoặc RAM > 90%.
- **Log Aggregation**: Cấu hình Loki & Promtail để tập trung hóa toàn bộ log từ các container.

### SPRINT 2: LOAD & STRESS TESTING (10.000 CCU)
- **k6 Load Testing**:
    - Viết script giả lập luồng: Home -> Search -> View Detail -> Click Affiliate.
    - Chạy test 10.000 CCU trong 60 phút.
- **Stress Testing**: Tìm điểm gãy (Breakpoint) của Gateway và Redis.
- **Resilience Testing**: Thử tắt đột ngột một node service để kiểm tra khả năng tự phục hồi của hệ thống.

### SPRINT 3: SCALING TO 1 MILLION USERS
- **Kubernetes (K8s) Migration**:
    - Chuyển đổi từ Docker Compose sang K8s manifests (Deployment, Service, Ingress).
    - Cấu hình HPA (Horizontal Pod Autoscaler) dựa trên chỉ số CPU/Memory.
- **Global CDN & Cache**:
    - Tích hợp Cloudflare CDN cho toàn bộ Static Assets (Images, JS, CSS).
    - Cấu hình Cache-Control headers tối ưu.
- **Asynchronous Processing**: Tối ưu hóa Kafka để xử lý toàn bộ luồng Notification và Crawler log một cách bất đồng bộ.

---

## 🛠️ CÔNG CỤ & KỸ THUẬT
- **Load Test**: k6, Locust.
- **Monitoring**: Prometheus, Grafana, Zipkin, Loki.
- **Infra**: Docker, Kubernetes (K3s/Minikube), Nginx.
- **Messaging**: Kafka, Zookeeper.

## 📈 CHỈ SỐ ĐO LƯỜNG (KPI)
- **System Uptime**: 99.9%.
- **Error Rate under Load**: < 1%.
- **Maximum CCU**: > 10.000.
- **Lighthouse Performance Score**: > 90.
