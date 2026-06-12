# Hướng Dẫn Commit & Lộ Trình Phát Triển Hệ Thống

Tài liệu này giúp bạn quản lý các thay đổi mã nguồn hiện tại và định hướng các chức năng cần xây dựng tiếp theo để biến DealWear thành một nền tảng Affiliate chuyên nghiệp.

---

## 1. Danh Sách Commit Khuyến Nghị (Git Commits)

Dưới đây là các thay đổi quan trọng vừa thực hiện để đưa hệ thống lên chuẩn Production. Bạn nên commit theo thứ tự này:

| Phạm vi | Loại Commit | Nội dung Commit Message (Tiếng Việt) | Các file cụ thể |
| :--- | :--- | :--- | :--- |
| **Hạ tầng & Common** | `feat(infra)` | Củng cố hạ tầng: Cập nhật thư viện dùng chung, xử lý lỗi tập trung và cấu hình Gateway | `docker-compose.yml`, `common-lib/pom.xml`, `AuditLog.java`, `AuditLogAspect.java`, `GlobalExceptionHandler.java`, `gateway/application.properties`, `auth-service/pom.xml`, `search-service/application.yml`, `datasource.yml` |
| **Nghiệp vụ Affiliate** | `feat(affiliate)` | Hệ thống Affiliate: Triển khai toàn diện tính năng quản lý sản phẩm, đơn hàng và đối soát | `affiliate-service/pom.xml`, `AffiliateProductController.java`, `AffiliateProductService.java`, `ReconciliationService.java`, `AffiliateOrder.java`, `AffiliateClickLog.java`, `AffiliateSyncJob.java`, `ShopeeSimulationJob.java`, `AffiliateProductRequestDTO.java`, `db/migration/` (V1, V2, V3, V4) |
| **Bảo mật (Security)** | `sec(security)` | Bảo mật: Tích hợp phân quyền RBAC và cơ chế xác thực nội bộ giữa các service | `RbacFilter.java`, `AffiliateConfig.java`, `DatabaseHealthFixer.java`, `InternalSecurityConfig.java`, `RoleHeaderAuthenticationFilter.java`, `SecurityConfig.java`, `WebhookLogController.java`, `WebhookLogService.java` |
| **Bảo mật (Security)** | `sec(config)` | Bảo mật Cấu hình: Tích hợp Jasypt mã hóa toàn bộ Database/Redis/Mail với chuẩn AES-256 | `JasyptManualTest.java`, `.env`, `docker-compose.yml`, `*.yml` |
| **Giao diện (Frontend)** | `feat(frontend)` | Giao diện: Hoàn thiện bảng điều khiển Admin, quản lý sản phẩm và báo cáo hoa hồng | `App.jsx`, `ProductCard.jsx`, `CommissionsPage.jsx`, `DashboardPage.jsx`, `ProductsPage.jsx`, `ReportsPage.jsx`, `ProductDetailPage.jsx`, `ProductContext.jsx` |

---

## 2. Lộ Trình Phát Triển Chi Tiết (Product Roadmap)

Dưới đây là các tính năng được đề xuất để hoàn thiện hệ thống Admin và tăng trải nghiệm người dùng:

### 🟩 Giai đoạn 1: Hoàn thiện Quản lý Sản phẩm (High Priority)

- [ ] **Tích hợp Media Manager:** Không chỉ là upload ảnh, mà xây dựng một thư viện ảnh (Media Library) để Admin có thể tái sử dụng hình ảnh cho nhiều sản phẩm.
- [ ] **Quản lý Danh mục Đa cấp (Tree Category):** Hỗ trợ danh mục Cha - Con (Ví dụ: Thời trang -> Nam -> Giày).
- [ ] **Bộ lọc Nâng cao (Advanced Filter):** Cho phép Admin lọc sản phẩm theo khoảng giá, số lượng click, tỷ lệ hoa hồng hoặc trạng thái kho hàng.
- [ ] **Hệ thống Nhãn (Product Tags):** Tạo các nhãn "Bán chạy", "Hot Deal", "Flash Sale" để nổi bật sản phẩm trên trang chủ.

