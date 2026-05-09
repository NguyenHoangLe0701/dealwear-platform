# 🚀 DEALWEAR PRODUCTION SPRINT: 7-DAY ROADMAP (GO-LIVE READY)

## 📋 TỔNG QUAN DỰ ÁN
Sprint này tập trung vào việc chuyển đổi hệ thống từ trạng thái phát triển sang trạng thái **Production-Ready**. 
- **Mục tiêu:** Hoàn thiện 100% nghiệp vụ core, tối ưu bảo mật, và bùng nổ giao diện Premium.
- **Thời gian:** 7 Ngày.
- **Nhân lực:** Hoàng Lê (Backend/Security), Tuấn Anh (Infra/Logic), Duy Cường (Frontend/UX).

---

## 👥 PHÂN CHIA VAI TRÒ (ROLES)

| Thành viên | Vai trò chính | Trách nhiệm cốt lõi |
| :--- | :--- | :--- |
| **Hoàng Lê** | Tech Lead & Security | Bảo mật hệ thống, Auth Service, Quản trị dữ liệu, Audit code. |
| **Tuấn Anh** | Solution Architect & Infra | Mạch máu dữ liệu (Crawler), Messaging (Kafka), Monitoring, Load Test. |
| **Duy Cường** | Senior Frontend Developer | UI/UX Premium, Hiệu ứng chuyển động, Responsive, SEO & Speed. |

---

## 📅 LỘ TRÌNH CHI TIẾT 7 NGÀY

| Ngày | Hoàng Lê (Backend) | Tuấn Anh (Infra/Logic) | Duy Cường (Frontend) |
| :--- | :--- | :--- | :--- |
| **D1** | Audit DTO & Validation `@Valid`. | Hoàn thiện Crawler Shopee v1. | Tối ưu Landing Page (Glassmorphism). |
| **D2** | Triển khai Supabase RLS Policies. | Logic Affiliate Link Transformer. | Xây dựng Product Grid (Pinterest style). |
| **D3** | Auth Upgrade: Token Rotation. | API Đăng đồ Second-hand (S3/Cloud). | Thiết kế trang chi tiết sản phẩm (PDP). |
| **D4** | Service Duyệt bài (Moderation logic). | Kafka Integration (Notifications). | Admin Dashboard P1 (Moderation UI). |
| **D5** | Nginx Proxy, SSL & Gzip config. | Centralized Logging (Loki/Grafana). | Admin Dashboard P2 (Charts & Stats). |
| **D6** | SonarQube Audit & Bug Fixing. | Stress Testing (k6 - 500 CCU). | Mobile Optimization & Responsive Fix. |
| **D7** | **Final System Audit & Handover.** | Healthchecks & Auto-scaling config. | SEO Audit & Lighthouse Performance. |

---

## 🛠️ CHI TIẾT CÔNG VIỆC TỪNG THÀNH VIÊN

### 1. Hoàng Lê (Backend & Security)
- **Day 1-2: Security Hardening**
    - Thay thế toàn bộ Entity trong Controller bằng DTO để chặn Mass Assignment.
    - Kích hoạt Row Level Security (RLS) trên Supabase để bảo vệ dữ liệu ở tầng DB.
- **Day 3-4: Auth & Admin Logic**
    - Triển khai cơ chế Refresh Token Rotation (vô hiệu hóa token cũ khi token mới được cấp).
    - Viết logic Admin Moderation: API `/admin/posts/{id}/approve` và `/reject`.
- **Day 5-7: Production Prep**
    - Cấu hình Nginx làm Gateway tầng ngoài (Layer 7).
    - Xử lý toàn bộ "Code Smell" từ SonarLint để đạt chỉ số Maintainability loại A.

### 2. Tuấn Anh (Infrastructure & Logic Core)
- **Day 1-2: Data Pipeline**
    - Viết Service cào dữ liệu Shopee (lấy giá gốc, khuyến mãi, kho hàng).
    - Viết thuật toán tự động nhúng Affiliate ID vào link sản phẩm.
- **Day 3-4: Consignment & Async**
    - Hoàn thiện luồng upload ảnh sản phẩm cũ lên Cloud Storage.
    - Cấu hình Kafka Topic cho thông báo: `dealwear.notification.post-approved`.
- **Day 5-7: Stability & Monitoring**
    - Thiết lập Dashboard Grafana theo dõi: Request Rate, Error Rate, Latency.
    - Chạy Stress Test, tìm ra điểm nghẽn của Redis và điều chỉnh Max Memory Policy.

### 3. Duy Cường (Frontend UI/UX)
- **Day 1-3: End-User Experience**
    - Refactor trang chủ theo style "Luxury Minimalism": Sử dụng bảng màu sâu (Deep blacks, Rich creams).
    - Thêm Micro-animations khi hover sản phẩm bằng Framer Motion.
- **Day 4-5: Admin UX**
    - Xây dựng giao diện duyệt bài nhanh (1-click approval) cho Admin.
    - Tích hợp Recharts để hiển thị biểu đồ tăng trưởng click và doanh thu.
- **Day 6-7: Optimization**
    - Đạt điểm Lighthouse > 90 trên cả Mobile và Desktop.
    - Tối ưu hóa CLS (Cumulative Layout Shift) để trang web không bị giật khi load ảnh.

---

## 🏁 ĐỊNH NGHĨA HOÀN THÀNH (DEFINITION OF DONE)
Một task được coi là hoàn thành khi:
1. Code đã được Unit Test tối thiểu 70% coverage.
2. Không còn lỗi Linting (`npm run lint` hoặc `mvn checkstyle`).
3. Đã được deploy lên môi trường Staging/Docker và chạy thử không lỗi.
4. Đã có tài liệu hướng dẫn (nếu là API mới).

---

## 📡 GIAO TIẾP & BÁO CÁO
- **Daily Stand-up:** 09:00 AM qua Google Meet (15 phút).
- **Code Review:** Mỗi tối từ 20:00 PM - 21:00 PM.
- **Issue Tracking:** Sử dụng GitHub Issues để quản lý bug phát sinh.

---
**"Sáng tạo không giới hạn - Kỹ thuật không sai sót."**
*Chúc team DealWear hoàn thành Sprint xuất sắc!*
