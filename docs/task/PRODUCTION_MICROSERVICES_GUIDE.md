# 🛡️ Microservices Production-Ready: Security & Architecture Guide

Tài liệu này được biên soạn dành cho dự án **DealWear Platform** nhằm giải quyết vấn đề phân quyền hiện tại và định hướng kiến trúc hệ thống theo chuẩn sản phẩm thực tế (Production).

---

## 1. Vấn đề hiện tại: "Vỏ cứng - Ruột mềm" (Hard Shell, Soft Inside)

Hiện tại, hệ thống của bạn đang gặp tình trạng:
- **Gateway:** Có `RbacFilter` rất mạnh, chặn mọi truy cập trái phép từ Internet. (Lớp vỏ cứng).
- **Internal Services:** Các service như `affiliate-service`, `product-service` đang để mở (Permit All). (Lớp ruột mềm).

### 🔴 Rủi ro:
- Nếu một hacker chiếm được quyền kiểm soát 1 container (ví dụ: `ai-service`), họ có thể gọi trực tiếp sang `affiliate-service` để thay đổi dữ liệu hoa hồng mà không cần qua Gateway.
- Các lập trình viên trong đội ngũ có thể vô tình gọi nhầm API xóa dữ liệu từ service này sang service kia.

---

## 2. Cách triển khai Phân quyền đa lớp (Defense in Depth)

Để hệ thống an toàn, mỗi Microservice phải tự có khả năng bảo vệ chính mình.

### Bước 1: Thêm Dependency Security vào các Service con
Trong `pom.xml` của từng service:
```xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-security</artifactId>
</dependency>
```

### Bước 2: Tạo cấu hình Security dùng chung
Mỗi service cần một `InternalSecurityConfig` để đọc Role từ Header `X-User-Role` mà Gateway đã gửi xuống.

```java
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class InternalSecurityConfig {
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http.csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/actuator/**", "/health").permitAll()
                .anyRequest().authenticated()
            )
            // Logic quan trọng: Trích xuất quyền từ Header thay vì check JWT lại
            .addFilterBefore(new RoleHeaderAuthenticationFilter(), UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}
```

### Bước 3: Sử dụng Annotation trong Controller
Tại `AffiliateProductController.java`:
```java
@PostMapping
@PreAuthorize("hasRole('ADMIN')") // Chỉ Admin mới được thực hiện
public ApiResponse<AffiliateProductResponseDTO> addProduct(...) { ... }
```

---

## 3. Một hệ thống Microservices chuẩn Production cần những gì?

Một hệ thống thực tế không chỉ có code, nó cần một hệ sinh thái (Ecosystem) bao quanh:

### A. Core Infrastructure (Hạ tầng cốt lõi)
1.  **API Gateway (Spring Cloud Gateway):** 
    - Entry point duy nhất.
    - Xử lý: Rate Limiting (chống DDOS), Authentication, Logging tập trung.
2.  **Service Discovery (Eureka/Consul):** 
    - Giúp các service tìm thấy nhau mà không cần cấu hình IP cứng.
3.  **Centralized Config (Spring Cloud Config):** 
    - Quản lý mật khẩu, biến môi trường tại một nơi (Git hoặc Vault).

### B. Observability (Khả năng quan sát - Cực kỳ quan trọng)
- **Distributed Tracing (Zipkin/Jaeger):** Theo dõi 1 request đi qua những service nào, lỗi ở đâu.
- **Centralized Logging (Loki/Grafana hoặc ELK Stack):** Gom log của 20-30 containers về một chỗ để tìm kiếm.
- **Metrics & Dashboard (Prometheus & Grafana):** Theo dõi CPU, RAM, số lượng request/giây của từng service.

### C. Resilience (Khả năng chịu tải & Tự phục hồi)
- **Circuit Breaker (Resilience4j):** Nếu `notification-service` bị sập, `order-service` không được treo theo mà phải trả về kết quả lỗi nhanh (Fail Fast).
- **Retry & Timeout:** Tự động gọi lại nếu mạng chập chờn nhưng không được đợi quá lâu.

