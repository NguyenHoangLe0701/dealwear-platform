# 🕷️ Chiến Lược Cào Dữ Liệu (Crawler Strategy) cho DealWear

**Tài liệu này định hướng cách lấy dữ liệu từ Shopee mà không bị chặn IP và tiết kiệm tài nguyên cho VPS.**

---

## 1. Vấn Đề Hiện Tại

DealWear đang được lên kế hoạch triển khai trên một **VPS 4 CPU (Tài nguyên hạn chế)**. 
Trong kiến trúc backend, hiện tại đang tồn tại một tàn dư của việc cào dữ liệu trực tiếp:
*   **File vi phạm:** `service/notification-service/src/main/java/com/dealwear/notification/service/ShopeeCrawlerService.java`
*   **Vấn đề:** File này sử dụng `WebClient` và `Jsoup` để gọi thẳng đến các URL như `https://shopee.vn/api/v4/flash_sale/...` và `https://shopee.vn/flash_sale`.

### 🚨 Tại sao việc cào dữ liệu trên VPS lại nguy hiểm?

1.  **Chặn IP Data Center (IP Block):** Shopee có hệ thống tường lửa (Anti-bot) cực kỳ nghiêm ngặt. Các dải IP của các nhà cung cấp VPS (Data Center) mặc định bị nghi ngờ là bot. Nếu chạy `ShopeeCrawlerService.java` từ VPS, sớm muộn VPS sẽ bị Shopee chặn (trả về lỗi 403 Forbidden hoặc yêu cầu Captcha), khiến tính năng liệt hoàn toàn.
2.  **Cạn kiệt tài nguyên (Resource Exhaustion):** Hành động parse HTML bằng `Jsoup` hoặc tạo các kết nối HTTP liên tục sẽ tiêu tốn CPU và RAM. Với một VPS 4 CPU đang gánh cả Gateway, Auth, Product, Notification và Affiliate services, việc này sẽ làm sập server.

---

## 2. Giải Pháp Triển Khai (Chiến Lược Mới)

**Tuyệt đối KHÔNG đưa logic cào dữ liệu vào Backend (Spring Boot) chạy trên VPS.**
Backend VPS chỉ nên có nhiệm vụ: **NHẬN DỮ LIỆU ĐÃ CÀO SẴN** và lưu vào Database.

Việc cào dữ liệu phải được chuyển về **Môi trường máy khách (Client-side / Local)**. Có 2 cách tốt nhất:

### Hướng 1: Local Script (Python/Node.js) chạy trên máy tính cá nhân
*   **Cách hoạt động:** Admin viết một file script ngắn (ví dụ `crawler.py`), chạy nó trên laptop cá nhân (sử dụng IP mạng dân cư VNPT/Viettel rất khó bị chặn).
*   Script đọc danh sách link Shopee từ file Excel.
*   Script tự động cào tên, giá, hình ảnh...
*   Script gọi API của VPS: `POST https://api.dealwear.com/affiliates/products/import` để đẩy data sạch lên.
*   **Ưu điểm:** Có thể cào hàng ngàn sản phẩm tự động, 0% rủi ro cho VPS.

### Hướng 2: Chrome Extension (Tiện Ích Trình Duyệt)
*   **Cách hoạt động:** Viết một Chrome Extension nhỏ cho Admin.
*   Admin truy cập link sản phẩm trên Shopee bằng Chrome (đã login tài khoản cá nhân, có đầy đủ cookie, không bao giờ bị Shopee nghi là bot).
*   Admin bấm 1 nút trên Extension -> Extension đọc ngay nội dung trang web hiện tại -> Gửi thẳng API lên VPS.
*   **Ưu điểm:** Tuyệt đối an toàn, 100% bypass mọi cơ chế chống bot của Shopee, rất tiện lợi khi lướt web tìm deal.

---

## 3. Hành Động Yêu Cầu Đối Với Source Code

1.  **Gỡ bỏ / Vô hiệu hóa `ShopeeCrawlerService.java`:** Cần refactor lại tính năng lấy thông báo Flash Sale của `notification-service`. Nếu thực sự cần, hãy chuyển nó sang một external worker chạy ở máy tính cá nhân.
2.  **Cập nhật API Affiliate:** Thay đổi thiết kế của `Task 1.1` và `Task 1.2` trong `AFFILIATE_EXPANSION_ROADMAP.md`. Endpoint sẽ không nhận vào `shopeeUrl` để backend tự đi cào nữa. Thay vào đó, API phải được thiết kế để nhận toàn bộ payload (Tên, Giá, Link...) đã được xử lý xong từ bên ngoài truyền vào.

> **Kết luận:** Hãy biến VPS của DealWear thành một cái "kho" an toàn chỉ nhận và xử lý data nội bộ, thay vì dùng nó làm "tiền tuyến" đi tấn công lấy dữ liệu của các gã khổng lồ TMĐT.
