# 👥 BẢNG PHÂN CÔNG NHIỆM VỤ SPRINT (HOÀN THIỆN MICROSERVICES)

Để đẩy nhanh tiến độ và tránh giẫm chân lên nhau (conflict code), công việc được chia song song cho 3 thành viên: **Hoàng Lê**, **Tuấn Anh**, và **Duy Cường** dựa trên các Domain (khu vực) độc lập. 

*Thời gian dự kiến hoàn thành cho toàn bộ team: **3 - 4 Ngày** (nhanh hơn gấp đôi so với làm tuần tự).*

---

## 👨‍💻 1. Hoàng Lê (Role: DevOps & Infrastructure Lead)
**Khu vực chịu trách nhiệm:** Quản lý hạ tầng chung, Cấu hình tập trung và Triển khai.

- [ ] **Task 1: Spring Cloud Config Server**
  - Xây dựng Config Server, tạo thư mục/Git Repo chứa toàn bộ file `application.yml` của các service.
  - Cấu hình cho Gateway, Auth, User, Product... trỏ về Config Server lúc khởi động.
- [ ] **Task 2: Containerization & Tối ưu Docker**
  - Refactor `docker-compose.yml`: Giới hạn tài nguyên (RAM < 512MB, CPU limit) cho mỗi container.
  - Viết lại `Dockerfile` sử dụng Multi-stage build (dùng JRE thay vì JDK) để giảm dung lượng image.
- [ ] **Task 3: Database Versioning (Flyway/Liquibase)**
  - Tích hợp Flyway hoặc Liquibase vào quy trình startup để quản lý tự động các script tạo bảng/sửa bảng (tránh việc sửa tay trên DB production).
- [ ] **Task 4: CI/CD & Stress Testing**
  - Rà soát GitHub Actions đảm bảo tự động build/test khi push code.
  - Dùng Locust (Python) bắn tải thử vào Gateway để đo sức chịu đựng.

---

## 👨‍💻 2. Tuấn Anh (Role: Gateway, Security & Observability)
**Khu vực chịu trách nhiệm:** Cổng kết nối, Bảo mật, Truy vết lỗi và Giám sát.

- [ ] **Task 1: API Gateway & Resilience4j**
  - Viết Fallback Message cho toàn bộ các route (trả về lỗi JSON tử tế khi service con chết).
  - Cấu hình Circuit Breaker và Rate Limiter để chống Spam/DDoS.
- [ ] **Task 2: Bảo mật & Supabase RLS**
  - Bật cấu hình Row Level Security (RLS) trên giao diện Supabase cho tất cả các bảng.
  - Đảm bảo luồng xác thực JWT truyền từ Gateway xuống các downstream service (User, Product) thông suốt.
- [ ] **Task 3: Distributed Tracing (Truy vết lỗi phân tán)**
  - Tích hợp Micrometer + Zipkin vào Gateway và tất cả các services.
  - Dựng container Zipkin và check giao diện UI đảm bảo TraceID hoạt động khi có request.
- [ ] **Task 4: Eureka Client (Phase 1)**
  - Tích hợp và cấu hình Eureka Client cho `user-service` và `notification-service`.

---

## 👨‍💻 3. Duy Cường (Role: Business Logic, Caching & Monitoring)
**Khu vực chịu trách nhiệm:** Tối ưu hóa các Service nghiệp vụ và Hệ thống đo lường số liệu.

- [ ] **Task 1: Redis Caching cho Product Service**
  - Cài đặt Redis (qua Docker) và tích hợp Spring Boot Data Redis.
  - Áp dụng Cache (`@Cacheable`) cho các API GET danh sách sản phẩm hoặc chi tiết sản phẩm.
- [ ] **Task 2: Monitoring (Giám sát chỉ số phần cứng/phần mềm)**
  - Mở Actuator Endpoints (`/actuator/prometheus`) trên tất cả các services.
  - Cấu hình Prometheus đi cào dữ liệu (scrape) và dựng Grafana Dashboard để vẽ biểu đồ RAM/CPU/Request.
- [ ] **Task 3: Eureka Client (Phase 2)**
  - Tích hợp và cấu hình Eureka Client cho `product-service` và `affiliate-service`.
- [ ] **Task 4: Xử lý Bug API (nếu có)**
  - Rà soát lại Swagger/Postman cho toàn bộ các API thuộc Product và Affiliate, viết test case cơ bản.

---

## 🔄 Quy trình làm việc nhóm hằng ngày (Daily Sync)
Để hệ thống trơn tru và không bị lỗi khi gộp code:
1. **Sáng (15 phút):** Cả team họp nhanh (Daily Scrum) báo cáo hôm qua làm gì, hôm nay làm gì, có ai đang bị block bởi người khác không.
2. **Quy tắc Git:** Tuyệt đối **không** code trực tiếp trên nhánh `main`. 
   - Hoàng Lê dùng nhánh `feature/infra-config`
   - Tuấn Anh dùng nhánh `feature/gateway-observability`
   - Duy Cường dùng nhánh `feature/caching-monitoring`
3. **Tích hợp liên tục:** Chiều mỗi ngày tạo Pull Request (PR) để review chéo và merge vào `main`.

> *Bằng cách chia việc theo Domain thế này, mỗi bạn có thể tự khởi chạy Service của mình kèm các hạ tầng liên quan mà không phải chờ đợi code của nhau!*
