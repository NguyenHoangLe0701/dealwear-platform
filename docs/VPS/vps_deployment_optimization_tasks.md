# Kế Hoạch Tối Ưu Hóa & Triển Khai Lên VPS (Low-Resource)

Mục tiêu: Cắt giảm tối đa lượng RAM và CPU tiêu thụ của hệ thống DealWear để có thể chạy mượt mà trên các VPS giá rẻ (2GB - 4GB RAM). Việc này đòi hỏi chúng ta phải nhổ bỏ các công nghệ hạng nặng (Kafka, Elasticsearch) và thay thế bằng các công nghệ gọn nhẹ hơn đã có sẵn trong dự án (Redis, PostgreSQL).

## Tóm tắt Hiện trạng & Mục tiêu

| Thành phần | Hiện trạng (Local/Dev) | Giải pháp tối ưu cho VPS | Lợi ích |
| :--- | :--- | :--- | :--- |
| **Message Broker** | Dùng Kafka + Zookeeper (~460MB RAM) | Chuyển sang **Redis Pub/Sub** (Sẵn có, cực nhẹ) | Tiết kiệm ~460MB RAM |
| **Tìm kiếm (Search)** | Dùng Elasticsearch (~750MB RAM) | Chuyển sang **PostgreSQL FTS / ILIKE** | Tiết kiệm ~750MB RAM |
| **Tracing** | Dùng Zipkin (~220MB RAM) | **Tắt Zipkin** trên production VPS | Tiết kiệm ~220MB RAM |
| **Microservices** | Chạy 2-3 replicas, không giới hạn RAM | Chạy **1 replica**, Limit cứng RAM 256MB/service | Tránh VPS bị Crash/OOM |
| **Database** | Chạy local Postgres container | Trỏ thẳng lên **Supabase Cloud** | Tiết kiệm ~50MB RAM, giảm Disk I/O |

---

## Danh Sách Công Việc (Task List) Chi Tiết

### Giai đoạn 1: Loại bỏ Kafka & Thay bằng Redis Pub/Sub
*Hệ thống Message Broker Kafka là nguyên nhân chính gây nặng máy. Redis Pub/Sub hoàn toàn đủ sức gánh vác việc giao tiếp nội bộ cho hệ thống vừa và nhỏ.*

- [x] **Task 1.1:** Xóa dependency `spring-kafka` trong `pom.xml` của các service: `product-service`, `notification-service`, `affiliate-service`, `auth-service`.
- [x] **Task 1.2:** Dọn dẹp file `application.yml` / `application.properties` ở tất cả các service. Xóa sạch các block cấu hình liên quan đến `spring.kafka`.
- [x] **Task 1.3:** Viết lại Producer: Đổi code gửi sự kiện (ví dụ: tạo sản phẩm mới, gửi email thông báo) từ việc dùng `KafkaTemplate` sang dùng `RedisTemplate.convertAndSend()`.
- [x] **Task 1.4:** Viết lại Consumer: Đổi code nhận sự kiện từ `@KafkaListener` sang cấu hình `RedisMessageListenerContainer` và `MessageListenerAdapter`.

### Giai đoạn 2: Loại bỏ Elasticsearch & Dùng PostgreSQL Search
*Elasticsearch là một công cụ Search Engine xuất sắc nhưng ngốn RAM khủng khiếp. Ta sẽ dùng PostgreSQL để thay thế.*

- [x] **Task 2.1:** Gỡ bỏ các annotation `@Document`, `@Field` của Elasticsearch trong các class Model/Entity (ví dụ: `ProductIndex`). Thay bằng chuẩn `@Entity` của JPA.
- [x] **Task 2.2:** Đổi các class Repository từ việc extends `ElasticsearchRepository` sang `JpaRepository`.
- [x] **Task 2.3:** Viết lại các hàm tìm kiếm. Sử dụng `@Query` thuần SQL với toán tử `ILIKE` hoặc `pg_trgm` của PostgreSQL để hỗ trợ tìm kiếm gần đúng (fuzzy search).
- [x] **Task 2.4:** Xóa bỏ hoàn toàn code đồng bộ dữ liệu rườm rà (từ DB chính sang Elasticsearch). Giờ đây chỉ cần Query trực tiếp vào DB chính (Supabase).

### Giai đoạn 3: Dọn Dẹp Cơ Sở Hạ Tầng (Docker & Kubernetes)
*Làm sạch file cấu hình để khi đem lên VPS không bị tự động khởi tạo các dịch vụ thừa thãi.*

- [x] **Task 3.1:** Cập nhật `docker-compose.yml`: Xóa hoàn toàn các container `kafka`, `zookeeper`, `elasticsearch`, `zipkin`, `postgres-db`. Chỉ giữ lại duy nhất container `redis-cache`.
- [x] **Task 3.2:** Tối ưu hóa file triển khai (Kubernetes / K3s Manifests hoặc Helm Charts):
  - [x] Chỉnh `replicaCount: 1` cho tất cả các Microservices.
  - [x] Thêm block `resources.limits.memory: "256Mi"` (hoặc 300Mi) cho mọi container Java để tránh tràn RAM VPS.

### Giai đoạn 4: Hoàn thiện quy trình Build & Đẩy lên VPS
*Đóng gói lại toàn bộ ứng dụng siêu nhẹ để sẵn sàng deploy.*

- [x] **Task 4.1:** Đảm bảo toàn bộ các Microservices có `Dockerfile` được tối ưu hóa (dùng Multi-stage build, dùng image JRE nhẹ như `eclipse-temurin:21-jre-alpine`).
- [x] **Task 4.2:** Viết script build tự động (hoặc dùng GitHub Actions) để Build Docker Image và Push lên Docker Hub.
- [x] **Task 4.3:** Lên VPS, kéo (Pull) các Image về và khởi chạy.

---

## Đề xuất triển khai
Để an toàn và không gây lỗi sập hàng loạt, tôi đề xuất chúng ta **thực hiện Giai đoạn 1 trước tiên**. 
Chúng ta sẽ nhổ bỏ Kafka ở từng Service một, bắt đầu từ `notification-service` và thay bằng Redis, sau đó test kĩ xem luồng thông báo gửi đi có hoạt động bình thường không rồi mới làm tiếp.
