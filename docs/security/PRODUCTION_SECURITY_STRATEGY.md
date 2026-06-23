# Chiến Lược Bảo Mật & Triển Khai Production (DealWear Platform)

Tài liệu này hướng dẫn cách cấu hình hệ thống xác thực và phân quyền khi chuyển từ môi trường Phát triển (Development) sang Sản xuất (Production).

---

## 1. Cơ Chế Token (Access vs Refresh Token)

Hệ thống sử dụng cơ chế **JWT (JSON Web Token)** với chiến lược xoay vòng Token (Token Rotation) để đảm bảo an toàn tối đa.

### So Sánh Cấu Hình
| Thông số | Môi trường Dev (Hiện tại) | Môi trường Production | Lý do |
| :--- | :--- | :--- | :--- |
| **Access Token** | **24 giờ** (86,400,000ms) | **15 - 30 phút** | Giảm thiểu thiệt hại nếu Token bị đánh cắp. |
| **Refresh Token** | **7 ngày** | **7 - 30 ngày** | Cho phép người dùng duy trì đăng nhập mà không cần nhập lại mật khẩu. |
| **Cơ chế gia hạn** | Đăng nhập lại thủ công | **Silent Refresh** | Tự động đổi Refresh lấy Access Token mới ngầm dưới Frontend. |

### Cách cấu hình trong `.env` (Production)
```env
# Auth Service Configuration
JWT_EXPIRATION=1800000        # 30 phút
JWT_REFRESH_EXPIRATION=604800000 # 7 ngày
```

---

## 2. Phân Quyền Admin và User

### Logic Nhận Diện (Gateway)
Hệ thống sử dụng bộ lọc `RbacFilter` tại Gateway để kiểm soát quyền truy cập dựa trên Header `X-User-Role`:
*   **ADMIN:** Được phép truy cập các đường dẫn `/admin/**` và các thao tác ghi dữ liệu Affiliate (POST/PUT/DELETE).
*   **USER:** Chỉ được phép truy cập các đường dẫn công khai và cá nhân.

> [!IMPORTANT]
> **Tính linh hoạt:** Hệ thống đã được cấu hình để nhận diện cả `ADMIN` và `ROLE_ADMIN` để tương thích với nhiều chuẩn dữ liệu khác nhau.

---

## 3. Quy Trình "Bàn Giao" Lên Production

Để hệ thống chạy chuẩn logic, hãy thực hiện các bước sau:

1.  **Cấu hình lại Token:** Giảm `jwt.expiration` về mức 15-30 phút.
2.  **Bật HTTPS:** Trên Production, bắt buộc phải chạy qua HTTPS để bảo vệ Header Authorization.
3.  **Bật Cơ Chế Simulation Đúng Cách:**
    *   Tắt `affiliate.simulation.enabled=false` để tránh tạo dữ liệu rác trên Prod.
    *   Sử dụng Webhook thật từ Shopee thay cho Job giả lập.
4.  **Tối ưu Database Pool:**
    *   Giữ `maximum-pool-size=10` hoặc cao hơn tùy vào lượng người truy cập.
    *   Luôn bật `leak-detection-threshold` để theo dõi rò rỉ kết nối.

---

## 4. Các Lỗi Thường Gặp & Cách Xử Lý

*   **Lỗi "Unauthorized" (UserRole: null):** Do Access Token hết hạn. Giải pháp: Logout và Login lại (ở Dev) hoặc gọi API Refresh (ở Prod).
*   **Lỗi "Access Denied: Invalid Origin":** Do thiếu Header `Referer`. Giải pháp: Đảm bảo click trực tiếp từ giao diện web, không copy link dán thủ công vào trình duyệt.
*   **Lỗi "Không thể kết nối":** Thường do tràn kết nối Database. Giải pháp: Tăng `maximum-pool-size` trong `application.yml`.

---
*Tài liệu được biên soạn bởi Antigravity AI - 2026*
