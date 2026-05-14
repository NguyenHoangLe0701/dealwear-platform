# 🚀 CHIẾN LƯỢC TỐI ƯU TÀI NGUYÊN & LOẠI BỎ CÔNG NGHỆ CHỒNG CHÉO

Tài liệu này phân tích các thành phần đang gây lãng phí tài nguyên (RAM/CPU) trong hệ thống DealWear và đề xuất phương án tinh gọn để hệ thống chạy mượt mà hơn trên máy Local và VPS rẻ tiền.

---

## 1. Loại bỏ Discovery Server (Eureka)
**Trạng thái hiện tại:** Đang chạy một Microservice riêng biệt chỉ để quản lý danh sách các Service khác.

- **Công dụng hiện tại:** Giúp các Service biết địa chỉ IP của nhau để gọi API.
- **Tại sao dư thừa:** Khi chạy trên Kubernetes (K8s), K8s đã có sẵn **K8s Service & CoreDNS**. Bạn có thể gọi `http://auth-service` và K8s sẽ tự động tìm đúng IP mà không cần Eureka.
- **Lợi ích khi loại bỏ:**
    - Tiết kiệm **~400MB RAM**.
    - Giảm độ phức tạp khi khởi động (Không cần đợi Discovery Server "Healthy" mới chạy được các service khác).
- **Phương án thay thế:** Sử dụng **Kubernetes Native Service Discovery**.

## 2. Loại bỏ ZooKeeper (Nâng cấp Kafka KRaft)
**Trạng thái hiện tại:** Chạy 1 container ZooKeeper để quản lý trạng thái cho Kafka.

- **Công dụng hiện tại:** Lưu trữ metadata và quản lý các Broker trong cụm Kafka.
- **Tại sao dư thừa:** Các phiên bản Kafka mới đã hỗ trợ chế độ **KRaft (Kafka Raft)**, cho phép Kafka tự quản lý mà không cần ZooKeeper.
- **Lợi ích khi loại bỏ:**
    - Tiết kiệm **~256MB RAM**.
    - Giảm bớt 1 container trong hệ thống, giúp file Docker Compose / Helm Chart gọn hơn.
- **Phương án thay thế:** Cấu hình Kafka chạy ở chế độ **KRaft Mode**.

## 3. Thay thế Elasticsearch bằng Postgres Full-Text Search
**Trạng thái hiện tại:** Chạy cụm Elasticsearch để phục vụ tìm kiếm sản phẩm và lưu trữ Tracing (Zipkin).

- **Công dụng hiện tại:** Tìm kiếm nâng cao và lưu trữ dữ liệu log/trace lớn.
- **Tại sao dư thừa:** Với quy mô dự án hiện tại, **PostgreSQL** hoàn toàn có thể xử lý tốt việc tìm kiếm bằng tính năng `Full-Text Search`. 
- **Lợi ích khi loại bỏ:**
    - Tiết kiệm **~800MB - 1GB RAM** (Elasticsearch là thành phần ngốn tài nguyên nhất).
    - Giảm bớt gánh nặng bảo trì cụm dữ liệu phức tạp.
- **Phương án thay thế:** Tận dụng Postgres có sẵn và chuyển Zipkin sang lưu trữ trong DB hoặc In-memory.

## 4. Chuyển từ Config Server sang K8s ConfigMaps
**Trạng thái hiện tại:** Chạy 1 Microservice để đọc cấu hình từ GitHub/File.

- **Công dụng hiện tại:** Quản lý tập trung file `application.yml` cho tất cả các service.
- **Tại sao dư thừa:** Kubernetes có **ConfigMaps** và **Secrets** làm việc này rất tốt, lại còn được tích hợp sâu vào hệ thống.
- **Lợi ích khi loại bỏ:**
    - Tiết kiệm **~384MB RAM**.
    - Cấu hình được cập nhật trực tiếp qua lệnh `kubectl` hoặc ArgoCD.
- **Phương án thay thế:** Chuyển các file cấu hình vào **Helm Values** và **ConfigMaps**.

---

## 📉 TỔNG KẾT TÀI NGUYÊN TIẾT KIỆM ĐƯỢC

| Thành phần | RAM tiết kiệm | Độ ưu tiên |
| :--- | :--- | :--- |
| **Discovery Server** | 400 MB | ⭐⭐⭐⭐⭐ (Cao nhất) |
| **ZooKeeper** | 256 MB | ⭐⭐⭐⭐ (Nên làm) |
| **Config Server** | 384 MB | ⭐⭐⭐ (Cân nhắc) |
| **Elasticsearch** | 800 MB+ | ⭐⭐ (Tùy nhu cầu Search) |

**=> Tổng cộng có thể giải phóng tối đa: ~1.8 GB RAM.**

---
*Tài liệu được biên soạn bởi Antigravity AI - Hỗ trợ tối ưu hệ thống DealWear.*