### D. Communication (Giao tiếp)
- **Synchronous (REST/gRPC):** Cho các thao tác cần phản hồi ngay (đăng nhập).
- **Asynchronous (Kafka/RabbitMQ):** Cho các thao tác tốn thời gian hoặc cần xử lý ngầm (Gửi email, thống kê, xử lý hoa hồng).

---

## 4. Các công nghệ khuyên dùng cho DealWear Platform

| Thành phần | Công nghệ đề xuất | Trạng thái dự án của bạn |
| :--- | :--- | :--- |
| **Framework** | Spring Boot 3.x | ✅ Đã dùng |
| **Security** | JWT + OAuth2 + Keycloak | ⚠️ Mới có JWT/RBAC cơ bản |
| **Database** | PostgreSQL / Redis | ✅ Đã dùng |
| **Message Broker** | Apache Kafka | ✅ Đã dùng |
| **Monitoring** | Prometheus & Grafana | ⚠️ Đang cấu hình |
| **Logging** | Loki & Promtail | ✅ Đã dùng |
| **Tracing** | Zipkin | ✅ Đã dùng |
| **Deployment** | Docker & Kubernetes (K8s) | ⚠️ Mới có Docker Compose |

---

## 5. Lời khuyên dành cho bạn

Đừng cố gắng xây dựng mọi thứ hoàn hảo trong 1 ngày. Hãy đi theo lộ trình:
1.  **Giai đoạn 1 (Hiện tại):** Chạy được tính năng, bảo mật cơ bản ở Gateway.
2.  **Giai đoạn 2 (Security & Stability):** Đưa bảo mật xuống từng Service, cấu hình Circuit Breaker để hệ thống không bị "chết chùm".
3.  **Giai đoạn 3 (Operation):** Hoàn thiện Dashboard giám sát, cảnh báo lỗi qua Telegram khi Service sập.

> **"Kiến trúc Microservices không phải là cách để code nhanh hơn, mà là cách để nhiều người cùng làm việc và hệ thống có thể mở rộng (Scale) mà không đổ vỡ."**

Nếu bạn cần triển khai chi tiết phần nào (ví dụ: Code mẫu cho Circuit Breaker hay cấu hình Kafka chuẩn), hãy cứ hỏi tôi!

---

## 6. 📋 Kế hoạch triển khai chi tiết (Team 3 thành viên)

Dưới đây là bảng phân rã nhiệm vụ (Task Breakdown) chi tiết nhất để giải quyết tất cả các vấn đề đã nêu ở trên. Mỗi thành viên sẽ phụ trách một trụ cột chính của hệ thống.

### 👤 Tuấn Anh: Architect & Security Infrastructure

**Mục tiêu:** Xây dựng "Pháo đài" bảo mật và quản lý luồng dữ liệu hệ thống.

- **Giai đoạn 1: Security Hardening**
  - [x] Thiết lập `spring-security` tại mọi service con, đọc định danh từ Header `X-User-Role`.
  - [x] Xây dựng bộ Filter kiểm tra tính toàn vẹn của request giữa các service (Internal Token).
  - [x] Cấu hình **Jasypt** để mã hóa toàn bộ mật khẩu Database/Redis trong file cấu hình.
- **Giai đoạn 2: Gateway & Identity**
  - [x] Cấu hình **Rate Limiting** theo từng API (dùng Redis làm back-end) để chống spam.
  - [X] Tích hợp **OAuth2/OIDC** (Keycloak hoặc Auth0) thay vì chỉ dùng JWT tự sinh đơn giản.
  - [x] Thiết lập **Sticky Session** (cần thiết cho Notification Service / WebSocket SockJS khi scale nhiều instance) hoặc quản lý Session tập trung (đã có Redis cho Auth).
