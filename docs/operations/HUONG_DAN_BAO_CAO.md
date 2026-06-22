# 📘 Hướng Dẫn Làm Báo Cáo Môn: Bảo Trì Phần Mềm

Tài liệu này cung cấp kịch bản chi tiết và danh sách các minh chứng (hình ảnh, biểu đồ) bạn cần đưa vào Báo cáo môn **Bảo Trì Phần Mềm** để đạt điểm tối đa.

## 1. Kiến trúc Bảo trì & Vận hành (Observability Architecture)
*Trong báo cáo, hãy trình bày hệ thống của bạn áp dụng mô hình "Observability" chuẩn microservices doanh nghiệp, bao gồm 3 trụ cột (Three Pillars of Observability):*
1. **Metrics (Đo lường):** Prometheus + Grafana + Spring Boot Actuator.
2. **Tracing (Truy vết):** Micrometer + Zipkin.
3. **Logging (Nhật ký):** Logback + Promtail + Loki + Grafana.

---

## 2. Kịch bản lấy minh chứng (Hình ảnh chụp màn hình)

### 📸 Hình 1: Quy trình tự động hóa CI/CD (GitHub Actions)
- **Hành động:** Push code lên nhánh `main` hoặc `develop`. Mở tab **Actions** trên GitHub.
- **Nơi lấy ảnh:** Chụp toàn cảnh quy trình Workflow đang chạy (Các Node: `Backend Build & Test`, `Frontend Build`, `Docker Build` đều tích xanh).
- **Câu thuyết minh:** *"Hệ thống áp dụng CI/CD Pipeline. Mỗi khi có thay đổi mã nguồn, hệ thống tự động kiểm thử (Unit Test), phân tích mã tĩnh, và đóng gói Docker Image nhằm đảm bảo mã nguồn mới không làm vỡ các tính năng hiện tại, giúp quá trình bảo trì diễn ra an toàn và liên tục."*

### 📸 Hình 2: Phân tích chất lượng mã nguồn (SonarQube)
- **Hành động:** Chạy SonarQube quét dự án.
- **Nơi lấy ảnh:** Giao diện trang chủ dự án trên SonarQube (hiển thị số Bugs, Code Smells, Coverage, Duplications).
- **Câu thuyết minh:** *"Sử dụng công cụ SonarQube để phân tích tĩnh mã nguồn, phát hiện sớm các đoạn code 'bốc mùi' (code smell) và nợ kỹ thuật (technical debt), giúp team bảo trì tái cấu trúc (refactor) kịp thời."*

### 📸 Hình 3: Theo dõi sức khỏe hệ thống (Health Check)
- **Hành động:** Bật hệ thống lên, vào trình duyệt gọi API `http://localhost:8081/api/actuator/health` (User Service). Hoặc có thể dùng Postman.
- **Nơi lấy ảnh:** Trình duyệt hiển thị chuỗi JSON: `{"status": "UP", "components": {"db": {"status": "UP"}, "diskSpace": {"status": "UP"}}}`.
- **Câu thuyết minh:** *"Tích hợp Spring Boot Actuator để công khai các endpoint sức khỏe. API Gateway và các hệ thống điều phối (như Kubernetes/Docker Compose) có thể dùng API này để tự động ping biết service nào đang chết để cảnh báo."*

### 📸 Hình 4: Giám sát toàn diện (Grafana & Prometheus)
- **Hành động:** Chạy công cụ giả lập tải (Chạy Runner trên Postman hoặc JMeter) bắn khoảng 1000 request vào hệ thống.
- **Nơi lấy ảnh:** Mở Dashboard `premium-monitoring.json` trên Grafana (`http://localhost:3000`). Chụp biểu đồ CPU, RAM đang tăng lên và đồ thị tổng số HTTP Requests nhảy múa.
- **Câu thuyết minh:** *"Prometheus liên tục thu thập dữ liệu (scrape metrics) từ các service. Grafana trực quan hóa thành các biểu đồ theo thời gian thực. Admin hệ thống có thể nhìn vào đây để đưa ra quyết định scale (tăng tài nguyên) khi hệ thống có dấu hiệu quá tải."*

### 📸 Hình 5: Truy vết phân tán (Distributed Tracing - Zipkin)
- **Hành động:** Thực hiện 1 luồng API gọi chéo qua nhiều microservices. Mở Zipkin (`http://localhost:9411`).
- **Nơi lấy ảnh:** Chụp biểu đồ hình thác nước (Waterfall chart) của 1 request có chứa Span ID/Trace ID rõ ràng.
- **Câu thuyết minh:** *"Sử dụng Micrometer Tracing và Zipkin để truy vết luồng đi của 1 request qua nhiều microservices. Nếu có sự cố (lỗi 500) hoặc hệ thống chậm, admin lập tức xác định được service nào đang phản hồi lâu nhất (bottleneck)."*

### 📸 Hình 6: Log tập trung (Centralized Logging - Loki)
- **Hành động:** Lấy 1 chuỗi `traceId` từ Zipkin ở bước trên. Mở Grafana, vào tab **Explore**, chọn Datasource là **Loki**.
- **Nơi lấy ảnh:** Gõ câu query tìm kiếm log theo `traceId` đó. Chụp màn hình kết quả hiển thị log từ nhiều service gom về 1 chỗ.
- **Câu thuyết minh:** *"Thay vì phải remote SSH vào từng server để đọc file log riêng lẻ, hệ thống gom toàn bộ log bằng Promtail và đẩy về Loki. Bằng cách tìm kiếm theo TraceID, người bảo trì có thể đọc liền mạch toàn bộ vòng đời của 1 request."*

