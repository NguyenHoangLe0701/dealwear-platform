# Kế Hoạch Clean Code & Tối Ưu Hóa Hiệu Năng Mã Nguồn

Tài liệu này đóng vai trò là một chiến lược toàn diện nhằm dọn dẹp mã nguồn (Clean Code) và tối ưu hóa hiệu năng cho dự án `dealwear-platform`, dựa trên các Best Practices hiện đại dành cho hệ thống Microservices.

## 1. Dọn Dẹp Mã Nguồn Bị Trùng Lặp và Thừa Thãi (Redundancy Removal)

Như đã phân tích ở phần K8s, dự án đang chứa nhiều folder và thư viện không cần thiết, làm phình to mã nguồn, tốn thời gian CI/CD và làm hệ thống chậm chạp một cách không đáng có.

### 1.1. Xóa Bỏ Các Folder Infrastructure & Service Thừa
- **Xóa Folder `infrastructure/discovery-server` & `infrastructure/config-server`:** Không cần thiết khi triển khai trên Kubernetes.
- **Xóa Folder `service/config-server`:** Xóa toàn bộ project này.
- **Lý do:** Những module này đang bắt hệ thống phải sinh thêm JVM (máy ảo Java), tốn thêm thời gian khởi động, tiêu tốn RAM (mỗi service rác này ngốn ít nhất 300-500MB RAM), và cản trở việc scale tự động (auto-scaling) của K8s.

### 1.2. Loại Bỏ Các Dependencies Thừa Khỏi Các Microservices
- Duyệt qua toàn bộ file `pom.xml` của các dịch vụ (ví dụ: `product-service`, `user-service`, `auth-service`...).
- **Gỡ bỏ:**
  - `spring-cloud-starter-netflix-eureka-client`
  - `spring-cloud-starter-config`
- **Kết quả mong đợi:** Mã nguồn sạch sẽ hơn, kích thước tệp JAR giảm xuống, giảm thiểu Dependency Hell, và tốc độ khởi động Spring Boot Boot (Startup Time) sẽ nhanh hơn ít nhất 30-40%.

---

## 2. Chiến Lược Tối Ưu Hóa Mã Nguồn Mức Độ Application (Code-Level)

### 2.1. Centralized Dependency Management (Quản lý thư viện tập trung)
- Hiện tại các microservices có thể đang định nghĩa riêng lẻ phiên bản (version) của từng thư viện trong file `pom.xml` của chúng.
- **Giải pháp:** Sử dụng `<dependencyManagement>` ở `pom.xml` gốc (root) để định nghĩa cứng phiên bản cho các thư viện (VD: Spring Boot, Lombok, Postgres Driver). Các module con chỉ cần gọi thẻ `<dependency>` mà không cần kèm `<version>`.
- **Lợi ích:** Đảm bảo tính đồng nhất tuyệt đối, tránh lỗi xung đột phiên bản giữa các microservices.

### 2.2. Giao Tiếp Giữa Các Dịch Vụ (Inter-Service Communication)
- Xóa bỏ việc sử dụng Netflix Ribbon hoặc Eureka Client cho Load Balancing.
- Nếu dự án đang sử dụng `@LoadBalanced RestTemplate` hoặc FeignClient kết hợp Eureka, hãy chuyển sang:
  - Cấu hình URL của FeignClient trỏ thẳng tới Tên Service (DNS Name) của Kubernetes.
  - Ví dụ: `@FeignClient(name = "product-service", url = "http://product-service:8080")`

### 2.3. Quản Lý Connection Pool & Caching (Tối ưu truy xuất dữ liệu)
- Cấu hình lại HikariCP (Connection Pool của Spring Boot) trong các `ConfigMap`. Tránh tình trạng mở quá nhiều connection đến database gây treo Database, hoặc quá ít gây nghẽn cổ chai (Bottleneck) ở ứng dụng.
- Đẩy mạnh việc ứng dụng Redis Caching cho các dữ liệu ít thay đổi nhưng được đọc nhiều (VD: cấu hình chiến dịch, thông tin cơ bản của product).

### 2.4. Logging & Tracing Tối Ưu
- Hệ thống đang dùng Micrometer Tracing và Zipkin (theo pom.xml). Cần đảm bảo rằng các log không in ra console (`System.out.println`) ở Production mà được gom qua Logger chuẩn (SLF4J).
- Chuyển định dạng Log sang JSON để các công cụ gom log (như ELK stack / Fluentd trên K8s) có thể dễ dàng parse và phân tích, thay vì in text tự do gây tốn tài nguyên parse text.

---

## 3. Tóm Tắt Action Items Cho Developer

1. **Delete:** Xóa ngay lập tức các folder `config-server` và `discovery-server`.
2. **Refactor POM:** Chỉnh sửa file pom.xml gốc và các pom con để loại bỏ thư viện Eureka/Config, chuẩn hóa Dependency Management.
3. **Refactor Code:** Tìm kiếm và xóa tất cả các Annotation `@EnableEurekaClient`, `@EnableConfigServer` trong mã nguồn Java.
4. **Update Application Properties:** Xóa các cấu hình liên quan đến kết nối Eureka và Config Server, chuyển sang đọc biến môi trường K8s truyền vào.
