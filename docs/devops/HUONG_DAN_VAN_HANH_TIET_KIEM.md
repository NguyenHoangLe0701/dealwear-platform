# 🛡️ HƯỚNG DẪN VẬN HÀNH TIẾT KIỆM & TỐI ƯU HỆ THỐNG (THIN MODE)

Tài liệu này cung cấp chiến lược vận hành hệ thống DealWear sao cho tốn ít RAM nhất mà vẫn đảm bảo hiệu quả phát triển tính năng và sẵn sàng build lên Kubernetes.

---

## 1. Chiến lược "Chỉ bật cái cần" (On-demand Strategy)

Đừng bật tất cả terminal cùng lúc. Hãy dựa vào tính năng bạn đang phát triển để quyết định:

| Tính năng đang làm | Service cần bật | Hạ tầng (Docker) cần bật |
| :--- | :--- | :--- |
| **Giao diện (Frontend)** | Frontend, Gateway, Product-Service | Redis |
| **Đăng nhập / User** | Auth-Service, User-Service, Gateway | Redis |
| **Affiliate / Shopee** | Affiliate-Service, Gateway | Redis |
| **Gửi Email / Thông báo** | Notification-Service | **Kafka, Zookeeper** |
| **Theo dõi lỗi (Tracing)** | Tất cả Services | **Elasticsearch, Zipkin, Kibana** |

---

## 2. Kiểm toán Docker (Docker Component Audit)

Dựa trên file `docker-compose.yml`, đây là các thành phần bạn có thể **TẮT** để giải phóng ngay ~3GB RAM:

### 🔴 Nên Tắt ngay (Chỉ bật khi cần debug sâu)
*   **Elasticsearch (768MB):** Cực kỳ ngốn RAM. Chỉ dùng để lưu trữ dữ liệu cho Zipkin.
*   **Kibana (512MB):** Giao diện xem log của Elasticsearch. Không cần thiết khi code.
*   **Zipkin (256MB):** Chỉ dùng để xem luồng đi của request giữa các service.
*   **RedisInsight (256MB):** Giao diện quản lý Redis. Có thể dùng CLI thay thế.
*   **Postgres (384MB):** Vì bạn đã dùng **Supabase (Cloud DB)**, hãy tắt Postgres nội bộ này đi.

### 🟡 Chỉ bật khi làm về Email/Thanh toán
*   **Kafka (768MB) & Zookeeper (256MB):** Nếu không làm tính năng gửi mail hay async task, hãy tắt chúng.

### 🟢 Luôn phải bật (Minimal Infra)
*   **Redis:** Cần cho Session và Cache (rất nhẹ, ~50MB).
*   **Nginx:** Nếu bạn muốn truy cập qua domain đẹp.

---

## 3. Giải pháp Tối ưu Hệ thống (System-wide Optimization)

### 🚀 Tối ưu JVM cho Java
Mỗi Microservice Java khi chạy local nên được giới hạn RAM chặt chẽ.
*   **Lệnh chạy tối ưu:**
    ```bash
    mvn spring-boot:run -Dspring-boot.run.jvmArguments="-Xmx256m -Xms256m -XX:+UseSerialGC"
    ```
    * `-Xmx256m`: Giới hạn tối đa 256MB RAM.
    * `-XX:+UseSerialGC`: Sử dụng cơ chế dọn rác đơn giản, tiết kiệm CPU cho máy yếu.

### 🚀 Tắt Eureka & Config Server (Local)
Khi chạy local, Eureka và Config Server tiêu tốn thêm ~800MB RAM.
*   **Giải pháp:** Trong file `application.yml` của các service, cấu hình gọi trực tiếp đến Gateway hoặc IP local thay vì thông qua Discovery Server.

---

## 4. Lộ trình triển khai Kubernetes (K8s) mượt mà

Khi bạn chuyển sang K8s, hãy áp dụng các cấu hình sau trong file Deployment:

1.  **Resource Quotas:** Luôn đặt `limits` cho RAM là 384Mi và CPU là 500m cho mỗi Pod.
2.  **Liveness/Readiness Probes:** Đừng check quá dày (mỗi 30s là đủ) để tránh tốn CPU check health liên tục.
3.  **Horizontal Pod Autoscaler (HPA):** Chỉ bật cho các service quan trọng như `Gateway` và `Product-Service`.
4.  **Shared Database:** Tiếp tục dùng Supabase hoặc 1 DB duy nhất cho tất cả service để tiết kiệm tài nguyên database.

---

## 5. Cách thực hiện ngay bây giờ

1.  Dừng toàn bộ Docker: `docker-compose down`.
2.  Chỉ bật Redis: `docker-compose up -d redis`.
3.  Chạy các service Java bằng tham số `-Xmx256m`.
4.  Sử dụng file `.wslconfig` (như đã hướng dẫn ở trên) để giới hạn RAM cho Docker.

> [!TIP]
> Việc tối ưu RAM là chìa khóa để bạn có thể vừa code vừa chạy K8s trên cùng một máy tính. Hãy ưu tiên **giới hạn RAM cho JVM** đầu tiên.
