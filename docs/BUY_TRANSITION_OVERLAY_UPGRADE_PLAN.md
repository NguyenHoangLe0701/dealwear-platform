# 🚀 KẾ HOẠCH NÂNG CẤP MÀN HÌNH CHUYỂN HƯỚNG MUA HÀNG (BUY TRANSITION OVERLAY) CHUẨN E-COMMERCE CAO CẤP

> **Mục tiêu**: Nâng cấp trải nghiệm chuyển hướng từ **DealWear** tới **Shopee / Lazada / Cửa hàng đối tác** theo tiêu chuẩn thương mại điện tử quốc tế (tương tự StockX, Farfetch, Cashbacks). Đảm bảo tăng **niềm tin người dùng**, **tỷ lệ chốt đơn (Conversion Rate)** và **bảo mật 100%**.

---

## 📊 1. Tổng Quan Kiến Trúc & Trải Nghiệm Mới (UX Blueprint)

```
[Người dùng bấm "Mua ngay"] 
       │
       ▼
┌────────────────────────────────────────────────────────────────────────┐
│ 🌟 3D Glassmorphism Overlay (Kính mờ tối 85% + Quầng sáng Neon)       │
│                                                                        │
│ ┌────────────────┐          ⚡ Pulsing Beam ⚡         ┌────────────────┐ │
│ │  Logo DealWear │ ═════════════════════════════════> │  Logo Shopee   │ │
│ └────────────────┘   [🔒 HMAC-SHA256 Protected]       └────────────────┘ │
│                                                                        │
│ 🎁 Đã tự động gắn mã ưu đãi tốt nhất cho bạn                          │
│ 📈 Progress Bar: [████████████████████████████] 100% (1.8s)            │
└────────────────────────────────────────────────────────────────────────┘
       │
       ▼
[Tự động mở Tab Shopee chứa Link Affiliate Bảo Mật HMAC]
```

---

## 📋 2. Danh Sách Các Task Triển Khai Chi Tiết (Task Checklist)

### 🔹 Task 1: Thiết Kế Khung Giao Diện 3D Glassmorphism Tối Giản & Đẳng Cấp
- [ ] **Mô tả**: Thay thế nền trắng đơn điệu bằng lớp phủ kính mờ 3D (`backdrop-blur-2xl bg-black/85`).
- [ ] **Chi tiết kỹ thuật**:
  - Tích hợp 2 quả cầu sáng Neon chuyển động ngầm (`animate-pulseGlow`).
  - Hỗ trợ responsive hoàn hảo trên mọi kích thước màn hình (Mobile, Tablet, Desktop).
  - Tự động đóng modal nếu người dùng bấm phím `ESC`.

---

### 🔹 Task 2: Xây Dựng Cầu Nối Hai Thương Hiệu (Brand Connection Beam)
- [ ] **Mô tả**: Hiển thị trực quan luồng dữ liệu truyền từ Logo DealWear ➔ Logo Đối tác (Shopee, Lazada, TikTok Shop, Shop đối tác).
- [ ] **Chi tiết kỹ thuật**:
  - Hiển thị **Logo DealWear** bên trái và **Logo Sàn/Shop** bên phải.
  - Tia năng lượng mượt mà nối ở giữa với hiệu ứng dòng điện/hạt sáng chạy liên tục.
  - Nhận diện linh hoạt logo sàn dựa trên tên đối tác (Shopee, Lazada, TikTok Shop, Instagram Shop).

---

### 🔹 Task 3: Bổ Sung Badge Bảo Mật & Thông Báo Ưu Đãi Tự Động
- [ ] **Mô tả**: Tăng 200% niềm tin khách hàng bằng các thông tin minh bạch về bảo mật và ưu đãi.
- [ ] **Chi tiết kỹ thuật**:
  - Badge bảo mật: `🔒 Chữ ký mã hóa HMAC-SHA256 • Đã bảo vệ liên kết`.
  - Dòng thông báo ưu đãi: `🎁 Đã tự động tối ưu mã giảm giá & hoa hồng cho bạn`.
  - Nhịp rung nhẹ Haptic Feedback (`navigator.vibrate([20, 40, 20])`) trên điện thoại di động.

---

### 🔹 Task 4: Tối Ưu Tốc Độ Chuyển Hướng & Thanh Tiến Trình Dynamic
- [ ] **Mô tả**: Rút ngắn thời gian đếm ngược từ 4.0s xuống **1.8s** (chuẩn UX vàng).
- [ ] **Chi tiết kỹ thuật**:
  - Thanh tiến trình mượt 60 FPS từ `0%` ➔ `100%` trong đúng 1.8 giây.
  - Cập nhật số phần trăm nhảy từ `0% ... 45% ... 88% ... 100%`.
  - Tự động giải phóng bộ nhớ (Clear Timeout / Interval) tránh rò rỉ bộ nhớ.

---

### 🔹 Task 5: Tích Hợp Vào ProductCard & Kiểm Thử Toàn Hệ Thống
- [ ] **Mô tả**: Đưa `BuyTransitionOverlay` mới vào các trang công khai và kiểm thử thực tế.
- [ ] **Chi tiết kỹ thuật**:
  - Gắn vào `ProductCard.jsx`, `ProductDetailPage.jsx`, `PromoBanner.jsx`.
  - Kiểm thử chuyển hướng trên Google Chrome, Apple Safari, Microsoft Edge.
  - Đảm bảo 0 lỗi Console và 0 lỗi ESLint.

---

## 🧪 3. Kế Hoạch Kiểm Thử & Xác Nhận (Verification Plan)

| Kịch bản kiểm thử | Kết quả mong đợi |
| :--- | :--- |
| **Bấm nút Mua ngay trên Sản phẩm Shopee** | Hiện Overlay 3D kính mờ ➔ Hiện Logo DealWear & Shopee ➔ Chạy tiến trình 1.8s ➔ Mở Tab Shopee bảo mật. |
| **Trải nghiệm trên Điện thoại** | Nhận được nhịp rung Haptic nhẹ, giao diện căn chỉnh tròn trịa, không tràn viền. |
| **Nhấn phím ESC khi đang chờ** | Đóng Overlay và hủy chuyển hướng ngay lập tức. |
| **Chạy Lệnh Lint kiểm tra code** | `npx eslint src/ --max-warnings=0` ➔ Pass 100% không lỗi. |

---

> 📌 **Trạng thái**: *Đã sẵn sàng triển khai Task 1*.
