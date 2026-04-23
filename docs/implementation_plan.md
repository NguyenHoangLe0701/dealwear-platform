# Kế hoạch Phát triển Bước đầu & Tích hợp Shopee Affiliate

Tài liệu này vạch ra lộ trình những tính năng đơn giản cốt lõi cần phát triển đầu tiên cho DealWear Platform, đồng thời giải đáp chi tiết các thắc mắc của bạn về quy trình tích hợp với Shopee.

## 1. Những tính năng "Đơn giản" nên phát triển trước tiên

Trước khi đụng vào các phần phức tạp như đồng bộ dữ liệu Shopee hay tính toán hoa hồng, chúng ta cần xây dựng "bộ khung" vững chắc. Dưới đây là các phần nên làm ngay:

### 1.1 Khung Giao diện Quản trị (Frontend - Admin Dashboard)
- **Hoàn thiện UI/UX cốt lõi:** Xây dựng Layout chuẩn với Sidebar (thanh bên), Header, và trang Tổng quan (Dashboard) giả lập số liệu.
- **Trang Quản lý Sản phẩm (UI):** Tạo bảng danh sách sản phẩm, nút "Tạo Link Affiliate". Tạm thời dùng dữ liệu mock (giả lập) chứ chưa gọi API vội.
- **Tích hợp Dark/Light Mode & màu sắc nhận diện:** Làm cho ứng dụng trông "Premium" và mượt mà.

### 1.2 Hệ thống Xác thực Cơ bản (Backend - User Service & API Gateway)
- **Luồng Đăng nhập (Login):** Tạo trang đăng nhập, gọi API để xác thực tài khoản `ROLE_OWNER`.
- **Bảo mật JWT:** Gateway sẽ chịu trách nhiệm chặn các yêu cầu không có token hợp lệ.
- **Lý do nên làm trước:** Mọi tính năng về sau (lấy link, xem báo cáo) đều cần biết "Ai đang thực hiện?". Làm xong Authentication là xong 30% độ khó hạ tầng.

---

## 2. Kế hoạch Tương lai: Quản lý API Key & Quy trình Shopee

### 2.1 Bảo mật API Key như thế nào?
- Sẽ **không bao giờ** viết thẳng API Key hay Mật khẩu vào trong code (source code).
- Chúng ta sẽ sử dụng file `.env` (Biến môi trường). Ví dụ: `SHOPEE_APP_ID=12345` và `SHOPEE_APP_SECRET=abc...`. 
- Khi code đươc đưa lên server, chỉ những người có quyền truy cập server mới đọc được Secret này.

### 2.2 Shopee Affiliate duyệt như thế nào? Có gửi mail không?
1. **Đăng ký:** Bạn lên trang chương trình Shopee Affiliate để đăng ký bằng tài khoản Shopee cá nhân. Trong đó bạn sẽ phải cung cấp link các kênh truyền thông của bạn (Group Facebook, Website, TikTok, v.v.).
2. **Quá trình duyệt:** Shopee sẽ duyệt thủ công xem kênh của bạn có lượng tương tác thật và nội dung phù hợp (không vi phạm chính sách) hay không. Thường mất 3-7 ngày.
3. **Mail xác nhận:** **CÓ**. Khi thành công, Shopee sẽ gửi một email với tiêu đề dạng _"Chào mừng bạn đến với Shopee Affiliate Program..."_. Từ lúc này, tài khoản Shopee của bạn chính thức trở thành tài khoản Affiliate.
4. **Đăng ký Open API:** Sau khi thành Affiliate, bạn cần vào **Shopee Open Platform** tạo ứng dụng (App) để xin cấp quyền gọi API. Ở bước này sẽ tạo ra `App ID` và `App Secret`.

---

## 3. Cách lấy dữ liệu từ Shopee xuống Ứng dụng của bạn

Hệ thống DealWear của chúng ta sẽ không để giao diện Frontend gọi thẳng sang Shopee. Lộ trình như sau:

### Bước 1: Ứng dụng Backend của bạn "Nói chuyện" với Shopee
Thay vì lấy thủ công, Java Backend (cụ thể là `product-service` hoặc `affiliate-service`) sẽ được cấu hình để gửi các HTTP Request (như một người trỏ chuột) sang máy chủ Shopee (Shopee Open API).

### Bước 2: Ký xác thực (Authentication Signature)
Shopee API khá khắt khe. Mỗi khi Backend của bạn gọi sang Shopee, nó phải đính kèm `App ID` và dùng thuật toán mã hóa (HMAC-SHA256) cùng `App Secret` để tạo ra một chữ ký (Signature). Shopee kiểm tra chữ ký đúng mới trả data về.

### Bước 3: Lấy và chuẩn hóa dữ liệu
Sau khi xác thực thành công, Shopee sẽ trả về cục dữ liệu dạng JSON. Ví dụ: gọi API `Get Offer List` sẽ trả về hàng ngàn sản phẩm có hoa hồng cao.
Backend của bạn sẽ:
1. Đọc cục dữ liệu JSON này.
2. Lọc bỏ các thông tin dư thừa.
3. Lưu vào Database (MySQL) và Cache (Redis) của nền tảng DealWear.

### Bước 4: Hiển thị lên Ứng dụng (Frontend)
Khi bạn mở trang "Danh sách Sản phẩm" trên DealWear, Frontend sẽ gọi API nội bộ của chúng ta. API nội bộ sẽ chọc vào MySQL/Redis để lấy dữ liệu (rất nhanh vì không phải chờ đợi Shopee mỗi lần tải trang), và hiển thị lên UI cho bạn thao tác.

---

## 🚀 Đề xuất bước tiếp theo (Bắt đầu Code)

Để bắt đầu, tôi đề xuất chúng ta sẽ **hoàn thiện phần UI Frontend trước**. Lý do: Giao diện trực quan sẽ giúp bạn hình dung luồng sử dụng nhanh nhất trước khi xây dựng logic Backend khó nhằn.

**Các bước tôi sẽ làm nếu bạn đồng ý:**
1. Xây dựng trang Mock Login (Đăng nhập biểu tượng).
2. Hoàn thiện Sidebar Menu dựa trên cấu hình Role Owner.
3. Xây dựng trang danh sách Sản phẩm (Mock data) có nút "Tạo Link Affiliate".

## Vui lòng cho ý kiến
Bạn có muốn tôi bắt đầu ngay với việc lập trình các giao diện (Frontend) này không? Hoặc bạn cần tôi giải thích thêm về phần nào không?
