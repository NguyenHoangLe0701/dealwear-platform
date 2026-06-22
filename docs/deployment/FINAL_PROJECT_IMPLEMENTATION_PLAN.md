# 🚀 Kế hoạch triển khai Đồ án tốt nghiệp: Dealwear Platform

## 1. Đánh giá hiện trạng (Current State Assessment)
Dựa trên kiến trúc hệ thống hiện tại của `dealwear-platform` thông qua việc quét cấu trúc mã nguồn và file cấu hình, dự án của bạn đã đạt mức **cực kỳ xuất sắc** về mặt cơ sở hạ tầng vi dịch vụ (Microservices).
- **Trục xương sống (Backbone):** Đã có đầy đủ Spring Cloud Gateway, Discovery (Eureka), Config Server.
- **Message Broker:** Đã thiết lập Kafka, Zookeeper.
- **Database:** Postgres, Redis, và hệ sinh thái Elasticsearch.
- **Monitoring & Logging (Chuẩn doanh nghiệp):** File `docker-compose.yml` của bạn đã định nghĩa đầy đủ Prometheus, Grafana, Loki, Promtail, Zipkin.
- **Dịch vụ vệ tinh đặc biệt:** Sở hữu `ai-service`, `instagram-crawler`, `search-service`, `notification-service` (đã có thư viện WebSockets).

Với nền tảng hạ tầng đồ sộ này, việc hoàn thiện 4 module trên chỉ là vấn đề **kết nối Logic nghiệp vụ** và **hoàn thiện giao diện (UI) Dashboard**.

---

## 2. Danh sách công việc chi tiết (Task Breakdown & Checklist)

### 📌 Module 1: Bảo trì phần mềm (Software Maintenance)
*Trạng thái: Đã có hạ tầng (Hoàn thành 80%), cần hoàn thiện logic tracing trong code.*

- [ ] **Task 1.1: Actuator & Micrometer Tracing**
  - Đảm bảo tất cả các service (user, auth, product, affiliate,...) đều có dependency `spring-boot-starter-actuator` và `micrometer-tracing-bridge-brave`.
  - Expose các endpoint metric (`management.endpoints.web.exposure.include=*`).
- [ ] **Task 1.2: Centralized Logging với Loki/Promtail**
  - Cấu hình file `logback-spring.xml` trong các service để xuất log ra console dưới dạng chuẩn để Promtail đọc.
  - Gắn TraceID vào log để khi search trên Grafana có thể truy vết luồng request (vd: từ Gateway -> User Service).
- [ ] **Task 1.3: Xây dựng Grafana Dashboards**
  - Import dashboard mẫu cho **System Health** (Giám sát RAM, CPU của Docker containers).
  - Tạo bảng hiển thị **Business Metrics** (Tần suất API gọi thành công/thất bại).
- [ ] **Task 1.4: Tích hợp CI/CD (Điểm cộng tuyệt đối)**
  - Cấu hình `.github/workflows/deploy.yml` tự động chạy bộ Postman BVA (mà bạn đã phát triển) mỗi khi có push code.

### 📌 Module 2: Quản lý dự án / Vận hành (System Management)
*Trạng thái: Cần phát triển UI và API theo dõi lịch sử.*

- [ ] **Task 2.1: Audit Logging (Nhật ký kiểm toán)**
  - Tích hợp `@EnableJpaAuditing` vào các service lưu trữ dữ liệu nhạy cảm.
  - Thêm các cột `createdBy`, `updatedBy`, `createdAt`, `updatedAt` để biết chính xác Admin hay User nào đã tác động lên database.
- [ ] **Task 2.2: Bảo mật phân quyền RBAC**
  - Rà soát các endpoint sửa/xóa (đặc biệt là bài toán IDOR đã làm) để chắn `@PreAuthorize("hasRole('ADMIN')")`.
- [ ] **Task 2.3: Admin Dashboard (Giao diện Vận hành)**
  - Xây dựng phần quản trị tại frontend `my-app` (React/NextJS).
  - Làm màn hình "Quản lý Người dùng" và "Quản lý Hợp đồng" tích hợp phân trang (Pagination).

### 📌 Module 3: Hỗ trợ người dùng (User Support)
*Trạng thái: Đã có `ai-service` và WebSocket trong `notification`, cần kết nối kịch bản.*

- [ ] **Task 3.1: Hệ thống Support Ticket**
  - Phát triển API tạo và quản lý khiếu nại (Ticket) của người dùng, luân chuyển trạng thái (Mới -> Đang xử lý -> Đã đóng).
- [ ] **Task 3.2: Real-time Live Chat**
  - Bật endpoint STOMP WebSocket trong `notification-service`.
  - Build góc chat dưới màn hình UI, khi có tin nhắn bắn qua Kafka để lưu trữ và push về phía Admin hỗ trợ.
- [ ] **Task 3.3: Chatbot AI (Chìa khóa ghi điểm)**
  - Tích hợp `ai-service` vào luồng chat. Nếu ngoài giờ hành chính, Chatbot dùng LLM trả lời tự động các câu hỏi về chính sách, giá cả của sàn Dealwear.

