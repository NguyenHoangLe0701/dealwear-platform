# 🎨 ROADMAP: DUY CƯỜNG - FRONTEND & UAT (SPRINT 1-3)

## 🎯 MỤC TIÊU CỐT LÕI
Tối ưu hóa tuyệt đối trải nghiệm người dùng trên mọi thiết bị, đảm bảo luồng nghiệp vụ không lỗi (Zero Bug) và tạo ra giao diện đẳng cấp thu hút 1 triệu người dùng.

---

## 📅 LỘ TRÌNH CHI TIẾT

### SPRINT 1: UAT & ACCESSIBILITY AUDIT
- **Manual Testing (UAT)**: 
    - Kiểm thử 100% các nút bấm, form đăng ký, đăng bán đồ cũ.
    - Test trên 3 trình duyệt chính: Chrome, Safari (iOS), Samsung Internet.
- **Accessibility (A11y)**: 
    - Đảm bảo 100% S6848 violations được xử lý (Sử dụng đúng thẻ button, link).
    - Kiểm tra màu tương phản (Contrast ratio) đạt chuẩn WCAG.
- **Error Handling**: Thiết kế và code các trang Error 404, 500, No Internet thân thiện.

### SPRINT 2: DEVICE COMPATIBILITY & SPEED
- **Real-device Testing**: 
    - Mượn/Sử dụng máy thật iPhone 13+, Samsung S22+, iPad để test độ mượt của hiệu ứng Framer Motion.
    - Fix các lỗi "Z-index" hoặc "Sticky" bị nhảy trên trình duyệt mobile.
- **Speed Optimization**: 
    - Triển khai Lazy Loading cho ảnh sản phẩm.
    - Tối ưu Font loading (Inter/Outfit) để tránh hiện tượng chữ bị nhảy (FOUT).

### SPRINT 3: LUXURY UI & 1M USER ENGAGEMENT
- **Premium Aesthetics Upgrade**: 
    - Triển khai hiệu ứng "Parallax" nhẹ nhàng và các chuyển cảnh mượt mà giữa các trang.
    - Tạo giao diện Dark Mode tự động dựa trên cài đặt hệ thống người dùng.
- **Conversion Rate Optimization (CRO)**:
    - Làm nổi bật nút "Mua ngay Shopee" bằng các hiệu ứng Pulse/Glow tinh tế.
- **SEO & Social Sharing**:
    - Cấu hình OpenGraph (OG Meta tags) để khi share link lên Facebook/Zalo sẽ hiển thị ảnh sản phẩm đẹp mắt.
    - Đạt điểm Lighthouse SEO: 100/100.

---

## 🛠️ CÔNG CỤ & KỸ THUẬT
- **Framework**: Vite, React 19.
- **Styling**: Tailwind CSS 4, Framer Motion.
- **Analysis**: Google Lighthouse, PageSpeed Insights.
- **Compatibility**: BrowserStack (nếu có) hoặc Chrome DevTools Emulation.

## 📈 CHỈ SỐ ĐO LƯỜNG (KPI)
- **Lighthouse Performance**: > 95.
- **Mobile Friendliness**: 100%.
- **Average Page Load Time**: < 1.2s.
- **Conversion Click Rate**: Tăng 15%.
