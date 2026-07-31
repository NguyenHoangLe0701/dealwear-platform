# Hướng Dẫn Giám Sát Hệ Thống (Monitoring & Observability)

Tài liệu này giải thích chi tiết cơ chế giám sát hiện tại của dự án DealWear Platform và hướng dẫn cách khởi chạy hệ thống giám sát trên môi trường Local (máy phát triển) độc lập với Production.

> [!IMPORTANT]
> Toàn bộ hệ thống Monitoring (Prometheus, Grafana, Zipkin) đã được bóc tách khỏi cấu hình Production (`docker-compose.prod.yml`). 
> Lý do: Các công cụ này tiêu tốn dung lượng RAM rất lớn. Chúng ta chỉ nên chạy chúng ở Local để debug hoặc dùng server giám sát chuyên dụng, tuyệt đối không chạy chung trên VPS Backend giới hạn tài nguyên.

---

## 1. Cơ chế Monitoring hiện tại của DealWear

Hệ thống được thiết kế theo tiêu chuẩn Cloud-Native, chia làm 3 mảng chính:

### A. Metrics (Thu thập số liệu)
- **Công cụ sử dụng:** Spring Boot Actuator & Micrometer Prometheus Registry.
- **Cách hoạt động:** Tất cả các Microservices (Gateway, Auth, Product, Notification, Affiliate) đều tự động đo lường các thông số như RAM, CPU, số lượng request HTTP, độ trễ API. Các thông số này được phơi bày (expose) tại endpoint `/actuator/prometheus`.
- **Bảo mật:** Tại API Gateway, đường dẫn `/actuator/**` đã được cấu hình **chặn toàn bộ truy cập từ Internet**, chỉ cho phép các dải IP mạng nội bộ (như `10.x.x.x` hoặc `127.0.0.1`) truy cập để lấy số liệu.

### B. Distributed Tracing (Truy vết Request)
- **Công cụ sử dụng:** Micrometer Tracing & Zipkin.
- **Cách hoạt động:** Gắn một mã ID (Trace ID) duy nhất cho mỗi Request của người dùng từ lúc vào API Gateway cho tới khi đi qua các service con. Giúp phát hiện service nào đang chạy chậm.
- **Trạng thái:** Hiện đang bị **TẮT** (`management.tracing.enabled=false`) ở môi trường Production do tốn RAM và tránh lỗi rớt Request khi Zipkin server bị sập.

### C. Collector & Dashboard (Phân tích & Hiển thị)
- **Công cụ sử dụng:** Prometheus (Hút dữ liệu) và Grafana (Vẽ biểu đồ).
- **Trạng thái:** Không chạy trên Production. File cấu hình riêng biệt đã được tạo tại `docker-compose.monitoring.yml`.

---

## 2. Hướng dẫn bật Monitoring ở Local

Để theo dõi hệ thống trong lúc code (Local Development), hãy làm theo các bước sau:

### Bước 1: Khởi động hệ thống Backend
Bạn vẫn khởi động hệ thống Backend bình thường (bằng Docker hoặc IDE).
- Chạy bằng Docker:
  ```bash
  docker-compose -f docker-compose.yml up -d
  ```

### Bước 2: Cấu hình mục tiêu (Target) cho Prometheus
Mở file `infrastructure/prometheus/prometheus.yml`. 
Tùy vào cách bạn đang chạy Backend ở Bước 1 mà sửa config cho phù hợp:

- **Nếu bạn chạy Backend bằng Docker Compose:** Giữ nguyên tên container trong mảng `targets` (VD: `api-gateway:8080`, `auth-service:8082`).
- **Nếu bạn chạy Backend trực tiếp trên IDE (IntelliJ/Eclipse):** Đổi tên container thành `host.docker.internal` để Docker có thể chui ra ngoài máy tính gốc. (VD: `host.docker.internal:8080`).

> [!TIP]
> Việc cấu hình đúng IP rất quan trọng. Nếu config sai, Prometheus sẽ không thể tìm thấy các service của bạn để hút dữ liệu.

### Bước 3: Khởi động hệ thống Monitoring
Mở Terminal ở thư mục gốc của dự án, chạy lệnh:
```bash
docker-compose -f docker-compose.monitoring.yml up -d
```
Hệ thống sẽ kéo image Prometheus và Grafana về, sau đó kết nối vào mạng `dw-prod_default` (mạng của backend) để bắt đầu thu thập số liệu.

---

## 3. Cách xem giao diện Dashboard

Sau khi các container báo `Up`, bạn có thể truy cập các đường dẫn sau trên trình duyệt:

### 📈 Grafana (Bảng điều khiển trực quan)
- **URL:** [http://localhost:3000](http://localhost:3000)
- **Tài khoản / Mật khẩu:** `admin` / `admin` (Sau khi đăng nhập lần đầu, bạn có thể đổi hoặc nhấn Skip).
- **Cách sử dụng:** 
  1. Vào menu **Connections > Data Sources**, chọn Thêm **Prometheus**.
  2. Ở ô HTTP URL, nhập: `http://prometheus-local:9090` (tên container của Prometheus). Cuộn xuống bấm *Save & Test*.
  3. Vào menu **Dashboards > Import**, nhập mã `4701` (Dashboard phổ biến cho Spring Boot) hoặc `11378`. Chọn Data source là Prometheus vừa tạo rồi bấm Import.

### ⚙️ Prometheus (Giao diện nguyên gốc)
- **URL:** [http://localhost:9090](http://localhost:9090)
- **Cách sử dụng:** Vào thanh menu **Status > Targets**. Tại đây bạn sẽ thấy danh sách các Backend Service của mình. Nếu thấy cột State ghi màu xanh `UP` nghĩa là nó đã kết nối và hút dữ liệu thành công. Nếu báo `DOWN`, hãy kiểm tra lại cấu hình ở **Bước 2**.

### 🕵️ Zipkin (Truy vết API - Tuỳ chọn)
- **URL:** [http://localhost:9411](http://localhost:9411)
- **Ghi chú:** Để có dữ liệu đẩy vào đây, bạn phải vào các file `application.properties` của backend đổi `management.tracing.enabled=true`.

---

> [!WARNING]  
> Khi bạn build code lên máy chủ VPS (chạy `docker-compose.prod.yml`), tuyệt đối không chạy lệnh của Bước 3 trên VPS để tránh sập máy chủ vì hết RAM. Dữ liệu trên VPS nên được thu thập bằng hệ thống chuyên biệt khác hoặc để K8s xử lý sau này.
