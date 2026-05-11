# DealWear Platform: Production-Ready Architecture & Database Blueprint

Tài liệu này phân tích chi tiết hiện trạng hệ thống DealWear và lộ trình xây dựng kiến trúc đạt chuẩn **Production** (sẵn sàng cho môi trường thực tế, chịu tải cao và bảo mật).

---

## 1. Phân Tích Hiện Trạng (System Scan)

### Ưu điểm:
- **Kiến trúc Microservices**: Đã phân tách các service (Auth, User, Product, Notification).
- **Hạ tầng sẵn có**: Đã có Docker, K8s, Kafka, Redis.
- **Database**: Sử dụng Supabase (Postgres) là lựa chọn hiện đại, hỗ trợ tốt cho cloud.
- **Quản lý Database**: Đã bắt đầu sử dụng Flyway để quản lý version schema.

### Điểm cần cải thiện để lên Production:
- **Database Isolation**: Hiện tại các service có vẻ đang dùng chung một DB hoặc chưa có chiến lược tách biệt rõ ràng.
- **Security**: Cần quản lý Secret tập trung (không để password trong env file).
- **Resilience**: Cần cơ chế Circuit Breaker mạnh mẽ hơn để tránh lỗi lan truyền.
- **Observability**: Chưa thấy hệ thống Monitoring (Prometheus) và Logging tập trung (ELK).

---

## 2. Chiến Lược Database Chuẩn Production

### A. Database Per Service (Cô lập dữ liệu)
Trong Microservices, mỗi service **phải** có database riêng (hoặc ít nhất là Schema riêng) để đảm bảo:
- Một service lỗi DB không kéo theo cả hệ thống.
- Các service có thể scale DB độc lập.

**Triển khai:**
- `auth-service` -> schema `auth_db`
- `user-service` -> schema `user_db`
- `product-service` -> schema `product_db`
- Sử dụng **Flyway** cho tất cả các service để quản lý thay đổi schema đồng bộ.

### B. Tối ưu Connection Pooling (HikariCP)
Hiện tại bạn đang set `maximum-pool-size=2`. Đây là mức cực kỳ thấp, chỉ dùng cho dev.
**Production Tuning:**
```properties
# Dựa trên tài nguyên server (ví dụ 1 CPU, 2GB RAM)
spring.datasource.hikari.maximum-pool-size=10
spring.datasource.hikari.minimum-idle=5
spring.datasource.hikari.idle-timeout=30000
spring.datasource.hikari.max-lifetime=1800000
```

### C. Backup & High Availability
- **Supabase**: Bật chế độ **Point-in-Time Recovery (PITR)** để có thể khôi phục dữ liệu tại bất kỳ thời điểm nào.
- **Replication**: Sử dụng Read Replicas cho `product-service` (nhiều lượt đọc) để giảm tải cho DB chính.

---

## 3. Kiến Trúc Hệ Thống (Infrastructure Blueprint)

### A. Kubernetes (K8s) Production Setup
Cần bổ sung các thành phần sau vào thư mục `infrastructure/k8s`:
1. **Ingress Controller**: Sử dụng Nginx Ingress để quản lý SSL/TLS và domain.
2. **Horizontal Pod Autoscaler (HPA)**: Tự động tăng số lượng Pod khi CPU/RAM cao.
3. **Resource Limits**: Thiết lập giới hạn tài nguyên cho từng Pod để tránh lỗi "Noisy Neighbor".

### B. Bảo Mật (Security Hardening)
1. **Secret Management**: Sử dụng **HashiCorp Vault** hoặc **Kubernetes Secrets** thay vì biến môi trường thông thường.
2. **API Security**: 
   - Triển khai **Rate Limiting** ở Gateway (sử dụng Redis) để chống DDOS.
   - Bật **Row Level Security (RLS)** trên Supabase để bảo vệ dữ liệu ở tầng DB.

### C. Giám Sát & Vận Hành (Observability)
Build chuẩn Production cần có bộ "kiềng 3 chân":
1. **Logging**: ELK Stack (Elasticsearch, Logstash, Kibana) hoặc EFK (Fluentd).
2. **Metrics**: Prometheus & Grafana để theo dõi biểu đồ CPU, RAM, Request Rate.
3. **Tracing**: Spring Cloud Sleuth (Micrometer Tracing) + Zipkin để theo dõi hành trình của một request đi qua các microservices.

---

## 4. Lộ Trình Triển Khai (Implementation Roadmap)

| Giai đoạn | Công việc trọng tâm | Mục tiêu |
| :--- | :--- | :--- |
| **Giai đoạn 1** | Hoàn thiện Flyway cho tất cả service, tách riêng Schema DB. | Độc lập dữ liệu. |
| **Giai đoạn 2** | Triển khai Redis Cache & Rate Limiting tại Gateway. | Tăng tốc độ và bảo mật. |
| **Giai đoạn 3** | Cấu hình K8s HPA và Ingress SSL. | Sẵn sàng Scale và HTTPS. |
| **Giai đoạn 4** | Tích hợp Grafana & ELK Stack. | Kiểm soát hệ thống 24/7. |

---

## 5. Đề Xuất Cải Thiện Mã Nguồn (Action Items)

1. **Update ID Strategy**: Chuyển sang dùng `TSID` (Time-Sorted Unique Identifier) thay cho `BIGINT` tự tăng hoặc `UUID` để tối ưu hiệu năng index và bảo mật định danh.
2. **External Configuration**: Chuyển toàn bộ config nhạy cảm sang **Spring Cloud Config Server** lấy từ một Repo Git riêng biệt và được mã hóa.
3. **Health Checks**: Cấu hình `Liveness` và `Readiness` probes trong K8s để hệ thống tự phục hồi khi có service treo.

---
*Tài liệu này cung cấp cái nhìn tổng quan. Nếu bạn cần đi sâu vào cấu hình chi tiết cho từng mục (ví dụ file YAML cho K8s hay Config Prometheus), hãy cho tôi biết.*
