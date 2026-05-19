# Lộ Trình Kiểm Thử Đạt Chuẩn Production (Production-Ready Testing Roadmap)

Để đảm bảo hệ thống DealWear Platform không bị sập (downtime) và chống lại các cuộc tấn công khi triển khai lên môi trường Production, bộ API Test bằng Postman chỉ là bước khởi đầu. 

Dưới đây là **Lộ trình Kiểm thử (Testing Roadmap)** chi tiết được chia thành các Phase (Giai đoạn) chuẩn công nghiệp dành cho kiến trúc Microservices.

---

## 🚦 Phase 1: Kiểm thử Chức năng & Tích hợp (Functional & Integration Testing)
**Mục tiêu:** Đảm bảo các luồng nghiệp vụ hoạt động đúng, dữ liệu nhất quán giữa các Microservices.
**Công cụ:** Postman (Collection Runner), Newman.

*   [ ] **Task 1.1 - Happy Path Testing:** Chạy tự động 68 Postman Test Cases để đảm bảo mọi chức năng cốt lõi (Auth, Product, Affiliate...) hoạt động bình thường.
*   [ ] **Task 1.2 - Data-Driven Testing (DDT):** Sử dụng Postman nạp file `CSV/JSON` chứa 1000 bộ dữ liệu đầu vào khác nhau để test độ ổn định khi xử lý data đa dạng.
*   [ ] **Task 1.3 - Boundary Value Analysis (BVA):**
    *   Test giá trị tiền tệ: `0`, âm, số thập phân lẻ, số quá lớn (tràn kiểu Long/BigDecimal).
    *   Test text limits: Nhập chuỗi 10,000 ký tự vào trường `description` hoặc `name`.
*   [ ] **Task 1.4 - API Contract Testing:** Đảm bảo cấu trúc JSON response không bị thay đổi đột ngột làm gãy Frontend/Mobile App.

---

## 🛡️ Phase 2: Kiểm thử Bảo mật (Security & Penetration Testing)
**Mục tiêu:** Tránh bị lộ lọt dữ liệu, chiếm quyền điều khiển và khai thác lỗ hổng.
**Công cụ:** OWASP ZAP, Postman Security Tests, Burp Suite.

*   [ ] **Task 2.1 - SQL/NoSQL Injection:** Thử nhúng mã SQL độc hại (`' OR 1=1--`, `"; DROP TABLE users;`) vào thanh tìm kiếm và form đăng nhập.
*   [ ] **Task 2.2 - Cross-Site Scripting (XSS):** Bắn mã `<script>alert('XSS')</script>` vào nội dung review hoặc mô tả sản phẩm xem Gateway có lọc được không.
*   [ ] **Task 2.3 - Broken Access Control (Phân quyền):** 
    *   Dùng Token của User bình thường (role=user) gọi vào API của Admin (`/api/products/admin/moderation`).
    *   Thử sửa/xóa sản phẩm của User khác thông qua việc thay đổi `id` trên URL (IDOR).
*   [ ] **Task 2.4 - Rate Limiting & Anti-Bot Testing:** 
    *   Bắn liên tục 100 request/giây vào API `/auth/login` và `/affiliates/products/secure-go/{id}` để xem Redis Rate Limiter có hoạt động và block IP không (HTTP 429).
*   [ ] **Task 2.5 - Token Validation:** Cố tình gửi JWT hết hạn, JWT bị sửa đổi (tampered) để xem hệ thống có bắt được lỗi `SignatureException` không.

---

## ⚡ Phase 3: Kiểm thử Hiệu năng & Chịu tải (Performance & Load Testing)
**Mục tiêu:** Đảm bảo hệ thống sống sót qua các đợt flash sale lớn (Traffic Spike).
**Công cụ:** K6, Apache JMeter, Locust.

*   [ ] **Task 3.1 - Baseline Load Testing:** Mô phỏng 500 User truy cập đồng thời, thực hiện kịch bản: Tìm kiếm -> Xem sản phẩm -> Sinh Link Affiliate. (Yêu cầu Response Time < 200ms).
*   [ ] **Task 3.2 - Stress Testing:** Đẩy traffic lên 5,000 -> 10,000 User đồng thời để tìm ra "điểm gãy" (Breaking point) của hệ thống. Kiểm tra xem service nào sập trước.
*   [ ] **Task 3.3 - Spike Testing:** Tăng vọt lượng truy cập từ 0 lên 20,000 requests trong vòng 5 giây (Flash Sale Scenario) xem Kubernetes HPA (Horizontal Pod Autoscaler) có scaleịp không.
*   [ ] **Task 3.4 - Endurance (Soak) Testing:** Chạy hệ thống với tải trung bình liên tục trong 24-48 giờ để phát hiện tình trạng **Memory Leak** hoặc cạn kiệt Connection Pool của Database.

---

## 🌪️ Phase 4: Kiểm thử Sức bền & Khả năng phục hồi (Chaos Engineering)
**Mục tiêu:** Đảm bảo hệ thống tự phục hồi khi có sự cố hạ tầng vật lý.
**Công cụ:** Chaos Mesh, Litmus, thủ công (kill pods).

*   [ ] **Task 4.1 - Redis Failure Test:** Tắt đột ngột Redis. Đảm bảo:
    *   Hệ thống Fallback về việc truy vấn Database (ví dụ: lấy thông tin UserProfile từ DB thay vì Cache).
    *   Affiliate Link vẫn hoạt động nhưng bỏ qua Rate Limit thay vì quăng lỗi 500 toàn hệ thống.
*   [ ] **Task 4.2 - Database Disconnect Test:** Ngắt kết nối PostgreSQL 15 giây. Hệ thống phải quăng lỗi tử tế (Graceful degradation) và tự kết nối lại qua HikariCP khi DB onine.
*   [ ] **Task 4.3 - Elasticsearch Fallback Test:** Tắt Elasticsearch của Search Service. Đảm bảo API tìm kiếm tự động chuyển sang câu lệnh `LIKE` của PostgreSQL mà User không hay biết.
*   [ ] **Task 4.4 - Pod Kill (Kubernetes):** Xóa ngẫu nhiên các Pod của `auth-service` hoặc `gateway`. Đảm bảo ReplicaSet sinh Pod mới và Kubernetes Service điều phối traffic liền mạch.

---

## 🤖 Phase 5: Tự động hóa CI/CD (Test Automation)
**Mục tiêu:** Không để bất kỳ dòng code lỗi nào lọt lên Production.
**Công cụ:** GitHub Actions / GitLab CI, SonarQube.

*   [ ] **Task 5.1 - CI/CD Pipeline Integration:** Tích hợp bộ Postman Collections vào pipeline thông qua lệnh `newman run`. Nếu bất kỳ test case nào tạch -> Hủy bỏ (Abort) quá trình Build Docker.
*   [ ] **Task 5.2 - Static Code Analysis:** Quét mã nguồn bằng SonarQube trước khi merge code để đảm bảo không có Code Smell hay lỗ hổng bảo mật rò rỉ hardcoded token.
*   [ ] **Task 5.3 - Lên lịch giám sát (Monitoring):** Đặt Postman Monitor chạy tự động mỗi 15 phút vào các endpoint Healthcheck (`/actuator/health`) trên môi trường thật để báo động qua Slack/Telegram nếu có service chết.
