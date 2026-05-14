# 💰 DỰ TOÁN CHI PHÍ TRIỂN KHAI PRODUCTION (ESTIMATED COSTS)

Tài liệu này giúp team có cái nhìn tổng quan về chi phí duy trì hệ thống DealWear khi đưa lên môi trường thực tế.

---

## 1. Chi phí Tên miền (Domain Name)

*Chi phí này trả theo năm (Yearly).*

| Loại Domain | Giá ước tính (VND/năm) | Đặc điểm |
| :--- | :--- | :--- |
| **.com** | ~250,000 - 350,000 | Phổ biến toàn cầu, giá rẻ, thủ tục nhanh. |
| **.vn** | ~550,000 - 750,000 | Uy tín tại Việt Nam, tốt cho SEO nội địa, phí đăng ký cao hơn. |
| **.com.vn** | ~450,000 - 600,000 | Kết hợp giữa thương mại và quốc gia. |

---

## 2. Chi phí Hạ tầng (Infrastructure)

*Chi phí này trả theo tháng (Monthly).*

### 🛡️ Phương án 1: Tiết kiệm (Cho Startup/Đồ án)

Sử dụng các nhà cung cấp như **DigitalOcean** hoặc **Vultr** (Dễ dùng, giá cố định).

- **K8s Cluster (2 Nodes - 2GB RAM mỗi node):** ~$24 - $40 / tháng.
- **Managed Database (PostgreSQL):** ~$15 / tháng.
- **Object Storage (S3 - Lưu ảnh/Backup):** ~$5 / tháng.
- **Tổng cộng:** **~$45 - $60 / tháng (Khoảng 1.1 - 1.5 triệu VNĐ).**

### 🏢 Phương án 2: Chuyên nghiệp (Chuẩn Enterprise)

Sử dụng **AWS (Amazon Web Services)**.

- **Cluster Fee (EKS):** $72 / tháng (Cố định).
- **Worker Nodes (2 x t3.medium):** ~$60 / tháng.
- **Managed DB (RDS - Multi-AZ):** ~$30 - $50 / tháng.
- **Load Balancer (ALB):** ~$20 / tháng.
- **Tổng cộng:** **~$180 - $250+ / tháng (Khoảng 4.5 - 6 triệu VNĐ).**

---

## 3. Các chi phí khác (Thường là miễn phí hoặc rất rẻ)

- **SSL/TLS (HTTPS):** Miễn phí hoàn toàn với **Let's Encrypt** (Đã cấu hình trong Helm).
- **Email Service (SendGrid/Amazon SES):** Miễn phí khoảng 100-200 email/ngày cho gói Starter.
- **CI/CD (GitHub Actions):** Miễn phí 2,000 phút build mỗi tháng cho tài khoản cá nhân.
- **Container Registry (GHCR):** Miễn phí (trong giới hạn nhất định của GitHub).

---

## 4. Các phương án tối ưu chi phí chuyên sâu (Advanced Optimization)

### 🏎️ Chiến lược 1: Sử dụng AWS Spot Instances (Giảm 70-90% chi phí server)

- **Cách thức:** Thuê các server "dư thừa" của AWS với giá cực rẻ.
- **Phù hợp:** Chạy các microservice có nhiều bản sao (replica). Nếu AWS thu hồi 1 node, K8s sẽ tự động chuyển sang node khác.
- **Tiết kiệm:** Worker nodes của bạn từ $60 có thể chỉ còn **$10 - $15 / tháng**.

### ☁️ Chiến lược 2: Serverless Kubernetes (AWS Fargate)

- **Cách thức:** Không cần quản lý Worker Nodes. Bạn chỉ trả tiền chính xác cho lượng CPU/RAM mà Pod thực sự sử dụng.
- **Ưu điểm:** Không tốn tiền duy trì server trống (Idle). Hệ thống tự tắt/bật cực nhanh.
- **Phù hợp:** Dự án mới bắt đầu, lượng truy cập không đều (lúc rất đông, lúc không có ai).

### 🐧 Chiến lược 3: Chạy K3s trên VPS đơn lẻ (Cực rẻ cho demo)

- **Cách thức:** K3s là phiên bản rút gọn của K8s, có thể chạy trên một VPS cấu hình trung bình (4GB RAM).
- **Chi phí:** Chỉ tốn tiền thuê 1 VPS (~$15 - $20/tháng). Bạn vẫn dùng được Helm, Ingress, Secrets... như K8s thật.
- **Phù hợp:** Đồ án tốt nghiệp, chạy thử nghiệm giai đoạn Beta.

### 🏢 Chiến lược 4: Chia sẻ tài nguyên (Namespace Sharing)

- **Cách thức:** Dùng chung 1 Cluster duy nhất cho cả môi trường **Dev, Staging và Production**. Phân chia bằng `Namespace`.
- **Lợi ích:** Tiết kiệm phí quản lý Cluster ($72) và tận dụng tối đa công suất của các Worker Nodes.

---

## 🎁 Các nguồn tài trợ chi phí cho Sinh viên & Startup

Team 3 người của bạn nên tận dụng các nguồn sau để chạy **MIỄN PHÍ**:

1. **GitHub Student Developer Pack:** Tặng ngay **$200** credit trên DigitalOcean và nhiều dịch vụ khác.
2. **AWS Activate Founders:** Tặng **$1,000** credit cho Startup mới (chỉ cần có website và ý tưởng rõ ràng).
3. **Google Cloud for Startups:** Tặng tới **$2,000** credit trong năm đầu tiên.
4. **Oracle Cloud Free Tier:** Tặng server "Always Free" với cấu hình khá mạnh (4 ARM Ampere A1 Compute instances với 24 GB RAM). Đây là nơi tốt nhất để chạy K8s miễn phí vĩnh viễn.

---
*Tài liệu được cập nhật chi tiết bởi Antigravity AI - 13/05/2026*
