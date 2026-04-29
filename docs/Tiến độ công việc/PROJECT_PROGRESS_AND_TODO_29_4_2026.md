# 📋 PROJECT PROGRESS & TODO LIST - DEALWEAR PLATFORM

Tài liệu này tổng hợp toàn bộ trạng thái hệ thống, các công nghệ đã triển khai và các hạng mục cần thực hiện để đạt chuẩn Microservices chuyên nghiệp.

---

## 📊 TIẾN ĐỘ NGÀY HÔM NAY (29/04/2026)
**Tổng thể hệ thống: ~70% hoàn thiện bộ khung chuyên nghiệp.**

### 1. Hạ tầng cốt lõi (Infrastructure)
| Công nghệ | Chức năng | Trạng thái | Tiến độ | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| **Discovery Server** | Quản lý định danh service (Eureka) | ✅ Hoàn thành | 100% | Đã tạo và cấu hình xong. |
| **Config Server** | Quản lý cấu hình tập trung | 🟡 Đang chạy | 80% | Cần đồng bộ hơn với Eureka. |
| **API Gateway** | Chốt chặn request, Routing | 🔵 Đang nâng cấp | 85% | Đã chuyển sang gọi qua tên service (lb://). |
| **Docker & Compose** | Đóng gói và chạy hệ thống | 🟡 Đang chạy | 90% | Đã có bộ khung infra (MySQL, Redis, Kafka...). |
| **CI/CD Pipeline** | Tự động Build & Test (GitHub Actions) | ✅ Hoàn thành | 100% | Đã có pipeline cho cả Front & Back. |

### 2. Công nghệ chuyên nghiệp (Advanced Technologies)
| Công nghệ | Chức năng | Trạng thái | Tiến độ | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| **Resilience4j** | Circuit Breaker (Chống sập dây chuyền) | 🔵 Đang triển khai | 50% | Đã tích hợp cho Gateway & User-service. |
| **Micrometer + Zipkin**| Distributed Tracing (Truy vết lỗi) | 🔴 Chưa bắt đầu | 0% | Hạng mục ưu tiên tiếp theo. |
| **Loki + Grafana** | Quản lý Log & Monitoring tập trung | 🔴 Chưa bắt đầu | 10% | Đã có Prometheus cơ bản. |
| **Flyway/Liquibase** | Quản lý phiên bản Database | 🔴 Chưa bắt đầu | 0% | Cần thiết để tránh lỗi DB production. |

### 3. Nghiệp vụ Services (Business logic)
| Service | Trạng thái tích hợp Eureka | Trạng thái Bảo mật (Auth) | Tiến độ |
| :--- | :--- | :--- | :--- |
| **Auth Service** | ✅ Đã tích hợp | ✅ Bcrypt + JWT (Chuẩn) | 95% |
| **User Service** | 🔴 Chưa tích hợp | ✅ DTO bảo mật | 70% |
| **Product Service** | 🔴 Chưa tích hợp | 🟡 Cần check RLS | 60% |
| **Notification Service**| 🔴 Chưa tích hợp | 🟡 Đang xử lý | 50% |
| **Affiliate Service** | 🔴 Chưa tích hợp | 🟡 Đang xử lý | 40% |

---

## 📝 DANH SÁCH CẦN LÀM (TODO LIST)

### 🛠️ Việc cần làm ngay (Priority: High)
1.  **Tích hợp Eureka Client** cho toàn bộ các service còn lại (`user`, `product`, `notification`, `affiliate`).
2.  **Bật RLS trên Supabase Dashboard** cho toàn bộ các bảng (để tránh email cảnh báo bảo mật).
3.  **Cấu hình Tracing (Zipkin)**: Thêm dependency vào file POM gốc để tất cả service đều có TraceID.

### 🚀 Nâng cấp chuyên nghiệp (Priority: Medium)
1.  **Viết Fallback Message** cho tất cả các service khác trong Gateway (như đã làm với `user-service`).
2.  **Thiết lập Grafana Dashboard**: Kết nối dữ liệu từ Prometheus để vẽ biểu đồ giám sát RAM/CPU thực tế.
3.  **Cấu hình Spring Cloud Config**: Đưa toàn bộ file `application.properties` của các service lên một Git Repo cấu hình riêng hoặc thư mục `configs` chung.

### 🛡️ Bảo mật & Tối ưu (Priority: Low)
1.  **Giới hạn RAM cho Docker Containers**: Cấu hình file `docker-compose.yml` để không service nào ăn quá 512MB RAM.
2.  **Tối ưu Redis Cache**: Áp dụng cache cho các API lấy danh sách sản phẩm ở `product-service`.

---
*Cập nhật lần cuối: 21:15 - 29/04/2026 bởi Antigravity AI.*
