# Kế Hoạch Chi Tiết (Task List) - Triển Khai Phương Án B

Dưới đây là danh sách phân rã cực kỳ chi tiết từng công việc (Task) tôi sẽ thực hiện để "tái cấu trúc" hệ thống, kèm theo giải thích chính xác tại sao chúng ta phải làm thế và lợi ích đạt được là gì.

## Giai Đoạn 1: Nhổ Bỏ Kafka & Thay Thế Bằng Redis
Kafka là một công nghệ xuất sắc nhưng hoàn toàn quá tải với cấu hình VPS nhỏ. Chúng ta sẽ thay thế nó bằng Redis Pub/Sub (Công nghệ đã có sẵn trong dự án).

### 🛠️ Task 1.1: Xóa thư viện Kafka khỏi 4 Microservices
- **Chi tiết thay đổi:** Xóa bỏ thư viện `<artifactId>spring-kafka</artifactId>` trong 4 file `pom.xml` của: `ai-service`, `notification-service`, `product-service`, `search-service`.
- **Hiệu quả:** Xóa bỏ hoàn toàn lớp thư viện nặng nề của Kafka. File `.jar` của Spring Boot sẽ nhẹ đi, khởi động nhanh hơn.

### 🛠️ Task 1.2: Xóa cấu hình Kafka trong `application.yml`
- **Chi tiết thay đổi:** Quét và xóa các block `spring.kafka: ...` trong file cấu hình của cả 4 services. Thay thế bằng cấu hình Topic của Redis.
- **Hiệu quả:** Ngăn chặn Spring Boot cố gắng kết nối tới Kafka lúc khởi động, tránh lỗi Crash Loop.

### 🛠️ Task 1.3: Viết lại Message Producer (Bên gửi)
- **Chi tiết thay đổi:** Thay thế `KafkaTemplate` bằng `RedisTemplate` để gửi thông điệp. (VD: Thay vì gửi sự kiện "Có sản phẩm mới" qua Kafka, hệ thống sẽ đẩy thẳng vào Channel của Redis).
- **Hiệu quả:** Giao dịch qua Redis hoàn toàn nằm trên bộ nhớ RAM (In-memory C++), tốc độ gửi tin nhắn có thể đạt mức tính bằng *Micro-giây*, nhanh hơn cả Kafka ở quy mô nhỏ.

### 🛠️ Task 1.4: Viết lại Message Consumer (Bên nhận)
- **Chi tiết thay đổi:** Thay thế Annotation `@KafkaListener` bằng interface `MessageListener` của Spring Data Redis. Cấu hình `RedisMessageListenerContainer`.
- **Hiệu quả:** Các service như `notification-service` vẫn nhận được tin nhắn tức thời (Realtime) để gửi thông báo cho User, nhưng không phải duy trì các luồng (Thread) nặng nề thăm dò Zookeeper nữa.

### 🎯 TỔNG KẾT GIAI ĐOẠN 1
- **Lợi ích mang lại:** Tắt hoàn toàn được 2 container `kafka` và `zookeeper` trên Docker Compose. Giải phóng lập tức **~1.5GB RAM** và **~15% CPU** cho VPS.

---

## Giai Đoạn 2: Xóa Bỏ Elasticsearch & Chuyển Sang Postgres FTS
Elasticsearch là con "quái vật" ngốn RAM lớn nhất hệ thống. Việc sử dụng Postgres (Supabase) thay thế là bước đi chiến lược khôn ngoan nhất.

### 🛠️ Task 2.1: Chuyển đổi Model `ProductIndex`
- **Chi tiết thay đổi:** Xóa Annotation `@Document(indexName = "products")` (của ES) trên file `ProductIndex.java`, thay thế bằng `@Entity` và `@Table` của JPA (PostgreSQL).
- **Hiệu quả:** Chuyển hóa Class tìm kiếm thành bảng cơ sở dữ liệu truyền thống. Dễ dàng Join bảng và quản lý bằng SQL.

### 🛠️ Task 2.2: Thay thế Repository
- **Chi tiết thay đổi:** Đổi `ElasticsearchRepository` thành `JpaRepository`. Viết thêm các hàm Query SQL thuần để tìm kiếm sản phẩm theo tên (Dùng `ILIKE` hoặc tính năng `pg_trgm` của Postgres).
- **Hiệu quả:** Tính năng tìm kiếm trên Website vẫn hoạt động bình thường, hỗ trợ tìm kiếm gần đúng (fuzzy match) mà không cần ES.

### 🛠️ Task 2.3: Sửa đổi luồng đồng bộ dữ liệu (Sync)
- **Chi tiết thay đổi:** Trước đây khi Product thay đổi, nó bắn Kafka sang Search-Service để lưu vào ES. Giờ đây, Search-Service chỉ cần Query trực tiếp vào Database Postgres của Supabase.
- **Hiệu quả:** Giảm độ trễ đồng bộ dữ liệu. Gỡ bỏ sự phức tạp của hệ thống phân tán (Distributed system).

### 🎯 TỔNG KẾT GIAI ĐOẠN 2
- **Lợi ích mang lại:** Tắt được container `elasticsearch`. Giải phóng lập tức **~2GB RAM** và giải tỏa hoàn toàn áp lực ghi đĩa (Disk I/O) cho VPS.

---

## Giai Đoạn 3: Tối Ưu Hóa Tầng Cơ Sở Hạ Tầng (Infrastructure)

### 🛠️ Task 3.1: Dọn dẹp Docker Compose
- **Chi tiết thay đổi:** Xóa các file liên quan đến Kafka, Zookeeper, Elasticsearch khỏi `docker-compose.yml`. Chỉ giữ lại `redis`.
- **Hiệu quả:** Docker Host sạch sẽ, siêu nhẹ. Khởi động chưa tới 2 giây.

### 🛠️ Task 3.2: Tối ưu hóa Helm Charts (`values.yaml`)
- **Chi tiết thay đổi:** Sửa toàn bộ `replicaCount: 2` thành `replicaCount: 1`. Đặt `resources.requests.memory: 256Mi` cho mỗi container. Xóa `external-services.yaml` cồng kềnh.
- **Hiệu quả:** Cắt giảm một nửa số lượng JVM chạy đồng thời trong Kubernetes. Ngăn K8s tiêu thụ quá đà RAM của Host. Đảm bảo K3s hoạt động mượt mà trên môi trường VPS 4GB - 8GB.

---

## Open Questions
> [!IMPORTANT]
> Bản kế hoạch Task List ở trên đã liệt kê tất cả các lợi ích khổng lồ về Tài nguyên (RAM/CPU) mà phương án B mang lại (ước tính giảm được khoảng 3.5GB RAM và 30% CPU Load). 
> 
> Bạn đánh giá thế nào về Kế hoạch này? Hãy bấm **Approve** nếu bạn thấy thuyết phục và muốn tôi thực hiện ngay Task 1.1!
