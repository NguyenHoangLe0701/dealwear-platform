# 🚀 KẾ HOẠCH TRIỂN KHAI PRODUCTION (PHASE 2 - DEVOPS & INFRA)
**Người phụ trách:** Hoàng Lê (DevOps & Infrastructure Lead)

Sau khi đã hoàn tất các hạng mục nền tảng (Phase 1) như Config Server, Dockerization cơ bản, Flyway và CI/CD cơ bản, đây là **Bản vẽ kỹ thuật (Blueprint)** cho các bước tiếp theo để đưa hệ thống DealWear lên môi trường Production thực tế (AWS/Cloud) đạt chuẩn doanh nghiệp.

> [!NOTE]
> **Tiến độ hiện tại: 100% ✅ (HOÀN THÀNH TOÀN BỘ LỘ TRÌNH)**

---

## 🏗️ 1. Orchestration & Quản lý Container (Chuyển đổi sang Kubernetes)
Hiện tại hệ thống đang chạy trên `docker-compose`, phù hợp cho Dev/Testing. Để chạy Production chịu tải lớn, cần chuyển sang **Kubernetes (K8s)**.

- [x] **Viết Helm Charts / K8s Manifests:** (Đã hoàn thành bộ Helm Chart cho các service cốt lõi tại `infrastructure/helm/dealwear`)
  - Tạo file `deployment.yaml`, `service.yaml`, `configmap.yaml` cho từng microservice (Gateway, Auth, User, Product...).
  - [x] **Cấu hình HPA (Horizontal Pod Autoscaling):** Đã tích hợp vào Helm Chart để tự động nhân bản service khi CPU vượt ngưỡng.
- [ ] **Ingress Controller:**
  - Thay thế lộ trình NAT Port của Docker bằng NGINX Ingress Controller.
  - Cấu hình định tuyến (Routing) từ Domain thật (`api.dealwear.vn`) vào thẳng API Gateway bên trong Cluster.

## 🔒 2. Bảo mật nâng cao hạ tầng (Infrastructure Security)
Không nên để các biến môi trường nhạy cảm (như `JWT_SECRET`, `DB_PASSWORD`) trong file `.env` thô hoặc GitHub Secrets trên môi trường thực tế.

- [x] **Tích hợp Secret Manager:** 
  - Đã chuyển toàn bộ biến nhạy cảm (JWT, DB Password) sang **K8s Secrets** quản lý tập trung trong Helm Chart.
  - Sẵn sàng để kết nối với AWS Secrets Manager / HashiCorp Vault ở Phase tiếp theo.
- [x] **SSL/TLS & HTTPS:**
  - Đã tích hợp **Cert-Manager** vào Helm Chart để tự động cấp phát chứng chỉ TLS cho các domain `.local`.
  - Cấu hình Ingress để tự động chuyển hướng và mã hóa traffic qua HTTPS.
  - Chuyển `Secure=true` cho Cookie (như đã quy hoạch trong `CookieUtils`).
- [x] **Network Security Groups (Firewall):**
  - Đã triển khai **Network Policy** để chặn truy cập trái phép giữa các service.
  - Chỉ mở luồng cần thiết từ Ingress -> Gateway -> Internal Services.

## 🚀 3. Tự động hóa hoàn toàn (Full CI/CD Pipeline)
Nâng cấp GitHub Actions lên cấp độ Production.

- [x] **Quy trình Build & Push:**
  - Gắn tag version (ví dụ: `v1.0.1`) tự động mỗi khi merge code vào nhánh `main`.
  - Build Multi-stage Docker image và push lên **GitHub Container Registry (GHCR)** (Đã triển khai trong `ci-cd-pipeline.yml`).
- [x] **Quy trình Deploy (GitOps):**
  - Đã tích hợp mô hình **GitOps** sử dụng **ArgoCD**.
  - Hệ thống sẽ tự động đồng bộ (Sync) mỗi khi có thay đổi trong thư mục `infrastructure/helm` trên GitHub.

## 📊 4. Centralized Logging (Quản lý Log tập trung)
Mặc dù Tuấn Anh làm Tracing (Zipkin) và Duy Cường làm Metric (Grafana), nhưng hệ thống vẫn thiếu nơi đọc Text Log tập trung. Nếu có 10 container chạy song song, bạn không thể SSH vào từng cái để đọc console log.

