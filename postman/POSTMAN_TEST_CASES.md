# DealWear Platform - API Testing Suites

Tài liệu này mô tả chi tiết bộ Postman Collections được thiết kế dành riêng cho môi trường **Production**. Bộ test này đóng vai trò là một khung Integration Test hoàn chỉnh với **68 Test Cases (Kịch bản API)** bao phủ toàn bộ các microservices của hệ thống DealWear.

## 📊 Tổng Quan Các Kịch Bản Kiểm Thử (68 Test Cases)

Bộ Postman được chia thành 7 collections tương ứng với 7 microservices, kết hợp giữa **Happy Path** (luồng chuẩn) và **BVA (Boundary Value Analysis)** (luồng lỗi, kiểm tra biên).

### 1. 🛡️ Auth Service (17 Test Cases)
*   **Authentication (8):** Send OTP, Đăng ký thành công, Đăng nhập, Refresh Token, Đăng xuất. 
    * *Negative/BVA Cases:* Đăng ký với mật khẩu yếu, Gửi OTP với Email sai định dạng, Đăng nhập sai thông tin.
*   **Password Management (3):** Quên mật khẩu, Xác thực mã OTP reset, Đặt lại mật khẩu mới.
*   **Profile & Session (4):** Lấy thông tin user hiện tại (Me), Cập nhật Profile, Lấy danh sách session đăng nhập, Thu hồi (Revoke) session.
*   **Admin Actions (2):** Lấy danh sách tất cả Users, Tạo User mới với quyền hạn (Role) chỉ định.

### 2. 🛍️ Product Service (15 Test Cases)
*   **Partner Shop (5):** Tạo Shop, Lấy danh sách Shop, Lấy chi tiết Shop theo ID, Cập nhật thông tin, Xóa Shop.
*   **Shop Product (4):** Thêm sản phẩm vào Shop, Lấy danh sách sản phẩm của Shop, Cập nhật sản phẩm, Xóa sản phẩm.
*   **Admin Moderation (5):** Lấy danh sách sản phẩm chờ duyệt, Lọc sản phẩm theo trạng thái, Thống kê số lượng, Duyệt sản phẩm, Từ chối sản phẩm (kèm lý do).
*   **Webhook (1):** API nhận dữ liệu sản phẩm từ hệ thống Crawl (Shopee/Lazada).

### 3. 🔗 Affiliate Service (13 Test Cases)
*   **Product Management (4):** Lấy danh sách sản phẩm Affiliate, Thêm mới (Admin), Cập nhật (Admin), Xóa sản phẩm.
*   **Tracking & Security (2):** Tạo Secure Link (băm mã HMAC), Chuyển hướng an toàn (Redirect - có cơ chế Rate Limit và Anti-Bot).
*   **Analytics (4):** Lấy thống kê Dashboard tổng quan, Danh sách sản phẩm được click nhiều nhất, Log click gần đây, Đơn hàng gần đây.
*   **Webhook Logs (3):** Lấy danh sách webhook logs, Đồng bộ đơn hàng thủ công, Endpoint nhận Webhook trạng thái đơn từ Shopee.

### 4. 🔔 Notification Service (7 Test Cases)
*   **User Notifications (3):** Lấy danh sách thông báo của User, Lấy số lượng thông báo chưa đọc, Đánh dấu thông báo đã đọc.
*   **Admin Trigger (2):** Bắn thông báo đơn lẻ, Gửi thông báo chiến dịch (Campaign) hàng loạt.
*   **Shopee Crawler (2):** Kích hoạt hệ thống quét deal Shopee thủ công, Lấy danh sách deal mới nhất.

### 5. 🤖 AI Service (7 Test Cases)
*   **Recommendation (3):** Gợi ý sản phẩm cá nhân hóa, Danh sách Hot Deals trong ngày, Sản phẩm Trending.
*   **Copywriter & SEO (3):** AI sinh nội dung Marketing tự động, Tạo Meta Data SEO, Gợi ý Hashtags phù hợp.
*   **Chat Assistant (1):** Endpoint gửi tin nhắn và nhận phản hồi từ AI Shopping Assistant.

### 6. 👤 User Service (5 Test Cases)
*   **User Management:** Lấy danh sách người dùng (hỗ trợ phân trang và lọc).
*   **Profile:** Lấy profile người dùng nội bộ hệ thống.
*   **Admin Operations:** Cập nhật trạng thái User (Active/Inactive), Xóa User đơn lẻ, Xóa User hàng loạt (Batch Delete).

### 7. 🔍 Search Service (4 Test Cases)
*   **Search Engine:** Tìm kiếm Full-text (được thiết kế có cơ chế fallback về PostgreSQL nếu Elasticsearch gặp sự cố).
*   **Filters:** Tìm kiếm theo danh mục (Category).
*   **Index Operations:** Đẩy sản phẩm mới vào Index (phục vụ Testing nội bộ), Xóa sản phẩm khỏi Index.

---

## 🚀 Hướng Dẫn Mở Rộng & Tự Động Hóa (Automation Testing)

68 Test Cases trên cung cấp bộ khung vững chắc cho nền tảng. Để đạt chuẩn **Production Grade**, bạn có thể sử dụng Postman để thực hiện các bài test nâng cao:

1. **Data-Driven Testing:** Sử dụng file `CSV` hoặc `JSON` trên tính năng **Collection Runner** của Postman để truyền hàng nghìn bộ dữ liệu đầu vào.
2. **Quét Cạn Biên (BVA Extreme):** 
   - Truyền giá trị giá (price) âm hoặc bằng 0.
   - Thử nghiệm chuỗi mô tả (description) dài hơn 5000 ký tự.
   - Thử nghiệm các đoạn mã script độc hại (XSS) vào các trường nhập văn bản để kiểm tra bộ lọc hệ thống.
3. **Load Testing:** Sử dụng Postman CLI (hoặc export ra JMeter/K6) để mô phỏng hàng nghìn user truy cập đồng thời vào các API tìm kiếm hoặc affiliate redirect.
