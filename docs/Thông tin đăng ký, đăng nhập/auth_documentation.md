# Tài liệu Hệ thống Xác thực DealWear (Auth Documentation)

## 1. Công nghệ sử dụng (Technology Stack)
Hệ thống được xây dựng theo kiến trúc Microservices, tách biệt hoàn toàn giữa Frontend và Backend để đảm bảo tính mở rộng và bảo mật.

### Backend (Auth Service)
*   **Spring Boot 3.4.x**: Framework chính cho dự án.
*   **Spring Security**: Quản lý phân quyền và bảo mật.
*   **JWT (JSON Web Token)**: Sử dụng thư viện `jjwt` để tạo và xác thực Token.
*   **OAuth2 Client**: Tích hợp đăng nhập mạng xã hội (Google, Facebook).
*   **Spring Mail**: Gửi email OTP khôi phục mật khẩu.
*   **PostgreSQL**: Cơ sở dữ liệu lưu trữ thông tin người dùng và token.
*   **Flyway**: Quản lý di cư (migration) cơ sở dữ liệu.
*   **TSID**: Sử dụng định dạng ID Time-Sorted để tối ưu hóa hiệu suất DB.

### Frontend (React App)
*   **React 18**: Thư viện UI chính.
*   **Tailwind CSS**: Thiết kế giao diện hiện đại, responsive.
*   **Axios**: Xử lý gọi API với cơ chế Interceptor để tự động xử lý Token.
*   **React Router**: Quản lý điều hướng trang.
*   **Google reCAPTCHA v2**: Chống spam và bot.

---

## 2. Các luồng hoạt động chi tiết (Core Flows)

### A. Luồng Đăng ký (Standard Registration)
1.  **Frontend**: Người dùng nhập Họ tên, Email, SĐT, Mật khẩu. Xác nhận reCAPTCHA.
2.  **Validation**: Frontend kiểm tra định dạng email, độ mạnh mật khẩu và số điện thoại.
3.  **API Call**: Gửi `POST /api/auth/register` kèm theo `captchaToken`.
4.  **Backend**:
    *   Xác thực `captchaToken` với Google Server.
    *   Kiểm tra email đã tồn tại chưa.
    *   Mã hóa mật khẩu bằng `BCryptPasswordEncoder`.
    *   Lưu người dùng vào Database với role mặc định là `ROLE_AFFILIATE`.
    *   Tạo JWT Access Token và Refresh Token.
    *   Thiết lập **HttpOnly Cookies** để lưu trữ Token (Chống tấn công XSS).
5.  **Frontend**: Nhận thông tin người dùng, lưu vào `AuthContext` và chuyển hướng về trang chủ.

### B. Luồng Đăng nhập (Standard Login)
1.  **Frontend**: Người dùng nhập Email, Mật khẩu và xác nhận reCAPTCHA.
2.  **API Call**: Gửi `POST /api/auth/login`.
3.  **Backend**:
    *   Xác thực Captcha.
    *   Kiểm tra thông tin đăng nhập.
    *   Cập nhật Refresh Token mới trong DB.
    *   Trả về thông tin người dùng và lưu Token vào Cookie an toàn.

### C. Luồng Đăng nhập Mạng xã hội (OAuth2 Social Login)
1.  **Frontend**: Người dùng nhấn nút Google/Facebook.
2.  **Backend Redirect**: Chuyển hướng người dùng sang trang xác thực của Google/Facebook.
3.  **Callback**: Sau khi người dùng đồng ý, Google/Facebook gửi thông tin về Backend.
4.  **Process**: Backend lấy Email, Tên và Ảnh đại diện (Avatar). Nếu chưa có tài khoản, hệ thống tự động tạo mới.
5.  **Cookie & Redirect**: Backend thiết lập Token vào Cookie và chuyển hướng về trang `OAuth2RedirectHandler` trên Frontend.
6.  **Frontend**: Handler gọi API `/auth/me` để lấy thông tin người dùng và cập nhật trạng thái đăng nhập toàn cục.

### D. Luồng Quên & Đặt lại mật khẩu (OTP via Email)
1.  **Forgot Password**: Người dùng nhập email. Backend tạo mã **OTP 6 số**, lưu vào bảng `password_reset_tokens` và gửi qua Email (xử lý bất đồng bộ - Async).
2.  **Email UI**: Người dùng nhận email HTML chuyên nghiệp chứa mã OTP.
3.  **Reset Password**: Người dùng nhập mã OTP và mật khẩu mới.
4.  **Verification**: Backend kiểm tra mã OTP có khớp và còn hạn (15 phút) không. Nếu đúng, cập nhật mật khẩu mới và xóa mã OTP đã dùng.

---

## 3. Cơ chế Bảo mật (Security Features)
*   **HttpOnly Cookies**: Token không thể bị truy cập bởi Javascript, ngăn chặn đánh cắp Token qua XSS.
*   **CSRF Protection**: Bảo vệ chống lại tấn công giả mạo yêu cầu từ phía người dùng.
*   **Rate Limiting (Captcha)**: Ngăn chặn tấn công Brute-force mật khẩu.
*   **Refresh Token Rotation**: Mỗi khi sử dụng Refresh Token để lấy Access Token mới, Refresh Token cũng sẽ được cập nhật để tăng tính an toàn.
*   **Secure Password Hashing**: Mật khẩu luôn được băm (hash) trước khi lưu, ngay cả Admin cũng không thể biết mật khẩu thật của người dùng.