### 📌 Module 4: Khai thác dữ liệu (Data Mining / Analytics)
*Trạng thái: Hệ sinh thái Big Data thu nhỏ với Kafka, Elasticsearch và Crawler đã có hình hài.*

- [ ] **Task 4.1: Đồng bộ dữ liệu Thời gian thực**
  - Bắn dữ liệu thao tác của user (lượt click, lượt tìm kiếm) vào Kafka -> Consume và đẩy vào Elasticsearch thông qua `search-service`.
- [ ] **Task 4.2: Batch Processing (Xử lý hàng loạt)**
  - Viết job chạy hàng đêm tính toán số liệu: "Top 5 sản phẩm/Deal hot nhất", "Tỉ lệ hoàn đơn".
- [ ] **Task 4.3: Engine Gợi ý qua Instagram Crawler**
  - Tái sử dụng `instagram-crawler` để cào xu hướng, khớp dữ liệu với sản phẩm trong kho để gợi ý ra trang chủ ("Dealwear Recommend").
- [ ] **Task 4.4: Export Báo cáo**
  - Dùng Apache POI xuất báo cáo Doanh số (Excel/PDF) trong trang Admin.

---

## 3. Lộ trình triển khai (Roadmap)

- ⏳ **Giai đoạn 1 (Tuần 1):** Bật các module Monitoring (Grafana, Tracing). Hoàn thiện Module 1.
- ⏳ **Giai đoạn 2 (Tuần 2):** Xây dựng Audit Logging và màn hình Admin Dashboard. Hoàn thiện Module 2.
- ⏳ **Giai đoạn 3 (Tuần 3):** Tích hợp WebSocket cho tính năng Chat và Support Ticket. Hoàn thiện Module 3.
- ⏳ **Giai đoạn 4 (Tuần 4):** Xử lý luồng Elasticsearch và Export báo cáo Excel. Hoàn thiện Module 4.

---

## 4. Chiến lược đóng gói & Nộp Đồ án (Submission Strategy)
Hệ thống đồ án của bạn yêu cầu nộp trên 5 cổng/môn học khác nhau. Bí quyết là **dùng chung 1 Source Code**, nhưng **viết 5 file Báo cáo (Report) khác nhau**, mỗi báo cáo chỉ "xoáy" vào đúng chức năng của môn đó và chỉ ra cho giảng viên biết phải chấm file code nào.

Khi nộp bài lên hệ thống, bạn hãy đóng gói thành 1 file ZIP chứa:
1. `Bao_Cao_Ten_Mon_Hoc.pdf` (File quan trọng nhất, chứa hình ảnh demo, kịch bản test và giải thích).
2. `Source_Code_Dealwear.zip` (Hoặc 1 file `link-github.txt` chứa link repo nếu source quá nặng).
3. `Video_Demo_Tinh_Nang.mp4` (Một video ngắn 1-2 phút quay lại cảnh demo riêng chức năng môn đó).

**Chiến thuật nộp cho từng môn:**

### 🧪 4.1. Kiểm thử phần mềm
- **Điểm nhấn Báo cáo:** Chụp ảnh màn hình kịch bản Test bằng Postman (Bài toán Boundary Value Analysis - BVA), Danh sách Test Case (Pass/Fail).
- **Chỉ điểm Code cho GV:** Trỏ giảng viên vào thư mục `Postman/` và các file `...Test.java` (JUnit/Mockito).

### 🛠️ 4.2. Bảo trì phần mềm
- **Điểm nhấn Báo cáo:** Chụp ảnh Dashboard Grafana (hiển thị CPU, RAM của các Docker), luồng truy vết lỗi trên Zipkin, file cấu hình CI/CD (GitHub Actions).
- **Chỉ điểm Code cho GV:** File `docker-compose.yml` (phần monitoring), thư mục `infrastructure/monitoring/`, file `pom.xml` (thư viện `actuator`, `micrometer`).

### 📊 4.3. Quản lý dự án
- **Điểm nhấn Báo cáo:** 
  - **Hướng tài liệu:** Báo cáo Agile/Scrum, chụp ảnh bảng Trello/Jira, biểu đồ Burndown Chart, danh sách Sprint Backlog.
  - **Hướng chức năng:** Chụp màn hình Admin Dashboard (Phân quyền RBAC, quản lý người dùng, Audit Log ghi vết lịch sử thay đổi DB).
- **Chỉ điểm Code cho GV:** File cấu hình bảo mật `SecurityConfig.java`, annotation `@PreAuthorize`.

### 🎧 4.4. Hỗ trợ người dùng
- **Điểm nhấn Báo cáo:** Chụp ảnh màn hình Live Chat (WebSocket), hệ thống Ticket, và demo cách Chatbot (`ai-service`) tự trả lời tự động.
- **Chỉ điểm Code cho GV:** Thư mục `notification-service` (logic WebSocket) và `ai-service`.

### 📈 4.5. Khai thác dữ liệu
- **Điểm nhấn Báo cáo:** Luồng dữ liệu (DB -> Kafka -> Elasticsearch), cấu trúc thuật toán `instagram-crawler`, hình ảnh các bảng thống kê và file tính năng Export Excel.
- **Chỉ điểm Code cho GV:** Thư mục `search-service`, `instagram-crawler`, cấu hình `kafka` trong `docker-compose.yml`.
