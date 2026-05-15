# Hướng Dẫn Commit & Lộ Trình Phát Triển Hệ Thống

Tài liệu này giúp bạn quản lý các thay đổi mã nguồn hiện tại và định hướng các chức năng cần xây dựng tiếp theo để biến DealWear thành một nền tảng Affiliate chuyên nghiệp.

---

## 1. Danh Sách Commit Khuyến Nghị (Git Commits)

Để quản lý code tốt, bạn nên chia các thay đổi thành các commit nhỏ theo đúng chức năng:

| File Thay Đổi | Loại Commit | Nội dung Commit Message (Tiếng Việt) |
| :--- | :--- | :--- |
| `ProductsPage.jsx` | `feat(ui)` | Cập nhật logic nhập liệu giá tiền và kiểm tra dữ liệu đầu vào (hỗ trợ định dạng VN) |
| `application.yml`, `ShopeeSimulationJob.java` | `perf(affiliate)` | Tối ưu hóa số lượng kết nối Database và tạm tắt Job giả lập đơn hàng mặc định |
| `AffiliateProductService.java`, `AffiliateProductController.java` | `refactor(sonar)` | Sửa các lỗi SonarQube (S112, S1452, S6204) và bổ sung log lỗi chi tiết |
| `RbacFilter.java` (Gateway) | `fix(auth)` | Cải tiến bộ lọc phân quyền Admin/User linh hoạt hơn (hỗ trợ cả ADMIN và ROLE_ADMIN) |
| `application.properties` (Auth) | `config(dev)` | Tăng thời gian sống của Token lên 24 giờ để thuận tiện cho việc lập trình |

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
