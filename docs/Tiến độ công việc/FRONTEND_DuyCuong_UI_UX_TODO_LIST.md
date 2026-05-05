# 🎨 CHIẾN LƯỢC & TODO LIST PHÁT TRIỂN UI/UX FRONTEND TỔNG THỂ (CHUẨN CHUYÊN NGHIỆP)
*Tài liệu này là kim chỉ nam để triển khai toàn bộ Giao diện Front-end (Customer + Admin) cho hệ thống DealWear, tối ưu hóa cho mô hình Affiliate & Chợ Đồ Cũ.*

---

## 🏗️ PHẦN 1: KIẾN TRÚC & NỀN TẢNG (FOUNDATION)
*Làm phần này trước để tạo bộ móng vững chắc cho code Frontend, tránh code rác và CSS lộn xộn.*

- [ ] **1. Thiết lập Design System (Hệ thống thiết kế):**
  - Khai báo file CSS toàn cục (`index.css` hoặc `tailwind.config.js`).
  - Định nghĩa **Bảng màu (Color Palette)** chuẩn: Màu chính (Primary - Vd: Xanh Mint/Đen), Màu nền (Background), Màu lỗi/thành công.
  - Định nghĩa **Typography**: Dùng font chữ hiện đại (Inter, Roboto hoặc Outfit) thay vì font mặc định trình duyệt.
- [ ] **2. Tái sử dụng UI Components (Dùng chung):**
  - Xây dựng component `Button` (Primary, Secondary, Outline, Disabled).
  - Xây dựng component `Card` (Dùng để hiển thị từng sản phẩm).
  - Xây dựng component `Modal` & `Toast Notification` (Thông báo góc màn hình).
- [ ] **3. Cấu hình Axios & API Interceptors:**
  - Viết Interceptor bắt tự động gắn `Authorization: Bearer <token>` vào mọi request.
  - Xử lý lỗi 401 (Hết hạn Token): Tự động đẩy người dùng về trang Đăng nhập hoặc dùng Refresh Token.
- [ ] **4. Cấu hình Routing & Bảo mật Tuyến đường (Protected Routes):**
  - Tách luồng: Public Route (Trang chủ, Chi tiết), Private Route (Đăng bài đồ cũ), Admin Route (Dashboard).

---

## 🛒 PHẦN 2: KHU VỰC KHÁCH HÀNG (END-USER STOREFRONT)
*Tập trung 100% vào trải nghiệm **Khám phá (Discovery)**. Giao diện phải cuốn hút, hình ảnh to, vuốt mượt trên Mobile.*

### 2.1. Authentication (Xác thực)
- [ ] **Trang Đăng Nhập / Đăng Ký:** Giao diện tối giản (Minimalist), hỗ trợ đăng nhập nhanh bằng Google (Nút "Đăng nhập với Google" nổi bật).
- [ ] **Quên mật khẩu / Xác thực Email:** Giao diện nhập mã OTP rõ ràng.

### 2.2. Trang Chủ (Discovery Hub)
- [ ] **Layout Mobile-First:** Thiết kế dạng lưới (Grid/Masonry) tương tự Pinterest hoặc vuốt dọc như Instagram/TikTok.
- [ ] **Phân khu Rõ Ràng (Tabs):**
  - Tab 1: **"🔥 Deal Mới Nhất"** (Affiliate từ Shopee).
  - Tab 2: **"♻️ Chợ Đồ Cũ"** (Second-hand).
- [ ] **Skeleton Loading:** Khi đang load data từ API, hiển thị các khối xám nhấp nháy (Skeleton) thay vì vòng tròn xoay vòng nhàm chán.

### 2.3. Trải nghiệm Chi tiết Sản phẩm Affiliate
- [ ] **Hiển thị Hình ảnh:** Slider ảnh to, zoom được khi chạm vào.
- [ ] **Tối ưu Call-to-Action (Nút mua):** Một nút bấm khổng lồ nằm cố định ở cuối màn hình (Sticky Bottom bar trên Mobile) với dòng chữ: **"👉 Nhận Ưu Đãi Trên Shopee"**.
- [ ] **Hiển thị thông tin giá:** Gạch bỏ giá gốc thật mờ, làm nổi bật giá đã Sale + Nhãn % Giảm giá màu đỏ rực.

### 2.4. Trải nghiệm Đăng Bán Đồ Cũ (Second-hand Flow)
- [ ] **Form Đăng Bài Chuẩn UX:** 
  - Kéo thả để upload ảnh (tối đa 5-6 ảnh). Có preview ảnh ngay lập tức.
  - Dropdown chọn Tình trạng (Mới 100%, 99%, Cũ).
  - Khung nhập Số điện thoại hoặc Link Zalo liên hệ.