### 🟦 Giai đoạn 2: Báo cáo & Thống kê (Analytics & Reports)

- [ ] **Dashboard Real-time:** Kết nối WebSocket để cập nhật số lượng Clicks và Đơn hàng ngay lập tức mà không cần F5 trang.
- [ ] **Báo cáo chuyên sâu (Deep Analytics):** Thống kê xem User đến từ nguồn nào (Facebook, Google, hay trực tiếp) để đánh giá hiệu quả Marketing.
- [ ] **Xuất báo cáo đa định dạng:** Ngoài Excel, hỗ trợ xuất báo cáo PDF có đóng dấu logo của DealWear cho các đối tác.
- [ ] **Lịch sử hoạt động (Audit Logs):** Ghi lại Admin nào đã thay đổi giá sản phẩm nào, vào lúc nào để dễ dàng kiểm soát lỗi.

### 🟨 Giai đoạn 3: Hệ sinh thái AI (AI-Driven Features)

- [ ] **AI Auto-Content Generator:** Sử dụng GPT/Gemini để tự động viết mô tả sản phẩm (SEO-friendly) từ một vài từ khóa hoặc hình ảnh.
- [ ] **AI Smart Image:** Tự động xóa phông nền ảnh sản phẩm hoặc tối ưu dung lượng ảnh để web chạy nhanh hơn.
- [ ] **Gợi ý sản phẩm thông minh:** AI phân tích hành vi người dùng để hiển thị các sản phẩm "Có thể bạn cũng thích" (Cross-sell/Up-sell).
- [ ] **Chatbot Admin Support:** Một con Bot hỗ trợ Admin tra cứu nhanh doanh thu hoặc tình trạng hệ thống qua câu lệnh tự nhiên (Ví dụ: "Doanh thu hôm nay bao nhiêu?").

### 🟧 Giai đoạn 4: Công cụ Affiliate & Marketing (Growth)

- [ ] **Clovers / Link Masking:** Tạo link rút gọn đẹp mắt (Ví dụ: `dealwear.vn/go/iphone15`) thay vì link Shopee dài loằng ngoằng.
- [ ] **Deeplink Generator Tool:** Công cụ giúp Admin dán bất kỳ link Shopee/Lazada nào vào là tự động tạo ra link Affiliate của mình.
- [ ] **Quản lý Chiến dịch (Campaigns):** Tạo các chiến dịch theo mùa (Tết, Black Friday) với landing page riêng biệt.
- [ ] **Hệ thống Thông báo (Notification Center):** Gửi thông báo đẩy (Push) hoặc Email/Telegram mỗi khi có đơn hàng mới phát sinh.

### 🟥 Giai đoạn 5: Quản trị Hệ thống & Bảo mật (Ops)

- [ ] **Health Check Dashboard:** Hiển thị tình trạng sống/chết của các Microservices (Auth, Product, Affiliate...) ngay trên Admin.
- [ ] **Quản lý Cấu hình động:** Thay đổi Logo, Tên website, Hotline hoặc thông tin SEO trực tiếp từ Admin mà không cần sửa code.
- [ ] **Hệ thống Phân quyền (RBAC) chi tiết:** Phân quyền nhân viên (Ví dụ: Nhân viên chỉ được xem sản phẩm, không được xem doanh thu).
- [ ] **Sao lưu dữ liệu tự động (Auto-Backup):** Chức năng backup Database hàng ngày và cho phép Admin tải về bản backup.

---

## 3. Gợi ý ưu tiên thực hiện (Quick Wins)

Nếu bạn thấy Admin đang trống, hãy bắt đầu với 3 việc này trước:

1. **Media Manager:** Để Admin không phải dán link ảnh thủ công nữa.
2. **Dashboard Real-time:** Để mở trang Admin lên thấy số nhảy liên tục, tạo cảm giác hệ thống đang "sống".
3. **Audit Logs:** Để tạo nền tảng quản lý chuyên nghiệp cho team nhiều người.

---
*Tài liệu được biên soạn bởi Antigravity AI - Đồng hành cùng dự án DealWear.*
