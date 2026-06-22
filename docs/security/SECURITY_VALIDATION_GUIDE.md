# 🛡️ KIẾN TRÚC KIỂM DUYỆT DỮ LIỆU (VALIDATION ARCHITECTURE)

Tài liệu này ghi chú lại kiến trúc chuẩn về "Double Validation" (Kiểm tra 2 lớp) đang được áp dụng trong hệ thống DealWear Platform.

## 1. Khái niệm Double Validation là gì?
Double Validation là phương pháp bắt buộc kiểm tra tính hợp lệ của dữ liệu ở cả hai đầu: **Frontend (Client)** và **Backend (Server)**. 

Tuyệt đối không bao giờ chỉ dùng 1 lớp Frontend vì Client có thể dễ dàng bị thao túng.

## 2. Lớp 1: Frontend Validation (Trải nghiệm người dùng - UX)
**Vị trí code:** `frontend/my-app/src/utils/validators.js`

*   **Mục đích chính:** Cải thiện trải nghiệm người dùng (UX) và giảm tải cho Backend.
*   **Hoạt động:** 
    - Bắt lỗi ngay khi người dùng đang gõ phím (Real-time).
    - Ngăn chặn việc bấm nút Submit gửi đi những Request chứa dữ liệu rác (ví dụ: gõ thiếu độ dài mật khẩu, email sai định dạng).
*   **Lợi ích:** Người dùng nhận được phản hồi ngay lập tức (Instant feedback) mà không cần chờ dữ liệu truyền lên server.

## 3. Lớp 2: Backend Validation (Bảo mật - Security)
**Vị trí code:** `service/auth-service/src/main/java/com/dealwear/auth_service/dto/AuthRequest.java`

*   **Mục đích chính:** Bảo vệ Database, chặn Request từ Hacker/Bot.
*   **Hoạt động:** 
    - Frontend có thể bị bypass (vượt qua) bằng cách gọi thẳng API qua Postman, cURL, hoặc tắt JavaScript trên trình duyệt.
    - Lúc này, Backend sẽ dùng các Annotation (ví dụ: `@NotBlank`, `@Size`, `@Email`) để rà soát dữ liệu lại một lần cuối.
    - Nếu phát hiện dữ liệu bẩn, BE từ chối lưu vào Database và ném lỗi `400 Bad Request` kèm cảnh báo Tiếng Việt.
*   **Bắt buộc:** Backend luôn mặc định coi mọi dữ liệu gửi từ Frontend lên là "có khả năng độc hại" và phải kiểm duyệt lại toàn bộ.

## 4. Cách hệ thống kết hợp (Flow chuẩn)
1. Người dùng nhập mật khẩu `123`.
2. Frontend (React) báo ngay chữ đỏ: `"Mật khẩu phải có ít nhất 8 ký tự"`.
3. Hacker cố tình dùng Postman gọi thẳng API `/api/auth/register` với mật khẩu `123`.
4. Backend (Spring Boot) bắt được lỗi nhờ `@Size(min = 8)`.
5. Hệ thống GlobalExceptionHandler tự động nhặt lấy câu thông báo `"Mật khẩu phải có độ dài ít nhất 8 ký tự"` và trả về JSON:
   ```json
   {
       "code": 400,
       "message": "Mật khẩu phải có độ dài ít nhất 8 ký tự"
   }
   ```
6. (Nếu Frontend nhận được lỗi này, có thể show Toast/Alert tuỳ ý).

## 5. Lưu ý cho Dev
*   **Luôn đồng bộ Rule:** Bất cứ khi nào cập nhật Rule (ví dụ: đổi pass từ 6 lên 8 ký tự), phải sửa ở **CẢ 2 NƠI** (File `validators.js` của FE và file `DTO` của BE).
*   Ví dụ thực tế: Vừa qua, BE đòi 8 ký tự nhưng FE chỉ check 6 ký tự. Lỗi này đã được đồng bộ lại.
