# Quy Trình Kiểm Thử Cấp Doanh Nghiệp (Enterprise Testing Lifecycle & Roadmap)

Tài liệu này là sự kết hợp hoàn chỉnh giữa **Kiến thức lý thuyết kiến trúc chuẩn mực** và **Bản đồ nhiệm vụ (Roadmap Tasks) thực chiến** được thiết kế riêng cho hệ thống DealWear Platform để đạt chuẩn Production của các tập đoàn Big Tech.

![Testing Architecture Illustration](../assets/testing_pyramid_canva.png)
*Hình minh họa: Kiến trúc Kim tự tháp kiểm thử và dòng chảy dữ liệu liên tục trong luồng CI/CD.*

---

## PHẦN 1: NỀN TẢNG KIẾN TRÚC KIỂM THỬ (LÝ THUYẾT CỐT LÕI)

### 1. Kim Tự Tháp Kiểm Thử (Testing Pyramid)

Triết lý cốt lõi: Càng ở đáy kim tự tháp, test chạy càng nhanh, chi phí càng rẻ và số lượng càng nhiều. Càng lên đỉnh, test mô phỏng sát thực tế người dùng nhưng chi phí bảo trì và thời gian chạy càng lớn.

```mermaid
graph TD
    classDef topLayer fill:#f9d0c4,stroke:#e83e8c,stroke-width:2px,color:black;
    classDef midLayer fill:#d4edda,stroke:#28a745,stroke-width:2px,color:black;
    classDef lowLayer fill:#cce5ff,stroke:#007bff,stroke-width:2px,color:black;
    classDef securityLayer fill:#fff3cd,stroke:#ffc107,stroke-width:2px,color:black;

    UAT["5. Đỉnh: UAT / Manual Testing (Business duyệt)"]:::topLayer
    E2E["4. Cấp cao: End-to-End (Cypress, Playwright)"]:::topLayer
    SYS["3. Cấp trung: API / Contract Testing (Postman/Pact)"]:::midLayer
    INT["2. Cấp thấp: Integration Testing (Testcontainers)"]:::lowLayer
    UNIT["1. Đáy: Unit & Mutation Testing (JUnit, Mockito, PIT)"]:::lowLayer
    SEC["Bao trùm: Security, Performance, Chaos Engineering"]:::securityLayer

    UAT --> E2E
    E2E --> SYS
    SYS --> INT
    INT --> UNIT
    SEC -. Áp dụng liên tục .-> UAT
    SEC -. Áp dụng liên tục .-> UNIT
```

### 2. Luồng Vận Hành CI/CD (Tự Động Hóa 100%)

Hệ thống CI/CD đảm bảo mã nguồn (source code) không bao giờ được đưa lên Production nếu chưa vượt qua hàng vạn bài test.

```mermaid
sequenceDiagram
    participant Dev as Lập Trình Viên
    participant Git as GitHub/GitLab
    participant CI as CI Pipeline (Actions)
    participant QA as Môi Trường Staging
    participant Prod as Môi Trường Production

    Dev->>Git: Push Code Mới
    Git->>CI: Trigger Webhook
    
    rect rgb(20, 30, 50)
    Note over CI: Giai đoạn 1: Build & Unit Test
    CI->>CI: Maven Build & JUnit (Coverage > 80%)
    end

    rect rgb(30, 40, 20)
    Note over CI: Giai đoạn 2: Static Analysis
    CI->>CI: SonarQube & Snyk (Quét lỗi bảo mật SAST/SCA)
    end

    rect rgb(50, 30, 20)
    Note over CI: Giai đoạn 3: Integration & API Tests
    CI->>CI: Chạy Testcontainers & Newman BVA
    end

    CI->>QA: Deploy Tự động lên Staging
    Note over QA: Chạy E2E + DAST (OWASP ZAP) + UAT
    QA-->>Dev: Ký Duyệt (Approve)

    Dev->>Prod: Merge to Main
    Note over Prod: Áp dụng Canary Release (5% -> 100%)
```

