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

---

## 4. Thực tế: Chrome Extension vs Cào Số Lượng Lớn (Bulk Scraping)

**Câu hỏi: Chrome Extension có vẻ hơi "basic" và thủ công. Làm sao để cào hàng trăm, hàng ngàn sản phẩm cùng lúc?**

### A. Vai trò của Chrome Extension (Tiện ích nội bộ)
Extension hiện tại (vừa được code) được thiết kế cho **Cào chọn lọc (Curated Deals)**:
- **Độ ổn định cao nhất:** Chạy trực tiếp trên trình duyệt của bạn (có cookie xịn), Shopee 100% không thể nhận diện bạn là bot. Tỉ lệ block là 0%. Đoạn code bóc tách (`content.js`) tận dụng cấu trúc `JSON-LD` của Shopee nên rất ít khi bị lỗi dù Shopee đổi giao diện HTML.
- **Nhược điểm:** Phải mở từng link để bấm nút cào. Quá chậm nếu muốn nhập kho 1,000 sản phẩm một lúc.

### B. Giải pháp cho "Số Lượng Lớn" (Bulk Scraping)
Để giải quyết bài toán nhập hàng ngàn sản phẩm, bạn **không dùng Extension**, mà phải dùng **Script Tự Động (Automation Script)** chạy tại Local của bạn:
1. **Dùng Python + Playwright/Selenium:** Bạn cung cấp 1 file chứa 1,000 cái link Shopee (hoặc 1 link danh mục Shopee). Python sẽ tự động mở từng tab (như một người thật), bóc tách dữ liệu, và đẩy một cục 100 sản phẩm/lần qua API `POST /bulk-import-from-data` của DealWear.
2. **Nâng cấp Extension (Tùy chọn):** Nâng cấp Extension hiện tại để nó chạy được trên trang **Tìm kiếm của Shopee**. Bạn search "Áo thun nam", bấm 1 nút "Cào toàn bộ trang này", extension sẽ tự động lấy 60 sản phẩm trên trang đó ném thẳng về DealWear mà không cần vào từng sản phẩm.

**Khuyến nghị:** Nếu bạn thực sự có nhu cầu add hàng trăm sản phẩm một lúc, hãy dùng **Giải pháp B.1 (Python Script + Playwright)** chạy dưới Local. API hứng dữ liệu của DealWear đã được làm sẵn để phục vụ việc này (chấp nhận mảng 100 sản phẩm/request).
