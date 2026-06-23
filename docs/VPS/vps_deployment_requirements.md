# Danh Sách Triển Khai VPS (Dự kiến cho VPS 4 Core CPU)

Dựa trên cấu hình `docker-compose.yml` hiện tại của toàn bộ dự án DealWear, dưới đây là danh sách toàn bộ các thành phần (Services) sẽ được đưa lên VPS cùng với ước tính RAM tiêu thụ tối đa (đã được giới hạn cứng trong code).

## 1. Core Services (Bắt buộc phải có để App chạy)

Đây là các service cốt lõi phục vụ luồng nghiệp vụ của người dùng.

| Tên Service | Vai trò | Ngôn ngữ/Công nghệ | Giới hạn RAM tối đa |
|:---|:---|:---|:---|
| **Nginx Proxy** | Cổng giao tiếp, định tuyến request, xử lý SSL. | Nginx | `128 MB` |
| **API Gateway** | Cổng API tập trung, điều phối request vào các service. | Spring Boot | `512 MB` |
| **Auth Service** | Xử lý đăng nhập, đăng ký, cấp JWT Token. | Spring Boot | `512 MB` |
| **Product Service** | Quản lý sản phẩm. | Spring Boot | `512 MB` |
| **Notification Service** | Quét deal Flash Sale Shopee, gửi thông báo. | Spring Boot | `448 MB` |
| **Affiliate Service** | Quản lý link Affiliate, đối soát hoa hồng Webhook. | Spring Boot | `448 MB` |
| **Redis Cache** | Lưu trữ tạm thời (Session, Token, API Cache). | Redis 7.0 | `256 MB` |
| **RedisInsight** | Giao diện quản lý Redis (Có thể tắt nếu không xài). | Node.js | `256 MB` |

> **Tổng RAM cho Core Services:** ~ **3 GB RAM**

---

## 2. Monitoring Services (Không bắt buộc)

Đây là cụm dịch vụ dùng để theo dõi sức khỏe server (chính là cái phần tiếng Anh lúc nãy mình nhắc đến). 

| Tên Service | Vai trò | Giới hạn RAM tối đa |
|:---|:---|:---|
| **Prometheus** | Thu thập các chỉ số (CPU, RAM, HikariCP, Tomcat). | `256 MB` |
| **Grafana** | Vẽ biểu đồ trực quan, cài đặt cảnh báo Telegram. | `512 MB` |
| **Loki** | Lưu trữ Log tập trung của tất cả các service. | `256 MB` |
| **Promtail** | Đọc log từ Docker và gửi về Loki. | `128 MB` |

> **Tổng RAM cho Monitoring:** ~ **1.1 GB RAM**

---

## 3. Database (Cơ sở dữ liệu)

Trong `docker-compose.yml` hiện tại **không có PostgreSQL**. 
- Điều này có nghĩa là Database hiện tại đang được kết nối qua một máy chủ khác (SaaS như Supabase, RDS, hoặc VPS khác) qua biến môi trường `DB_URL`. 
- Nếu bạn định cài PostgreSQL trực tiếp lên con VPS này luôn, bạn sẽ cần tốn thêm khoảng **1 GB - 2 GB RAM** cho Database.

---

## 💡 ĐÁNH GIÁ & TƯ VẤN CẤU HÌNH VPS

Với một VPS có **4 Core CPU**, khả năng xử lý tính toán là rất dư dả cho hệ thống Microservices cỡ vừa này. Tuy nhiên, nút thắt cổ chai sẽ nằm ở **RAM (Bộ nhớ)**.

### Kịch bản 1: VPS 4 Core - 4GB RAM (Gói Tiết Kiệm)
- **Đánh giá:** Rất chật chội và dễ bị sập (OOM).
- **Cách triển khai:** 
  - Chỉ chạy **Core Services** (tốn 3GB).
  - Phải tắt toàn bộ cụm **Monitoring**.
  - Phải tạo thêm 4GB RAM ảo (SWAP) để chống sập.
  - Database phải để ở một nơi khác (không cài chung lên VPS này).

### Kịch bản 2: VPS 4 Core - 8GB RAM (Gói Khuyên Dùng) ⭐
- **Đánh giá:** Hoàn hảo, chạy mượt mà tất cả mọi thứ.
- **Cách triển khai:**
  - Chạy toàn bộ **Core Services** (3GB).
  - Chạy toàn bộ cụm **Monitoring** (1.1GB).
  - Vẫn còn dư dả khoảng 3GB-4GB RAM, bạn hoàn toàn có thể tự cài PostgreSQL lên đây luôn để tiết kiệm tiền thuê Database bên ngoài.
  - Phục vụ thoải mái hàng ngàn user cùng lúc.

### Kịch bản 3: Tối ưu chi phí (VPS 4 Core - 4GB RAM + Tắt bớt Service)
Nếu bạn vẫn muốn dùng 4GB RAM, bạn có thể:
- Tắt `RedisInsight` (tiết kiệm 256MB).
- Tắt toàn bộ `Monitoring` (tiết kiệm 1.1GB).
- Gộp `Auth Service` và `API Gateway` lại nếu có thể (nhưng mất công sửa code).
