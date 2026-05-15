# 🛡️ DealWear Platform: Kiến trúc Bảo mật & Phân tách Cấu hình

Tài liệu này giải thích lý do tại sao hệ thống được thiết kế với cơ chế bảo mật hiện tại và cách tổ chức thư mục mã nguồn.

---

## 1. Tại sao tắt CSRF (java:S4502)?

**Vấn đề:** SonarQube cảnh báo "Disabling CSRF protections is security-sensitive".

**Giải trình chuẩn Production:**
*   **Cơ chế Stateless:** Hệ thống DealWear sử dụng **JWT (JSON Web Token)** để xác thực. Toàn bộ thông tin người dùng nằm trong Token được gửi qua Header `Authorization: Bearer <token>`.
*   **Không dùng Session/Cookie:** Tấn công CSRF (Cross-Site Request Forgery) dựa trên việc trình duyệt tự động gửi kèm **Session Cookie**. Vì chúng ta đặt `SessionCreationPolicy.STATELESS`, máy chủ không lưu session, trình duyệt cũng không dùng cookie để duy trì đăng nhập, nên việc tấn công CSRF là **không khả thi**.
*   **API Gateway:** Mọi request đều phải đi qua Gateway. Gateway đã có bộ lọc kiểm tra `Origin` và `Referer` (Task 1 đã triển khai), đảm bảo request chỉ đến từ các domain hợp lệ.

**Kết luận:** Việc tắt CSRF trong kiến trúc Stateless Microservices là **đúng tiêu chuẩn** và an toàn, giúp giảm overhead cho hệ thống.

---

## 2. Tại sao tách biệt Folder và dùng `common-lib`?

Bạn thấy rằng `RoleHeaderAuthenticationFilter.java` nằm ở `common-lib` trong khi `SecurityConfig.java` nằm ở folder `config` của từng service. Đây là lý do:

### A. Nguyên tắc DRY (Don't Repeat Yourself)
*   **Filter dùng chung:** `RoleHeaderAuthenticationFilter` chứa logic "đọc Role từ Header do Gateway gửi xuống". Logic này **100% giống nhau** cho tất cả các service.
*   Nếu copy Filter này vào từng service, khi cần thay đổi logic (ví dụ: thêm logging, đổi tên header), bạn phải sửa ở 5-6 nơi. Để ở `common-lib`, bạn chỉ cần sửa **1 lần duy nhất**.

### B. Nguyên tắc Phân tách trách nhiệm (Separation of Concerns)
*   **Folder `config` tại mỗi service:** Là nơi định nghĩa **chính sách (Policy)** riêng của service đó. 
    *   *Ví dụ:* `user-service` thì mở cửa cho `/api/users/register`, nhưng `product-service` thì mở cửa cho `/api/products/search`.
*   **`common-lib`:** Là nơi chứa **công cụ (Tooling)**. Filter là một công cụ xác thực, Config là nơi sử dụng công cụ đó để áp dụng chính sách.

### C. Zero Trust Architecture (Nội bất xuất, ngoại bất nhập)
Tại sao service nào cũng phải có folder `config` riêng?
*   Để đảm bảo kể cả khi một hacker xâm nhập được vào mạng nội bộ (Internal Network), họ cũng không thể gọi trực tiếp vào các service (bypass qua Gateway) vì mỗi service đều có một "lớp bảo vệ" riêng yêu cầu xác thực Header.

---

## 3. Cấu trúc tổng quát

| Thành phần | Vị trí | Vai trò |
| :--- | :--- | :--- |
| **Logic Filter** | `common-lib` | Trích xuất danh tính từ Gateway Header. |
| **Cấu hình Service** | `service-*/config/SecurityConfig` | Áp dụng Filter và phân quyền (RBAC) cho từng Endpoint cụ thể. |
| **Bảo vệ vòng ngoài** | `gateway` | Xác thực JWT, Check Blacklist, Check Origin/Referer. |

---
*Tài liệu được khởi tạo để phục vụ quá trình Audit mã nguồn và bàn giao hệ thống.*
