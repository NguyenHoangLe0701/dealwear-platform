# 🚀 KẾ HOẠCH NÂNG CẤP AFFILIATE SERVICE: TỰ ĐỘNG HÓA TOÀN DIỆN

Tài liệu này vạch ra giải pháp nâng cấp `affiliate-service` từ việc nhập liệu thủ công sang cơ chế **Autopilot (Tự động vận hành)**, tích hợp lưu trữ đám mây cho hình ảnh và công cụ tự động đồng bộ.

---

## 🏗️ 1. CƠ CHẾ CÀO DỮ LIỆU TỰ ĐỘNG (AUTOMATED CRAWLER)
*Mục tiêu: Loại bỏ hoàn toàn việc nhập liệu thủ công các trường dữ liệu như Tên sản phẩm, Giá, Ảnh.*

- [ ] **Xây dựng Shopee Scraper Service:**
    - Sử dụng thư viện `Jsoup` hoặc `Selenium` (nếu cần xử lý JS) để bóc tách dữ liệu từ URL Shopee.
    - **Luồng hoạt động:** Admin chỉ cần dán Link Shopee -> Hệ thống tự bóc tách `Product Name`, `Price`, `Original Price`, và `Image List`.
- [ ] **Gắn mã Affiliate tự động:**
    - Viết hàm `LinkTransformer` để tự động chèn `Tracking ID` của DealWear vào URL gốc.
    - Đảm bảo mọi sản phẩm khi được cào về đều mang theo mã kiếm tiền ngay lập tức.

## 🖼️ 2. LƯU TRỮ ẢNH CHUYÊN NGHIỆP (IMAGE HOSTING CLOUD)
*Mục tiêu: Không lưu ảnh trực tiếp trên server hoặc dùng link tạm của Shopee (dễ bị die link).*

- [ ] **Tích hợp Cloudinary API:**
    - Sử dụng **Cloudinary** làm nơi lưu trữ ảnh tập trung (CDN).
- [ ] **Luồng Upload tự động (Auto-transfer):**
    - Khi Crawler lấy được link ảnh từ Shopee -> Hệ thống tự động tải ảnh đó lên Cloudinary.
    - Lưu `Public URL` từ Cloudinary vào Database của `affiliate-service`.
- [ ] **Lợi ích:**
    - Tốc độ tải ảnh cực nhanh (CDN).
    - Ảnh không bao giờ bị mất dù Shopee có thay đổi cấu trúc URL.
    - Giảm tải băng thông cho Server chính.

## 🤖 3. CÔNG CỤ ĐỒNG BỘ TỰ ĐỘNG (SYNC ENGINE)
*Mục tiêu: Dữ liệu luôn chính xác (Real-time) mà không cần con người kiểm tra.*

- [ ] **Spring Scheduled Job (Nightly Sync):**
    - Thiết lập Job chạy vào **02:00 sáng hàng ngày**.
    - **Nhiệm vụ:** Quét toàn bộ danh sách sản phẩm -> Gọi API Shopee kiểm tra giá mới và tình trạng tồn kho.
- [ ] **Cảnh báo Link Chết (Dead-link Detection):**
    - Nếu sản phẩm trên Shopee bị xóa hoặc hết hàng -> Tự động chuyển trạng thái sản phẩm trên DealWear thành `INACTIVE`.

## 📋 DANH SÁCH TASK TRIỂN KHAI (TODO)

| STT | Task | Công nghệ | Trạng thái |
| :--- | :--- | :--- | :--- |
| 1 | Cấu hình `CloudinaryConfig` & API Key | Cloudinary SDK | ⏳ Chờ |
| 2 | Viết Service `ImageUploadService` | Spring Boot | ⏳ Chờ |
| 3 | Triển khai `ShopeeCrawlerUtil` (Jsoup) | Java Jsoup | ⏳ Chờ |
| 4 | Nâng cấp API `POST /products` (Nhận Link -> Tự điền) | REST API | ⏳ Chờ |
| 5 | Viết Job `AffiliatePriceSyncJob` | `@Scheduled` | ⏳ Chờ |

---

> [!TIP]
> **Tại sao làm cách này?**
> Giảng viên sẽ đánh giá rất cao việc bạn ứng dụng **Automation** và **Cloud Service** vào đồ án. Nó chứng minh hệ thống có khả năng vận hành thực tế (Scalable) thay vì chỉ là một trang web tĩnh nhập liệu tay.