- **Giai đoạn 3: Network & Secrets**
  - [ ] Tách biệt Docker Network: `frontend-nw` (Internet) và `backend-nw` (Internal only).
  - [x] Cấu hình SSL/TLS cho Nginx Entry-point và các endpoint nhạy cảm.

### 👤 Duy Cường: Backend Developer & Data Consistency

**Mục tiêu:** Đảm bảo nghiệp vụ thông suốt, dữ liệu chính xác và có khả năng truy vết.

- **Giai đoạn 1: Authorized API & Validation**
  - [ ] Triển khai `@PreAuthorize` và phân quyền mức thuộc tính (Field-level security).
  - [ ] Chuẩn hóa bộ **Global Exception Handler** cho tất cả service (không để lộ StackTrace ra ngoài).
  - [ ] Viết bộ Validation tập trung cho các DTO nhạy cảm (Affiliate Link, Money, User Info).
- **Giai đoạn 2: Event-Driven & Consistency**
  - [ ] Triển khai mẫu **Transactional Outbox** để đảm bảo dữ liệu DB và Kafka luôn đồng bộ.
  - [ ] Xây dựng service **Audit Logging**: Lưu vết mọi hành động Admin (Ai, Khi nào, Thay đổi gì).
  - [ ] Xử lý **Idempotency** cho các API quan trọng (đảm bảo gọi API 2 lần không bị trừ tiền 2 lần).
- **Giai đoạn 3: Performance & Search**
  - [ ] Tối ưu hóa truy vấn SQL (Indexing, Caching chiến lược với Redis).
  - [ ] Tích hợp **Elasticsearch** (Search Service) để tìm kiếm sản phẩm tốc độ cao thay vì Query trực tiếp DB.

### 👤 Hoàng Lê: Reliability & DevOps Engineer (SRE)

**Mục tiêu:** Đảm bảo hệ thống "sống sót" dưới áp lực cao và có khả năng quan sát tuyệt đối.

- **Giai đoạn 1: Monitoring & Alerting**
  - [x] Xây dựng Dashboard **Grafana** chi tiết (Latency, Error Rate, Throughput) cho từng Service.
  - [ ] Cấu hình **Prometheus Alertmanager** để gửi cảnh báo ngay về Telegram/Email khi Service sập.
  - [x] Thiết lập **Loki & Promtail** để gom log theo TraceID (tìm lỗi trong 1 nốt nhạc).
- **Giai đoạn 2: Resilience (Khả năng chịu lỗi)**
  - [ ] Cấu hình **Resilience4j**: Circuit Breaker, Bulkhead, và Retry cho các giao tiếp giữa các service.
  - [x] Thiết lập **Timeouts** chuẩn cho tất cả các HTTP Client (Feign/WebClient).
  - [x] Thực hiện **Load Testing** (dùng JMeter hoặc K6) để tìm ra điểm nghẽn của hệ thống.
- **Giai đoạn 3: CI/CD & Deployment**
  - [x] Viết Dockerfile tối ưu (Multi-stage build) để giảm dung lượng Image.
  - [x] Thiết lập Pipeline CI/CD tự động (Jenkins hoặc GitHub Actions) kiểm tra lint và unit test trước khi build.
  - [x] Cấu hình Resource Limits (CPU/RAM) cho từng Container để tránh tình trạng "một service chết kéo cả server sập".

---

**💡 Chiến thuật phối hợp:**

- **Daily Sync:** Dành 10 phút mỗi ngày để báo cáo: *Hôm qua làm gì? Hôm nay làm gì? Có kẹt ở đâu không?*
- **Code Review:** Tuấn Anh review Security cho Duy Cường, Hoàng Lê review Performance cho Tuấn Anh.
- **Common Library:** [x] Tạo một project `common-lib` chung để chứa các định nghĩa Role, DTO dùng chung nhằm tránh việc mỗi người làm một kiểu.

