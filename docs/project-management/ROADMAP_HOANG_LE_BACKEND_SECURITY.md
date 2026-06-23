# 🛡️ ROADMAP: HOÀNG LÊ - BACKEND & SECURITY (SPRINT 1-3)

## 🎯 MỤC TIÊU CỐT LÕI
Đảm bảo hệ thống backend có chất lượng mã nguồn đạt chuẩn "Clean Code", bảo mật tuyệt đối dữ liệu người dùng và sẵn sàng kiến trúc cho việc mở rộng 1 triệu users.

---

## 📅 LỘ TRÌNH CHI TIẾT

### SPRINT 1: CLEAN CODE & SECURITY AUDIT
- **Xử lý Cognitive Complexity (S3776)**: 
    - Phân tách các hàm lồng nhiều `if/else`, `switch/case` thành các Strategy Pattern hoặc Private Methods.
    - Mục tiêu: Điểm complexity mỗi hàm < 15.
- **Unit Test Coverage**:
    - Viết JUnit 5 + Mockito cho `AuthService` và `ProductService`.
    - Tập trung vào các hàm tính toán giá, logic duyệt bài.
- **Security Check**: Sử dụng SonarQube quét các lỗi "Injection", "Hardcoded secrets".

### SPRINT 2: DATABASE & LOGIC OPTIMIZATION
- **Query Optimization**: 
    - Sử dụng `EXPLAIN ANALYZE` để tìm các query chậm.
    - Đánh Index cho: `slug`, `category_id`, `status`, `created_at`.
- **Connection Pooling**: Tinh chỉnh HikariCP (maximumPoolSize, idleTimeout) để chịu tải 10.000 CCU.
- **Mass Assignment**: Rà soát 100% Controller, đảm bảo chỉ sử dụng DTO, không expose Entity.

### SPRINT 3: ARCHITECTURE FOR 1 MILLION USERS
- **Database Read/Write Splitting**: 
    - Cấu hình đa nguồn dữ liệu (AbstractRoutingDataSource) để tách biệt luồng Đọc và Ghi.
- **Multi-Level Caching**:
    - Tầng 1: Caffeine Cache (Local Memory) cho các dữ liệu ít thay đổi.
    - Tầng 2: Redis cho các dữ liệu cần đồng bộ giữa các node.
- **Stateless Architecture**: Đảm bảo không lưu trữ bất kỳ trạng thái nào trong bộ nhớ server, cho phép bật/tắt node tự động.

---

## 🛠️ CÔNG CỤ & KỸ THUẬT
- **IDE**: IntelliJ IDEA + SonarLint.
- **Testing**: JUnit 5, Mockito, AssertJ.
- **DB**: PostgreSQL, Flyway, Hibernate Profiles.
- **Security**: Spring Security, JWT Rotation, OWASP Dependency-Check.

## 📈 CHỈ SỐ ĐO LƯỜNG (KPI)
- **SonarQube Quality Gate**: Pass.
- **Code Coverage**: > 80%.
- **Vulnerabilities**: 0.
- **API Response Time**: < 200ms (p95).
