# Báo cáo Nâng cấp Bảo mật (JWT & OAuth2)
*Ngày: 28-04-2026*
*Dự án: DealWear Platform (`auth-service` & `my-app`)*

## 1. Tổng quan về các Lỗ hổng Bảo mật đã được khắc phục
Trước đợt nâng cấp này, cơ chế xác thực gặp phải 3 lỗ hổng bảo mật nghiêm trọng:
1. **Lỗ hổng XSS (Cross-Site Scripting)**: Access Token và Refresh Token được lưu trong `localStorage`, khiến chúng dễ dàng bị đánh cắp bởi bất kỳ mã độc JavaScript nào chạy trên trình duyệt.
2. **Rò rỉ Token qua URL**: Tính năng đăng nhập OAuth2 (Google/Facebook) truyền Token qua tham số URL (`?token=...`), làm lộ Token trong lịch sử duyệt web, nhật ký proxy và header `Referer`.
3. **Vòng đời Token (TTL) quá dài**: Thời gian sống của JWT được đặt ở mức 24 giờ. Điều này làm tăng thời gian kẻ gian có thể lợi dụng nếu Token bị đánh cắp.

## 2. Chi tiết Triển khai

### Phía Server (`auth-service`)
- **HttpOnly Cookies**: Đưa vào sử dụng `CookieUtils` để cài đặt `dealwear_access_token` và `dealwear_refresh_token` dưới dạng Cookie với các cờ `HttpOnly`, `Secure` (trên môi trường thật) và `SameSite=Strict`.
- **Giảm TTL**: Giảm `jwt.expiration` từ 24 giờ xuống còn 15 phút (`900000` ms).
- **Cập nhật AuthController**:
  - Các API `/login` và `/register` không còn trả về Token trong JSON response nữa.
  - API `/refresh` giờ đây sẽ tự đọc `dealwear_refresh_token` từ `@CookieValue` thay vì lấy từ Body của Request.
  - Thêm API `/logout` để chủ động xóa (invalidate) Cookie từ phía server.
- **JwtAuthenticationFilter**: Được cập nhật để trích xuất JWT từ Cookie `dealwear_access_token` thay vì từ Header `Authorization: Bearer ...`.
- **OAuth2SuccessHandler**: Thay đổi logic điều hướng để set trực tiếp Cookie vào Response và trả người dùng về một URL sạch sẽ, không chứa bất kỳ tham số truy vấn nào.
- **Bảo vệ CSRF**: Bật `CookieCsrfTokenRepository` để bảo vệ các API thay đổi trạng thái (POST, PUT, DELETE) khỏi tấn công giả mạo yêu cầu chéo trang (Cross-Site Request Forgery) - đây là yêu cầu bắt buộc khi chuyển sang xác thực bằng Cookie.

### Phía Client (`my-app`)
- **Cấu hình Axios**: Cập nhật file cấu hình chung `api.js` thêm `withCredentials: true`, đảm bảo trình duyệt tự động gửi kèm Cookie trong mọi Request. Thêm `xsrfCookieName` và `xsrfHeaderName` để Axios tự động xử lý CSRF Token.
- **Dọn dẹp LocalStorage**: Xóa bỏ hoàn toàn lệnh `localStorage.setItem('dealwear_token')` và các logic liên quan trong `AuthContext.jsx` và `authService.js`. Chỉ giữ lại `dealwear_user` (dữ liệu hồ sơ cơ bản, không nhạy cảm) trong LocalStorage để hiển thị giao diện.
- **Luồng Refresh Token ngầm (Silent Refresh)**: Đơn giản hóa Interceptor cho `/auth/refresh` bằng cách gửi một POST Request rỗng, hoàn toàn dựa vào trình duyệt để tự động đính kèm Cookie `dealwear_refresh_token`.

## 3. Lưu ý khi Triển khai (Deployment Considerations)
1. **Bắt buộc dùng HTTPS**: Trên môi trường Production (môi trường thật), hãy đảm bảo Gateway và các Service được đặt sau một Reverse Proxy (ví dụ: Nginx, AWS ALB, Cloudflare) có cài đặt SSL/TLS. Cờ `Secure` trên Cookie sẽ ngăn không cho nó bị rò rỉ qua các kết nối HTTP không mã hóa.
2. **Cấu hình CORS**: Đảm bảo cấu hình CORS của API Gateway cho phép chính xác tên miền của Frontend (ví dụ: `https://dealwear.vn`) và bật `Access-Control-Allow-Credentials: true`.
3. **Phiên đăng nhập cũ**: Bản cập nhật này sẽ phá vỡ tính tương thích với các phiên làm việc hiện tại. Toàn bộ người dùng đang đăng nhập sẽ tự động bị văng ra và yêu cầu đăng nhập lại từ đầu.

## 4. Kết luận
Luồng xác thực của hệ thống giờ đây đã trở nên mạnh mẽ, chuyên nghiệp và tuân thủ các tiêu chuẩn bảo mật dành cho doanh nghiệp, đảm bảo an toàn tối đa để triển khai cho một dự án có yếu tố tài chính/Affiliate như DealWear.
