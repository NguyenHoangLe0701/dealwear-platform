# HƯỚNG DẪN TỐI ƯU CHI PHÍ TRIỂN KHAI MICROSERVICES (DEALWEAR PLATFORM)

Tài liệu này hướng dẫn cách triển khai hệ thống Microservices (Java Spring Boot, React, Redis, Database) với chi phí thấp nhất (gần như 0đ hoặc dưới 200k/tháng) cho đồ án có người dùng thật.

---

## 1. Chiến Lược Hạ Tầng (Infrastructure Strategy)

Thay vì thuê nhiều dịch vụ riêng lẻ (Managed Services) sẽ rất đắt, chúng ta sử dụng chiến lược **"All-in-One VPS"**.

### Lựa chọn Server:
*   **Ưu tiên 1 (0đ):** Đăng ký **GitHub Student Developer Pack** để nhận $200 credit trên DigitalOcean (dùng được 1-2 năm miễn phí).
*   **Ưu tiên 2 (Rẻ):** Thuê VPS tại **Hetzner** (Đức) hoặc **Vietnix/AzDigi** (Việt Nam). 
    *   Cấu hình tối thiểu: 2 Core CPU - 4GB RAM.
    *   Giá khoảng: 150.000đ - 200.000đ/tháng.

---

## 2. Mô Hình Triển Khai Tiết Kiệm

Sử dụng **Docker Compose** để gom tất cả vào một máy chủ duy nhất.

| Thành phần | Cách triển khai tiết kiệm | Chi phí |
| :--- | :--- | :--- |
| **Frontend** | Deploy lên **Vercel** hoặc **Cloudflare Pages** | 0đ |
| **Gateway / Backend Services** | Chạy Docker container trên VPS | 0đ |
| **Database (PostgreSQL/MySQL)** | Chạy 1 Docker container duy nhất trên VPS | 0đ |
| **Redis** | Chạy 1 Docker container duy nhất trên VPS | 0đ |
| **Tên miền** | Mua tại Namecheap hoặc Cloudflare (.com) | ~250k/năm |
| **SSL / Bảo mật / Anti-DDoS** | Dùng **Cloudflare** (Bản miễn phí) | 0đ |

---

## 3. Cách Tối Ưu RAM (Cực kỳ quan trọng với Java & Redis)

Hệ thống Microservices Java thường "ngốn" RAM rất mạnh. Để chạy 4-5 service trên 4GB RAM, bạn phải làm các bước sau:

### A. Tối ưu Java (Spring Boot)
Trong file `docker-compose.yml` hoặc lệnh chạy, hãy ép RAM cho JVM:
```bash
# Giới hạn mỗi service chỉ được dùng tối đa 300MB - 500MB RAM
java -Xmx384m -Xms256m -jar your-app.jar
```

### B. Tối ưu Redis
Redis lưu dữ liệu trên RAM, nếu không giới hạn nó sẽ ăn sạch RAM của server.
Cấu hình file `redis.conf`:
```conf
maxmemory 256mb         # Giới hạn Redis dùng tối đa 256MB RAM
maxmemory-policy allkeys-lru # Khi đầy RAM, tự động xóa các khóa cũ nhất
```

### C. Tối ưu Docker Compose (Resource Limits)
Giới hạn cứng ở mức hệ điều hành cho từng Container:
```yaml
services:
  notification-service:
    deploy:
      resources:
        limits:
          memory: 512M # Không cho phép vượt quá 512MB
```

---

## 4. Lộ Trình Triển Khai Chi Tiết

### Bước 1: Chuẩn bị "Giáp" (Cloudflare)
1.  Mua tên miền.
2.  Trỏ Nameserver về Cloudflare.
3.  Bật tính năng **Proxy (Đám mây màu cam)** để ẩn IP server và chống DDoS.

### Bước 2: Thiết lập Server (VPS)
1.  Cài đặt Docker và Docker Compose.
2.  Cài đặt **Nginx Proxy Manager** (Một công cụ có giao diện web giúp bạn quản lý tên miền và SSL cực dễ mà không cần gõ lệnh Nginx phức tạp).

### Bước 3: Đóng gói và Chạy
1.  Viết file `docker-compose.yml` bao gồm: Database, Redis, và các Java Services.
2.  Dùng **Nginx Proxy Manager** để trỏ:
    *   `api.yourdomain.com` -> trỏ vào cổng của API Gateway.
    *   `admin.yourdomain.com` -> trỏ vào cổng của trang Admin.

---

## 5. Tổng Kết Chi Phí Trả Thực Tế (Dự kiến)

| Nội dung | Chi phí (Nếu có thẻ sinh viên) | Chi phí (Nếu tự trả 100%) |
| :--- | :--- | :--- |
| Tên miền | 250.000đ / năm | 250.000đ / năm |
| Server (VPS 4GB RAM) | 0đ (Dùng Credit GitHub) | 180.000đ / tháng |
| Các dịch vụ khác | 0đ | 0đ |
| **Tổng tháng** | **~20.000đ** | **~200.000đ** |

---

## 6. Lời Khuyên Cho Đồ Án Có Người Dùng Thật
1.  **Backup Database:** Đặt Cronjob để mỗi ngày tự động backup database lên Google Drive hoặc Telegram (Miễn phí).
2.  **Monitoring:** Dùng dịch vụ miễn phí như **UptimeRobot** để nó nhắn tin vào Telegram cho bạn mỗi khi Server bị sập.
3.  **Logs:** Đừng lưu log ra file quá nhiều sẽ đầy ổ cứng VPS. Hãy giới hạn dung lượng log trong Docker.