- [ ] **Compress Ảnh phía Client:** Nén ảnh nhẹ đi (giảm dung lượng trước khi gọi API upload lên Cloud) để tăng tốc độ phản hồi.

### 2.5. Trải nghiệm Mua Đồ Cũ
- [ ] **Thông tin người bán:** Hiển thị Avatar, Tên, Ngày tham gia (tạo độ tin cậy).
- [ ] **Bảo vệ quyền riêng tư (Masking):** Nút **"Hiển thị số điện thoại"**. Ban đầu ẩn `090****123`, khách bấm vào mới hiện full số (có thể kết hợp gọi API đếm số lượt click).
- [ ] **Cảnh báo Lừa đảo:** Hiển thị popup nhỏ (Warning) nhắc nhở khách hàng: *"DealWear không thu tiền, vui lòng kiểm tra kỹ hàng trước khi giao dịch trực tiếp"*.

---

## 👑 PHẦN 3: KHU VỰC QUẢN TRỊ (ADMIN DASHBOARD)
*Khu vực này không cần quá đẹp, nhưng UX phải Cực Kỳ Nhanh và Rõ Ràng để thao tác xử lý công việc hiệu quả.*

- [ ] **1. Màn hình Tổng quan (Overview / Analytics):**
  - Hiển thị 4 con số to: Tổng User, Số bài Đồ Cũ chờ duyệt, Tổng Lượt Click Affiliate ra Shopee hôm nay, Số Deal Shopee đang chạy.
- [ ] **2. Module Quản lý Kiểm duyệt Đồ Cũ (Moderation Board):**
  - Giao diện bảng (Table) hoặc thẻ (Cards) danh sách bài đang chờ duyệt.
  - Nút hành động nhanh:
    - `[✅ DUYỆT]` (Màu xanh) -> Bấm là public luôn lên web.
    - `[❌ TỪ CHỐI]` (Màu đỏ) -> Bấm là hiện popup yêu cầu chọn lý do (Hình ảnh phản cảm, Đăng giá ảo...).
- [ ] **3. Module Quản lý Deal Affiliate:**
  - **Tool Nhúng (Importer):** Giao diện có 1 ô Input to: *"Dán link Shopee vào đây"*, kèm 1 nút **"Kéo dữ liệu"**. Khi bấm, tự động hiện form đã điền sẵn Tên, Ảnh, Giá (để Admin duyệt lại rồi lưu).
  - Bảng quản lý các Deal đang chạy (Hỗ trợ ẩn, xóa deal hết hạn).
- [ ] **4. Quản lý Người dùng (User Management):**
  - Bảng danh sách User. Có nút `[Khóa Tài Khoản]` (Ban User) để xử lý các thành phần spam hoặc lừa đảo đồ cũ.

---

## ⚡ PHẦN 4: TIÊU CHUẨN KỸ THUẬT & HIỆU NĂNG CAO (PRODUCTION READY)
*Checklist bắt buộc để web không bị chê là "web sinh viên".*

- [ ] **Mobile Responsiveness (Bắt buộc 100%):** Bấm F12 chuyển sang chế độ Mobile (iPhone 14/15), nếu chữ bị lệch, ảnh thò ra ngoài là FAILED. Mọi thứ phải vừa vặn.
- [ ] **Micro-Animations:** 
  - Hover chuột vào Sản phẩm -> Hơi nổi nhẹ (Box-shadow) hoặc Zoom ảnh lên 105%.
  - Bấm nút -> Có hiệu ứng Ripple (gợn sóng) hoặc nút hơi lún xuống.
- [ ] **Error Boundaries & Trạng thái rỗng (Empty States):**
  - Khi API bị lỗi sập mạng, không được trắng xóa trang, phải hiện giao diện 404 hoặc "Đã có lỗi xảy ra với máy chủ, vui lòng thử lại sau".
  - Khi Danh mục chưa có sản phẩm nào, phải hiện hình minh họa vui nhộn + dòng chữ *"Chưa có món đồ nào ở đây cả"*.
- [ ] **SEO & Thẻ Meta:**
  - Tự động thay đổi `<title>` trang (Ví dụ vào sản phẩm Áo thun thì title tab trình duyệt phải đổi thành "Áo Thun XYZ - DealWear").
  - Thêm Open Graph tags để khi copy link Share qua Facebook/Zalo, nó hiện sẵn Hình ảnh và Tên sản phẩm đẹp mắt.