---

## PHẦN 2: THỰC TRẠNG HỆ THỐNG DEALWEAR

Phân tích mã nguồn toàn bộ 7 Microservices hiện hành:
- 🟢 **API/System Testing:** Đã có nền tảng vững (Postman Happy Path & BVA cho 7 Services).
- 🔴 **Unit & Integration Testing:** Hầu như trống. Thiếu vắng trầm trọng Testcontainers và Mockito.
- 🔴 **E2E & Load Testing:** Chưa có kịch bản chống chịu tải cho chiến dịch Sale 11/11.
- 🔴 **Security & CI/CD:** Chưa tự động hóa, chưa áp dụng cơ chế đánh giá bảo mật nguồn tĩnh.

---

## PHẦN 3: ĐẠI KẾ HOẠCH TRIỂN KHAI KIỂM THỬ SẢN XUẤT (ENTERPRISE ROADMAP)

Để DealWear thực sự "Không thể sập" và "Không thể hack" trên Production, một bản danh sách 6 Phase với **30 Tasks chi tiết** đã được lập ra. Đây chính là chuẩn mực khắt khe nhất của các tập đoàn công nghệ lớn.

### Phase 1: Unit & Mutation Testing (Đảm bảo logic cốt lõi)
*Không chỉ test code chạy đúng, mà test cả việc Unit Test có bắt được lỗi nếu ai đó cố tình sửa code sai hay không (Mutation).*
- [ ] **Task 1.1:** Setup JUnit 5 và Mockito cho 7 Microservices.
- [ ] **Task 1.2:** Tích hợp JaCoCo Plugin vào `pom.xml` cha. Thiết lập quy tắc: Build thất bại nếu Code Coverage < 80%.
- [ ] **Task 1.3:** Viết Unit Test cho thuật toán mã hóa mật khẩu và sinh JWT (Auth Service).
- [ ] **Task 1.4:** Viết Unit Test cho logic băm HMAC chống giả mạo Link (Affiliate Service).
- [ ] **Task 1.5:** Viết Unit Test cho nghiệp vụ tính toán giá, chiết khấu và kho hàng (Product Service).
- [ ] **Task 1.6:** Áp dụng **PIT Mutation Testing**. Thư viện này sẽ tự động thay đổi code của bạn (ví dụ đổi dấu `+` thành `-`) để xem Unit Test của bạn có phát hiện ra code bị hỏng hay không.

### Phase 2: Component & Integration Testing (Kiểm thử hạ tầng)
*Môi trường ảo hóa để test kết nối.*
- [ ] **Task 2.1:** Cài đặt thư viện **Testcontainers** (tự động bật Docker khi chạy test).
- [ ] **Task 2.2:** Viết Integration Test cho PostgreSQL: Kiểm tra quá trình chạy script Flyway Migrations xem DB khởi tạo có đúng cấu trúc không.
- [ ] **Task 2.3:** Viết Integration Test cho Redis: Đưa dữ liệu mẫu vào, kiểm tra cơ chế Cache Eviction và Rate Limiting của Affiliate Service.
- [ ] **Task 2.4:** Viết Integration Test cho Kafka: Đẩy một message giả lập vào Topic `product_created` và kiểm tra Notification Service có nhận được không.
- [ ] **Task 2.5:** Áp dụng **WireMock**: Tạo các API giả mạo (Mock Server) để mô phỏng Shopee Open Platform bị sập, từ đó test tính năng Circuit Breaker (Resilience4j) của DealWear.

