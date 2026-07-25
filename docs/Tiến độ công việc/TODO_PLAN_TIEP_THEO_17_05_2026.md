# 📋 KẾ HOẠCH HÀNH ĐỘNG TIẾP THEO (CẬP NHẬT NGÀY 17/05/2026)
*Tài liệu này dựa trên rà soát thực tế mã nguồn và tiến độ của Duy Cường, tập trung vào việc hoàn thiện các tính năng cốt lõi và tối ưu trải nghiệm người dùng.*

---

## 🔍 1. TỔNG KẾT TRẠNG THÁI HIỆN TẠI

### **✅ Đã Hoàn Thành:**
- **Hạ tầng (Infrastructure):** Gateway, Config Server, Service Discovery, Zipkin, Prometheus, Grafana vận hành ổn định.
- **Backend (Product Service):** Đã có Redis Caching, tích hợp Actuator. Các Controller cho PartnerShop và Moderation đã có khung.
- **Frontend (Foundations):** Design System hoàn chỉnh, HomePage đẹp, các trang Public/Auth/Admin đã có cấu trúc file.

### **⚠️ Những Phần Còn Thiếu/Cần Hoàn Thiện:**
- **Logic Nghiệp vụ:** Thiếu logic xử lý Affiliate Tracking và Refresh Token.
- **Trải nghiệm Admin:** Các trang quản trị chưa kết nối API thật để xử lý duyệt bài.
- **Tính năng nâng cao:** Nén ảnh phía client và hiệu ứng Framer Motion chưa triển khai.

---

## 📅 2. CHI TIẾT CÁC NHÓM CÔNG VIỆC (TODO LIST)

### 🛠️ NHÓM 1: THÔNG LUỒNG NGHIỆP VỤ (Backend & Integration)
*Mục tiêu: Đảm bảo hệ thống "chạy" được thực tế.*

| STT | Công việc | Chi tiết | Ưu tiên |
| :--- | :--- | :--- | :--- |
| 1 | **Kết nối Webhook Crawler** | ĐÃ HOÀN THÀNH: Hoàn thiện `CrawlWebhookController` để nhận data. | ✅ |
| 2 | **Affiliate Logic** | Triển khai gắn tracking ID tự động vào link Shopee/Lazada trong `affiliate-service`. | ⭐⭐⭐⭐⭐ |
| 3 | **Auth Upgrade** | Triển khai Token Rotation (Refresh Token) để tăng tính bảo mật. | ⭐⭐⭐⭐ |
| 4 | **API Testing** | Viết Unit Test cho luồng Đăng bài đồ cũ và Duyệt bài. | ⭐⭐⭐ |

### 🎨 NHÓM 2: TỐI ƯU TRẢI NGHIỆM (Frontend & UI/UX)
*Mục tiêu: Tăng tính chuyên nghiệp và "WOW" cho người dùng.*

| STT | Công việc | Chi tiết | Ưu tiên |
| :--- | :--- | :--- | :--- |
| 1 | **Kết nối Admin API** | Kết nối `SecondhandAdminPage` với API để thực hiện Duyệt/Từ chối bài thật. | ⭐⭐⭐⭐⭐ |
| 2 | **Client Image Compression** | Tích hợp nén ảnh trước khi upload tại trang Đăng bài đồ cũ. | ⭐⭐⭐⭐ |
| 3 | **Framer Motion** | Thêm micro-animations khi cuộn trang và hover sản phẩm. | ⭐⭐⭐⭐ |
| 4 | **Mobile Optimization** | Kiểm tra và fix các lỗi hiển thị trên màn hình nhỏ (F12 Mobile test). | ⭐⭐⭐⭐ |

### 🛡️ NHÓM 3: PRODUCTION READY (DevOps & Security)
*Mục tiêu: Sẵn sàng đưa lên môi trường thực tế.*

| STT | Công việc | Chi tiết | Ưu tiên |
| :--- | :--- | :--- | :--- |
| 1 | **Supabase RLS** | Cấu hình Row Level Security để bảo vệ dữ liệu ở tầng DB. | ⭐⭐⭐⭐ |
| 2 | **Nginx Configuration** | Chuẩn bị file cấu hình Nginx cho Gateway (HTTPS, Reverse Proxy). | ⭐⭐⭐ |

---

## 💡 LỜI KHUYÊN CHO CƯỜNG
1. **Focus:** Hãy tập trung dứt điểm **Task 1 của Nhóm 1 & 2** trước. Khi dữ liệu Crawler đổ về được và Admin duyệt được bài, dự án sẽ coi như đã "thông mạch".
2. **"Nước sơn":** Đừng quá sa đà vào hiệu ứng nếu logic backend chưa chạy. Hãy để các hiệu ứng Framer Motion vào giai đoạn cuối cùng của Sprint.

---
*Người lập kế hoạch: Antigravity AI Assistant*