### 📸 Hình 7: Cơ chế Sao lưu Dữ liệu (Database Backup)
- **Hành động:** Cấu hình 1 script (Ví dụ: Bash script chạy lệnh `pg_dump`) và thiết lập Cronjob chạy vào 2h sáng mỗi ngày để dump toàn bộ dữ liệu từ container PostgreSQL ra file `.sql`.
- **Nơi lấy ảnh:** Chụp đoạn script backup tự động và thư mục chứa các file backup đã được tạo ra (có ghi ngày tháng).
- **Câu thuyết minh:** *"Đảm bảo an toàn dữ liệu là nguyên tắc tối thượng trong bảo trì. Hệ thống được cấu hình tự động sao lưu toàn bộ Database PostgreSQL (Cronjob Backup) vào lúc rạng sáng mỗi ngày. Dữ liệu backup này sẵn sàng phục vụ cho kịch bản Phục hồi sau thảm họa (Disaster Recovery)."*

### 📸 Hình 8: Cảnh báo sự cố tự động (Alerting)
- **Hành động:** Thiết lập Alert Rule trong Grafana. Khi CPU của server vượt quá 80% hoặc có quá 10 lỗi HTTP 500 trong 1 phút, Grafana tự động bắn thông báo.
- **Nơi lấy ảnh:** Chụp màn hình điện thoại hoặc máy tính hiển thị thông báo từ Bot Telegram/Discord báo lỗi hệ thống.
- **Câu thuyết minh:** *"Để đảm bảo thời gian gián đoạn (Downtime) là thấp nhất, hệ thống được trang bị cơ chế Alerting. Ngay khi có bất thường về tài nguyên hoặc phát sinh lỗi 500 hàng loạt, hệ thống sẽ lập tức gửi thông báo đẩy (Push Notification) đến nhóm DevOps qua Telegram để kịp thời xử lý trước khi khách hàng phàn nàn."*

### 📸 Hình 9: Diễn tập Phục hồi thảm họa (Disaster Recovery - Restore)
- **Hành động:** Xóa thử một bảng dữ liệu, sau đó chạy lệnh khôi phục từ file backup `.sql` (Ví dụ: `docker exec -i postgres-db psql -U postgres dealwear_db < backup_file.sql`).
- **Nơi lấy ảnh:** Chụp màn hình terminal dòng lệnh chạy Restore thành công và màn hình Database hiển thị dữ liệu đã quay trở lại.
- **Câu thuyết minh:** *"Sao lưu là vô nghĩa nếu không thể khôi phục. Đồ án đã xây dựng sẵn kịch bản Disaster Recovery (DR). Khi xảy ra thảm họa mất dữ liệu, Admin chỉ cần chạy lệnh Restore để khôi phục toàn bộ hệ thống về trạng thái an toàn gần nhất chỉ trong vài phút."*

---

## 3. Các file Source Code cần nộp kèm / Trỏ link cho Giảng viên

Khi nộp báo cáo, hãy highlight (cắt ảnh) các đoạn cấu hình sau trong Source Code vào Word/PDF để Giảng viên kiểm chứng:
1. File **CI/CD**: `.github/workflows/ci-cd-pipeline.yml`
2. Cấu hình **Monitoring (Hạ tầng)**: `docker-compose.yml` (chỉ ra các block khai báo Prometheus, Grafana, Zipkin, Loki, Promtail).
3. Cấu hình **Metrics (Code)**: `pom.xml` của `user-service` (chỉ ra thư viện `spring-boot-starter-actuator`, `micrometer-tracing-bridge-brave`).
4. Cấu hình **Log JSON**: `service/user-service/src/main/resources/logback-spring.xml` (chỉ ra đoạn config sinh log định dạng JSON - `LogstashEncoder` - cho Loki dễ phân tích).

---

## 4. Bí kíp trả lời phản biện (Q&A Tips)

**1. Cảnh báo tự động (Alerting) qua Telegram/Discord**
- Giám sát bằng Grafana là tốt, nhưng lúc ngủ thì ai nhìn màn hình? 
- **Cách làm:** Bạn thiết lập 1 cái Alert Rule trong Grafana: *"Nếu API trả về mã lỗi 500 quá 10 lần trong 1 phút, tự động bắn tin nhắn vào group Telegram của team Admin"*. 
- **Mẹo:** Chỉ cần chụp bức ảnh màn hình điện thoại có tin nhắn bot báo lỗi hệ thống -> Ăn điểm tuyệt đối phần Vận Hành.

**2. Kịch bản phục hồi (Restore)**
- Có file Backup `.sql` rồi, giảng viên sẽ hỏi câu phản biện (khá gắt): *"Thế giờ anh lỡ tay xóa nhầm bảng Users, em dùng file SQL kia khôi phục lại như thế nào?"*
- **Cách làm:** Bạn không cần code thêm gì cả. Chỉ cần ghi trong báo cáo 1 dòng lệnh phục hồi (Restore). Ví dụ: `docker exec -i postgres-db psql -U postgres dealwear_db < backup_file.sql`. Trả lời trôi chảy câu này là qua ải.
