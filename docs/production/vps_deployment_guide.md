# Hướng Dẫn Chuẩn Bị Máy Chủ (VPS) Để Triển Khai Production

Tài liệu này phác thảo các yêu cầu về phần cứng và phần mềm cần thiết để đưa toàn bộ hệ sinh thái DealWear Platform (Microservices, Kubernetes, Redis, Kafka, PostgreSQL) lên môi trường thực tế (Production).

---

## 1. 🖥️ Cấu Hình Phần Cứng (VPS Requirements)

Vì hệ thống chạy trên nền tảng Microservices bằng Java Spring Boot kết hợp Kubernetes, hệ thống đòi hỏi dung lượng RAM tương đối lớn để hoạt động ổn định.

### Cấu hình tối thiểu (Minimum)
- **CPU:** 4 Cores (vCPU)
- **RAM:** 8 GB
- **Storage:** 50 GB SSD / NVMe
- **OS:** Ubuntu 22.04 LTS hoặc 24.04 LTS

### Cấu hình khuyến nghị (Recommended)
- **CPU:** 4 - 8 Cores (vCPU)
- **RAM:** 16 GB (Giúp Kafka và các services Java chạy mượt mà không lo OOM - Out of Memory)
- **Storage:** 80 GB+ SSD / NVMe
- **OS:** Ubuntu 22.04 LTS hoặc 24.04 LTS

### Đề xuất Nhà cung cấp (Cloud Providers)
1. **Hetzner:** Cực kỳ rẻ, cấu hình cao (Gói 4 Cores, 8GB RAM chỉ khoảng ~150.000 VNĐ - 200.000 VNĐ / tháng). Rất phù hợp cho sinh viên/cá nhân làm Portfolio.
2. **DigitalOcean / Vultr / Linode:** Dễ sử dụng, độ ổn định cao (Gói 4 Cores 8GB RAM khoảng 40$ - 48$ / tháng).
3. **AWS / Google Cloud / Azure:** Phù hợp doanh nghiệp lớn (Giá rất đắt, không khuyến khích cho dự án cá nhân nếu không có credit miễn phí).

---

## 2. 🌐 Tên Miền (Domain) & Bảo Mật (SSL)

- **Tên miền:** Cần mua 1 tên miền chính thức (ví dụ: `dealwear.vn` hoặc `dealwear.store`) từ các nhà cung cấp như Tenten, Hostinger, Namecheap.
- **SSL (HTTPS):** 
  - Khuyến khích sử dụng **Let's Encrypt** (Miễn phí 100%).
  - Trên Kubernetes, cài đặt `cert-manager` để tự động cấp phát và gia hạn chứng chỉ SSL mỗi 90 ngày.

---

## 3. 🛠️ Phần Mềm Cần Cài Đặt Trên VPS

Thay vì dùng Minikube (vốn dĩ rất nặng và chỉ dành cho môi trường dev/test), trên VPS chúng ta sẽ sử dụng các bản Kubernetes siêu nhẹ, được thiết kế tối ưu cho máy chủ có tài nguyên giới hạn.

### Kubernetes Engine
Chọn 1 trong 2 giải pháp sau:
- **K3s (Khuyên dùng):** Phiên bản Kubernetes siêu nhẹ do Rancher phát triển. Chỉ tốn khoảng 512MB RAM cho hệ thống cốt lõi.
- **MicroK8s:** Giải pháp K8s nhẹ của Canonical (công ty tạo ra Ubuntu), tích hợp sẵn rất nhiều addon tiện lợi.

### Routing & Gateway
- **Nginx Ingress Controller** hoặc **Traefik:** Đóng vai trò là cổng gác cửa, hứng toàn bộ traffic từ Internet (chạy qua Port 80 và 443) và phân luồng vào Frontend hoặc API Gateway bên trong cụm K8s.

### CI/CD & GitOps
- **ArgoCD:** Cài đặt ArgoCD lên VPS để theo dõi nhánh `main` trên GitHub. Mỗi khi có code mới được Push và GitHub Actions build xong Image, ArgoCD sẽ tự động cập nhật hệ thống (Deployment) trên VPS trong vòng vài giây.

---

## 4. 🗄️ Chiến Lược Dữ Liệu (Database Strategy)

### PostgreSQL (Database)
- Hiện tại dự án đang sử dụng **Supabase Cloud**. Khuyến nghị: **TIẾP TỤC SỬ DỤNG** dịch vụ này trên Production. Việc đẩy DB ra Cloud bên ngoài giúp VPS tiết kiệm một lượng cực lớn RAM và CPU, đồng thời tránh rủi ro mất dữ liệu khi VPS gặp sự cố.

### Redis & Apache Kafka
- Hiện tại đang được đóng gói chung vào file YAML triển khai trên Kubernetes.
- **Giai đoạn đầu:** Có thể tiếp tục chạy trên VPS nếu VPS có >= 8GB RAM.
- **Giai đoạn mở rộng:** Nếu VPS bị quá tải, cân nhắc sử dụng **Upstash (Serverless Redis/Kafka)** với gói miễn phí (Free Tier) để giảm tải hoàn toàn cho VPS.

---

## 5. 🗺️ Lộ Trình Triển Khai (Roadmap)

Khi bạn đã sẵn sàng thuê VPS, các bước thực hiện sẽ lần lượt như sau:
1. Mua VPS và Tên miền. Trỏ bản ghi `A` của tên miền về địa chỉ IP Public của VPS.
2. SSH vào VPS và chạy 1 dòng lệnh duy nhất để cài đặt `K3s`.
3. Bơm các tham số bí mật (Secrets, Passwords) vào VPS một cách an toàn.
4. Chạy lệnh `kubectl apply -f infrastructure/k8s/` để khởi tạo toàn bộ hệ thống.
5. Kiểm thử (Testing) và công bố dự án!
