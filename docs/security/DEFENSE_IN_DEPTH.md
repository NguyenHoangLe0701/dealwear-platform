# 🛡️ CHIẾN LƯỢC BẢO MẬT & MỞ RỘNG (PRODUCTION-READY)

Tài liệu này trình bày mô hình bảo mật đa lớp và chiến lược kiến trúc để hệ thống DealWear Platform có thể vận hành an toàn và chịu tải lên đến **1 triệu người dùng**.

---

## 🔒 1. PHÒNG THỦ ĐA LỚP (DEFENSE IN DEPTH)

Chúng ta không dựa vào một hàng rào duy nhất. Nếu một lớp bị chọc thủng, các lớp tiếp theo sẽ ngăn chặn hacker đi sâu hơn vào hệ thống.

| Lớp | Thành phần | Chi tiết bảo mật |
| :--- | :--- | :--- |
| **Lớp 1: Edge (Biên)** | **Nginx Hardened** | - Chặn DDoS bằng Rate Limiting.<br>- Ẩn phiên bản Server (`server_tokens off`).<br>- Ép buộc HTTPS/TLS 1.3.<br>- Cấu hình Security Headers (HSTS, CSP, XSS Protection). |
| **Lớp 2: Gateway** | **Spring Cloud Gateway** | - Xác thực tập trung bằng JWT.<br>- Phân quyền dựa trên Role (RBAC).<br>- Ẩn hoàn toàn địa chỉ IP thật của các Microservices nội bộ. |
| **Lớp 3: Container** | **Docker Non-root** | - User `dealwear` không đặc quyền.<br>- Chế độ Read-only filesystem cho những phần không cần ghi.<br>- Sử dụng .dockerignore để loại bỏ mã nguồn nhạy cảm khỏi image. |
| **Lớp 4: Database** | **Supabase RLS** | - **Row Level Security**: Ngay cả khi lộ API Key, hacker cũng không thể xem dữ liệu của người khác.<br>- Mỗi Service dùng một Schema riêng, không xâm phạm dữ liệu của nhau. |
| **Lớp 5: Application** | **Code Security** | - Sử dụng DTO để chặn lỗi Mass Assignment.<br>- Validation `@Valid` nghiêm ngặt đầu vào.<br>- Xử lý tập trung Exception để không lộ StackTrace ra ngoài. |

---

## 🚀 2. CHIẾN LƯỢC MỞ RỘNG 1 TRIỆU USERS (SCALABILITY)

Để giải quyết bài toán triệu người dùng, DealWear áp dụng kiến trúc **Mở rộng hàng ngang (Horizontal Scaling)** và **Tối ưu hóa dữ liệu**.

### 2.1 Kiến trúc Stateless (Không trạng thái)
Tất cả Microservices đều không lưu dữ liệu phiên làm việc (session) trong bộ nhớ RAM của chính nó. Session được quản lý qua Redis và JWT. 
- **Lợi ích:** Ta có thể nhân bản (Scale out) từ 1 instance lên 100 instance trong vài giây bằng Docker Swarm hoặc Kubernetes để gánh tải.

### 2.2 Chiến lược "90/10" với Caching
Trong hệ thống thương mại điện tử, 90% là thao tác xem (Read) và 10% là thao tác ghi (Write).
- **Redis Cache:** Lưu thông tin sản phẩm, cấu hình hệ thống vào RAM. Tốc độ truy xuất < 1ms, nhanh gấp 100 lần so với truy vấn trực tiếp vào Database.
- **CDN (Content Delivery Network):** Đưa hình ảnh sản phẩm đến các server gần người dùng nhất (như Cloudflare), giảm tải cho server chính.

### 2.3 Xử lý bất đồng bộ (Asynchronous) với Kafka
Khi có hàng ngàn người cùng nhấn "Mua hàng" hoặc "Đăng ký" cùng một lúc:
- Thay vì bắt Database xử lý ngay (gây nghẽn), hệ thống đẩy yêu cầu vào **Kafka Queue**.
- Các Service phía sau sẽ lấy dữ liệu từ Queue ra xử lý dần dần theo khả năng. Điều này giúp hệ thống luôn mượt mà, không bao giờ bị "treo".

### 2.4 Tối ưu Database (PostgreSQL)
- **Index B+Tree:** Đã được thiết lập cho tất cả các cột tìm kiếm thường xuyên.
- **Connection Pooling (HikariCP):** Quản lý kết nối thông minh, không để DB bị quá tải khi có hàng triệu kết nối đồng thời.

---

## 🏁 KẾT LUẬN

Với mô hình này, DealWear không chỉ là một ứng dụng web thông thường mà là một **Nền tảng cấp độ Enterprise**. Sự kết hợp giữa **Bảo mật Non-root**, **Phòng thủ đa lớp RLS** và **Kiến trúc Mở rộng hàng ngang** cho phép chúng ta tự tin vận hành ở quy mô hàng triệu người dùng một cách an toàn nhất.

---
*Người soạn thảo: Antigravity AI*
*Ngày: 10/05/2026*
