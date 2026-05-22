# 📊 Kế Hoạch Triển Khai Hệ Thống Hoa Hồng (Affiliate Commission System)

Tài liệu này chi tiết các bước cần thiết để xây dựng một hệ thống đối soát hoa hồng chuyên nghiệp, sẵn sàng cho việc kiếm tiền thực tế từ Shopee Affiliate.

---

## 🏗️ Giai đoạn 1: Xây dựng nền tảng Dữ liệu (Database & Entity)
Mục tiêu: Thiết lập cấu trúc lưu trữ đơn hàng và hoa hồng.

- [x] Phân tích cấu trúc dữ liệu Shopee Open API (Order Response).
- [x] Thiết kế Entity `AffiliateOrder`:
    - `id`: Định danh duy nhất.
    - `orderSn`: Mã đơn hàng từ Shopee (Order Serial Number).
    - `clickId`: ID của Click tương ứng (Foreign Key đến `AffiliateClickLog`).
    - `productId`: Sản phẩm được mua.
    - `orderTime`: Thời gian phát sinh đơn hàng.
    - `status`: Trạng thái đơn (PENDING, COMPLETED, CANCELLED).
    - `orderValue`: Giá trị đơn hàng.
    - `commission`: Số tiền hoa hồng thực nhận.
- [x] Viết Migration Script (Flyway) để tạo bảng `affiliate_orders` (`V3__create_affiliate_orders_table.sql`).
- [x] Xây dựng `AffiliateOrderRepository` và các bộ lọc (Filter) theo thời gian/trạng thái.

> **Ghi chú triển khai:** Đã thiết lập xong JPA Entity và Repository. Bảng `affiliate_orders` đã sẵn sàng nhận dữ liệu đối soát.

---

## 🔗 Giai đoạn 2: Cơ chế Theo dõi & Gắn thẻ (Tracking & Tagging)
Mục tiêu: Đảm bảo mọi đơn hàng phát sinh đều có thể truy vết về Click của người dùng.

- [x] Nâng cấp luồng Redirect: Gắn `clickId` vào tham số `sub_id` khi chuyển hướng sang Shopee.
- [x] Cấu hình cơ chế lưu trữ Session lâu dài (Cookie/LocalStorage) để bám đuổi người dùng trong 7 ngày (theo chính sách Shopee).
- [x] Ghi nhận thêm thông tin thiết bị (User Agent, IP) vào `AffiliateClickLog` để tăng độ chính xác khi đối soát thủ công.

> **Ghi chú triển khai:** Luồng redirect tại `AffiliateProductController` đã được nâng cấp. Bây giờ mỗi link Shopee đều mang theo `sub_id` là ID của log click trong DB của chúng ta.

---

## ⚙️ Giai đoạn 3: Bộ máy Đối soát (Reconciliation Engine)
Mục tiêu: Tự động hóa việc khớp lệnh giữa Click và Đơn hàng.

- [x] Xây dựng `ReconciliationService`:
    - Logic so khớp `sub_id` từ Shopee với `clickId` trong hệ thống.
    - Logic tính toán hoa hồng dựa trên phần trăm chiết khấu của từng loại sản phẩm.
- [x] Triển khai `ShopeeOrderMockService`: Mô phỏng dữ liệu Shopee (Job `ShopeeSimulationJob`).
- [x] Viết Scheduled Job (`@Scheduled`): Tự động quét và cập nhật trạng thái đơn hàng mỗi 30 giây (trong demo).
- [x] Xử lý các trường hợp ngoại lệ: Click ảo, đơn hàng bị trùng, đơn hàng không có `sub_id`.

> **Ghi chú triển khai:** Đã hoàn thành bộ máy đối soát tự động. Job giả lập sẽ tạo ra các đơn hàng từ 5 click gần nhất để demo tính năng.

---

## 🖥️ Giai đoạn 4: Dashboard & Báo cáo Tài chính
Mục tiêu: Hiển thị minh bạch dòng tiền cho Admin.

- [x] Hoàn thiện trang **"Đối soát Hoa hồng"** (CommissionsPage.jsx):
    - Danh sách đơn hàng chi tiết.
    - Trạng thái thanh toán (Đã về ví / Chờ duyệt / Bị hủy).
- [x] Tích hợp biểu đồ tăng trưởng hoa hồng thực tế (thay thế dữ liệu mẫu).
- [x] Tính toán chỉ số **ROI** (Return on Investment) cho từng chiến dịch Marketing.
- [x] Chức năng xuất báo cáo (Excel/PDF) để làm báo cáo tốt nghiệp.

> **Ghi chú triển khai:** Trang Đối soát đã hoạt động 100% với dữ liệu thật từ DB. Các thẻ thống kê (Tổng hoa hồng, Đang chờ) đã được nối vào Backend.

---

## 🚀 Giai đoạn 5: Kết nối Sản xuất (Shopee Open API)
Mục tiêu: Đưa hệ thống vào hoạt động thực tế.

- [ ] Đăng ký Shopee Open API Partner (Console).
- [ ] Cấu hình HMAC Signature cho các request gọi đến Shopee.
- [ ] Triển khai Webhook: Nhận thông báo đơn hàng từ Shopee ngay lập tức (Real-time update).
- [ ] Security Audit: Bảo mật API Key và thông tin tài chính.

---

> [!NOTE]
> Tài liệu này được tạo tự động để hỗ trợ quá trình thực hiện đồ án tốt nghiệp. Hãy đánh dấu tích vào các ô khi hoàn thành từng phần code.
