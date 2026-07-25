# 📋 KẾ HOẠCH HÀNH ĐỘNG TIẾP THEO (CẬP NHẬT NGÀY 16/05/2026)
*Tài liệu này tổng hợp các phần việc còn lại sau khi rà soát tiến độ của Duy Cường và toàn bộ dự án, nhằm định hướng các bước đi tiếp theo để đưa hệ thống vào Production.*

---

## 🔍 1. ĐÁNH GIÁ TIẾN ĐỘ CỦA DUY CƯỜNG

Dựa trên việc kiểm tra code và các tài liệu task:

### **Về Backend (Product Service):**
- [x] **Redis Caching:** Đã triển khai trong `PartnerShopService.java`.
- [x] **Monitoring:** Đã tích hợp Actuator và Prometheus.
- [x] **Eureka Client:** Đã cấu hình đầy đủ.
- [ ] **Xử lý Bug API:** Cần rà soát và viết test case.

### **Về Frontend:**
- File `FRONTEND_DuyCuong_UI_UX_TODO_LIST.md` có thể chưa được cập nhật vì code thực tế (`HomePage.jsx`, `index.css`) đã rất hoàn thiện và đẹp.
- **Những phần cần kiểm tra lại:** Các tính năng nâng cao như cuộn mượt kiểu Instagram, nén ảnh phía client khi upload.

---

## 📅 2. BẢNG KẾ HOẠCH PHÂN CÔNG GỢI Ý

Dưới đây là các đầu việc còn thiếu cần tập trung giải quyết. Bạn có thể chọn làm theo hướng Backend hoặc Frontend tùy vào thế mạnh của mình.

### 🛠️ HƯỚNG 1: HOÀN THIỆN NGHIỆP VỤ & BẢO MẬT (Backend/DevOps)

| STT | Task | Chi tiết công việc | Ưu tiên |
| :--- | :--- | :--- | :--- |
| 1 | **Crawler & Affiliate Logic** | Hoàn thiện tool cào dữ liệu Shopee và tự động gắn mã Affiliate. | ⭐⭐⭐⭐⭐ |
| 2 | **Supabase RLS** | Cấu hình Row Level Security trên Supabase để bảo vệ dữ liệu. | ⭐⭐⭐⭐ |
| 3 | **Auth Upgrade** | Triển khai Token Rotation (Refresh Token). | ⭐⭐⭐⭐ |
| 4 | **Nginx & SSL** | Cấu hình Nginx làm Gateway tầng ngoài và cài HTTPS. | ⭐⭐⭐ |

### 🎨 HƯỚNG 2: BÙNG NỔ GIAO DIỆN & TRẢI NGHIỆM (Frontend)

| STT | Task | Chi tiết công việc | Ưu tiên |
| :--- | :--- | :--- | :--- |
| 1 | **Tối ưu Mobile & Animations** | Kiểm tra độ mượt trên Mobile. Thêm micro-animations (Framer Motion). | ⭐⭐⭐⭐⭐ |
| 2 | **Compress Ảnh Client** | Viết logic nén ảnh trước khi upload lên Cloud ở trang Đăng bán đồ cũ. | ⭐⭐⭐⭐ |
| 3 | **Hoàn thiện Admin Dashboard** | Kết nối các trang Admin với API thật (nếu đang dùng mock). | ⭐⭐⭐⭐ |

---

## 💡 LỜI KHUYÊN CHO BẠN
- Nếu bạn muốn hệ thống chạy được ngay: Tập trung vào **Task 1 của Hướng 1** (Crawler & Affiliate).
- Nếu bạn muốn hoàn thiện "nước sơn": Tập trung vào **Task 1 của Hướng 2** (Tối ưu Mobile & Animations).