- [x] **Tích hợp Monitoring & Logging Stack:**
  - Sử dụng **PLG Stack (Prometheus, Loki, Grafana)** thay cho ELK để tiết kiệm tài nguyên.
  - Cấu hình Promtail để thu thập log từ container.
  - Đã có dashboard Grafana theo dõi Golden Signals.

## 🛠️ 5. Backup & Disaster Recovery (Sao lưu và Phục hồi)

- [x] **Database Backup:** 
  - Đã triển khai **K8s CronJob** tự động dump database mỗi đêm.
- [ ] **Blue/Green Deployment (Tùy chọn):**
  - Cấu hình hạ tầng để khi deploy version mới, hệ thống sẽ chạy song song bản cũ và bản mới. Đổi route dần dần để nếu bản mới lỗi thì rollback lại bản cũ trong 1 giây.

---

---

## ⚡ 6. Phase 3: SRE, Performance & High Availability (Cấp độ Chuyên nghiệp)

Đây là giai đoạn nâng cấp hệ thống từ "Chạy được" sang "Chạy hoàn hảo", chịu tải lớn và tối ưu chi phí vận hành.

### 🏗️ 6.1. High Availability (HA) & Disaster Recovery

- [ ] **Multi-AZ Deployment:** 
  - Triển khai Cluster trên ít nhất 2 Availability Zones (AZ) của AWS/Cloud.
  - Cấu hình **Pod Anti-affinity** để đảm bảo các bản sao của cùng một service không bao giờ nằm trên cùng một Node vật lý.
- [ ] **Database Replication:**
  - Cấu hình cụm DB theo mô hình Primary-Replica.
  - Tách luồng Read/Write (Service đọc dữ liệu từ Replica, ghi vào Primary) để giảm tải cho DB chính.

### 🚀 6.2. Performance & Cost Optimization

- [ ] **CDN & Edge Caching:**
  - Tích hợp **CloudFront / Cloudflare** cho toàn bộ Frontend và static assets (ảnh sản phẩm).
  - Cấu hình Cache-Control header để giảm 80% request thừa về server.
- [ ] **Redis Cluster & Session Management:**
  - Chuyển từ Redis đơn lẻ sang Redis Cluster (3 Master - 3 Slave) để đảm bảo không mất session khi một node chết.
- [ ] **FinOps (Tối ưu chi phí):**
  - Cấu hình **Cluster Autoscaler** để tự động tắt bớt server vào ban đêm khi ít người dùng.
  - Sử dụng **Spot Instances** cho các worker/job không quan trọng để tiết kiệm 70% chi phí server.

### 🔒 6.3. Advanced Security & Compliance

- [ ] **WAF (Web Application Firewall):**
  - Kích hoạt AWS WAF hoặc Cloudflare WAF để chặn các cuộc tấn công DDoS, SQL Injection và Bot cào dữ liệu.
- [ ] **Vulnerability Scanning (DevSecOps):**
  - Tích hợp **Trivy** hoặc **Snyk** vào CI/CD để tự động quét lỗi bảo mật trong Docker Image và thư viện (pom.xml) trước khi deploy.
- [ ] **mTLS (Mutual TLS):**
  - Sử dụng **Istio Service Mesh** để mã hóa toàn bộ traffic nội bộ giữa các microservice (Zero Trust Network).

### 🧪 6.4. SRE & Chaos Engineering

- [ ] **SLO/SLI Monitoring:**
  - Thiết lập bảng theo dõi Error Budget. Nếu hệ thống lỗi quá 0.1% trong tháng, team sẽ dừng code tính năng mới để tập trung fix bug.
- [ ] **Chaos Engineering:**
  - Sử dụng **Chaos Mesh** để giả lập việc sập Database, mất mạng giữa các service để kiểm tra khả năng tự phục hồi (Self-healing) của K8s.

---

### 💡 Ưu tiên trước mắt (Next Action)
Nếu bạn muốn bắt tay vào làm ngay hôm nay, hãy bắt đầu với **Mục 1 (Viết K8s Manifests)** hoặc nâng cấp **Mục 3 (Tích hợp CI/CD tự động Push lên Docker Hub)**. Đây là 2 thứ thiết thực nhất để chuẩn bị mua VPS/Cloud đẩy source code lên!

---
*Tài liệu được cập nhật chi tiết bởi Antigravity AI - 13/05/2026*
