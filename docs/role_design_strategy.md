# Chiến lược Thiết kế Role - DealWear Platform (Owner-Centric)

Tài liệu này đề xuất cấu hình phân quyền tối ưu cho trường hợp bạn là **người sở hữu duy nhất**, vừa quản lý toàn bộ hệ thống (Admin), vừa trực tiếp làm Affiliate để tối ưu hóa lợi nhuận thực tế.

## 1. Phân tích vai trò (Roles)

Trong kịch bản này, chúng ta nên định nghĩa 3 nhóm vai trò chính:

### A. ROLE_OWNER (Super Admin + Affiliate)
Đây là tài khoản của bạn. Nó bao hàm tất cả quyền hạn có trong hệ thống.
*   **Quyền Quản lý:** Tạo/Xóa Dealer, thiết lập tỷ lệ hoa hồng hệ thống, xem báo cáo doanh thu tổng (Gross Profit), quản lý tất cả User.
*   **Quyền Affiliate:** Giao diện cho phép bạn tìm sản phẩm, tự tạo Link Affiliate cá nhân của chính mình.
*   **Đặc điểm:** Bạn không cần đăng ký tài khoản Affiliate riêng. Tài khoản Owner sẽ có một Dashboard riêng ("My Earnings") để theo dõi tiền bạn tự kiếm được, tách biệt với báo cáo tiền của hệ thống.

### B. ROLE_DEALER (Nhãn hàng)
Dành cho các đối tác cung cấp sản phẩm (Brands).
*   **Quyền hạn:** Đăng sản phẩm, theo dõi đơn hàng của mình, xem báo cáo doanh số do Affiliate mang lại.
*   **Hạn chế:** Không được xem thông tin khách hàng hoặc doanh thu của các Dealer khác.

### C. ROLE_AFFILIATE (Cộng tác viên bên ngoài)
Dành cho những người khác tham gia hệ thống của bạn sau này.
*   **Quyền hạn:** Chỉ có giao diện tìm sản phẩm, lấy link và xem hoa hồng cá nhân.
*   **Hạn chế:** Không có quyền truy cập vào bất kỳ trang quản trị nào của hệ thống.

---

## 2. Tại sao nên thiết lập như vậy? (Lợi nhuận thực tế)

Để "tự thu lợi nhuận thực tế" một cách chuyên nghiệp, việc tách biệt dòng tiền là rất quan trọng:

1.  **Tách biệt báo cáo (Separation of Concerns):**
    *   **System Profit (Lợi nhuận sàn):** Khoản phí bạn thu từ Dealer trên mỗi đơn hàng thành công (ví dụ 5% phí sàn).
    *   **Personal Commission (Hoa hồng cá nhân):** Khoản tiền bạn nhận được khi bạn là người chia sẻ link (ví dụ 10% hoa hồng Affiliate).
    *   *Việc gộp chung 2 cái này vào một trang báo cáo sẽ khiến bạn khó đánh giá xem hệ thống đang sống nhờ phí sàn hay nhờ sức bán của cá nhân bạn.*

2.  **Tiện dụng (User Experience):**
    *   Bạn không cần đăng xuất (Logout) rồi đăng nhập lại bằng tài khoản khác để lấy link. Chỉ cần một Toggle hoặc một menu "Affiliate View" trong trang Admin là đủ.

---

## 3. Kiến trúc Triển khai (Implementation)

### Cơ sở dữ liệu (Database)
Thiết lập bảng `users` với cột `role` là một tập hợp (Set/Enum) thay vì chỉ một giá trị duy nhất:
```sql
-- Ví dụ
INSERT INTO users (username, roles) VALUES ('admin_username', 'OWNER,AFFILIATE');
```

### Backend (Logic)
*   **Admin API:** Yêu cầu quyền `OWNER`.
*   **Affiliate API:** Yêu cầu quyền `AFFILIATE`. Tài khoản của bạn có cả 2 nên sẽ gọi được cả 2 nhóm API.

### Frontend (UI)
*   **Sidebar:** Hiển thị Full menu (Dashboard, Dealers, Users, Settings).
*   **My Affiliate Section:** Một icon hoặc Menu riêng trên thanh Header để bạn nhanh chóng truy cập trang lấy link mà không cần thoát khỏi trang quản trị.

---

## 4. Lời khuyên cho bạn

Nếu bạn là người vận hành duy nhất trong giai đoạn đầu:
> [!TIP]
> Hãy tập trung vào việc **Tự động hóa báo cáo**. Bạn nên có một Dashboard hiển thị:
> 1. Tổng tiền Dealer phải trả.
> 2. Tổng tiền bạn giữ lại (Phí sàn + Hoa hồng cá nhân của bạn).
> 3. Tổng tiền phải trả cho các Affiliate khác (nếu có).

Bạn thấy cấu trúc này đã phù hợp với cách bạn định vận hành chưa? Nếu cần tôi sẽ cập nhật vào file Implementation Plan để bắt đầu code.