### Phase 3: Contract & API System Testing (Kiểm định chuẩn giao tiếp)
*Ràng buộc giao tiếp chặt chẽ giữa Frontend, Backend và External Services.*
- [ ] **Task 3.1:** Viết bash script (`run_newman.sh`) chạy tự động 14 file Postman Collections.
- [ ] **Task 3.2:** Tích hợp file HTML Report của Newman để xuất báo cáo API đẹp mắt sau mỗi lần test.
- [ ] **Task 3.3:** Áp dụng **Pact Contract Testing**: Đảm bảo Frontend ReactJS và Backend Spring Boot thống nhất về định dạng JSON, nếu Backend lỡ tay sửa tên trường `userId` thành `id` thì Test sẽ báo đỏ ngay lúc Build, không chờ đến lúc lên Web mới lỗi.

### Phase 4: Security Testing (DevSecOps - Bảo mật từ trong trứng)
*Ngăn chặn Hacker ngay từ lúc viết code.*
- [ ] **Task 4.1 (SCA - Software Composition Analysis):** Cài **Snyk** hoặc **OWASP Dependency Check** quét các thư viện trong `pom.xml`. Cảnh báo nếu thư viện đang dùng có chứa mã độc (như vụ Log4j).
- [ ] **Task 4.2 (SAST):** Dựng **SonarQube Server**, đưa source code DealWear lên để hệ thống chấm điểm nợ kỹ thuật (Technical Debt) và quét các dòng code SQL Injection, Hardcode Secret.
- [ ] **Task 4.3 (DAST):** Tích hợp **OWASP ZAP**. Con Bot sẽ dùng tài khoản Test đi quanh hệ thống Staging và nhồi các mã độc XSS vào Form Đăng Ký, Tìm Kiếm để xem hệ thống có bị lủng không.

### Phase 5: Performance, Load & Chaos Engineering (Thử lửa chịu tải)
*Chuẩn bị cho ngày hệ thống đón 100.000 users.*
- [ ] **Task 5.1:** Dùng **Apache JMeter** viết script mô phỏng 20.000 user đang gọi API `/search/products`.
- [ ] **Task 5.2:** Dùng **K6 (Grafana)** viết kịch bản "Spike Test": Bất ngờ đẩy 50.000 requests vào API Click Affiliate trong vòng 10 giây (Giả lập bị Click Tặc). Kiểm tra hệ thống Rate Limiting.
- [ ] **Task 5.3 (Chaos Engineering):** Sử dụng công cụ **Chaos Monkey** (của Netflix). Lên môi trường Staging, cố tình tắt đột ngột Node Redis hoặc Elasticsearch để xem Search Service có tự động Fallback về PostgreSQL không, hay là sập toàn hệ thống.

### Phase 6: E2E Automation, Observability & CI/CD Pipeline
*Chốt chặn cuối cùng.*
- [ ] **Task 6.1 (E2E):** Cài **Cypress**. Viết luồng tự động: Mở Chrome -> Tìm hàng -> Đăng nhập -> Thêm vào giỏ -> Lấy link Affiliate -> Thành công.
- [ ] **Task 6.2 (Alert Testing):** Viết script gửi hàng vạn request lỗi 500 để test xem hệ thống Prometheus/Grafana có bắn tin nhắn cảnh báo (Alert) về Telegram cho đội DevOps đúng lúc không.
- [ ] **Task 6.3 (CI/CD Pipeline):** Gom toàn bộ 25 Tasks trên nhét vào file `.github/workflows/production-pipeline.yml`. Cứ Dev nào `git commit` là Github Actions sẽ chạy máy ảo, tự làm hết 25 việc này trong 15 phút.
- [ ] **Task 6.4 (Deployment Test):** Viết kịch bản Deploy Canary (đẩy bản mới ra 5% user, monitor 30 phút, đẩy nốt 95%). Viết kịch bản Auto-Rollback khi có sự cố.

---
**Tổng kết:** Với bộ Tasks 6 Phase (30 Hạng mục) này, DealWear sẽ có một lớp áo giáp không thể phá vỡ và một quy trình quản trị chất lượng phần mềm ngang hàng với các công ty công nghệ Top đầu thế giới.
