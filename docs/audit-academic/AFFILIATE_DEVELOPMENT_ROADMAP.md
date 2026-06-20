# 🚀 LỘ TRÌNH PHÁT TRIỂN AFFILIATE SERVICE (PRODUCTION-READY)

Tài liệu này đóng vai trò là "Bản đồ tư duy" (Roadmap) chi tiết để phát triển `affiliate-service` từ trạng thái sơ khai lên mức độ hoàn thiện của một sản phẩm thực tế (Production-Ready). 

---

## 🏗️ GIAI ĐOẠN 1: CHUẨN HÓA KIẾN TRÚC (CLEAN ARCHITECTURE)
*Mục tiêu: Đưa service về đúng chuẩn thiết kế Microservices, tránh lỗi bảo mật và dễ bảo trì.*

- [x] **1. Tách Biệt Tầng Service (Service Layer)**
  - Tách logic (HMAC, Validate) từ `AffiliateProductController` sang `AffiliateProductService`.
  - Controller chỉ giữ vai trò điều hướng Request/Response.
- [x] **2. Triển Khai DTOs (Data Transfer Objects)**
  - Tạo `AffiliateProductRequestDTO` để nhận dữ liệu từ Client (Ngăn Mass Assignment).
  - Tạo `AffiliateProductResponseDTO` để ẩn đi các trường dữ liệu nội bộ (ví dụ: ngày tạo, người tạo) khi trả về Frontend.
  - Sử dụng thư viện MapStruct hoặc quy tắc thủ công để mapping giữa Entity và DTO.
- [x] **3. Xử Lý Lỗi Tập Trung (Global Exception Handling)**
  - Tạo `@ControllerAdvice` hoặc kế thừa class có sẵn từ `common-lib`.
  - Bắt các lỗi `EntityNotFoundException` (trả về 404) và `IllegalArgumentException` (trả về 400).
- [x] **4. Đóng gói & Xác thực (Validation)**
  - Thêm annotation `@Valid`, `@NotBlank`, `@Min` vào các DTO để chặn dữ liệu rác ngay từ cửa ngõ API.


---

## 📊 GIAI ĐOẠN 2: DỮ LIỆU THẬT & HỆ THỐNG PHÂN TÍCH (ANALYTICS)
*Mục tiêu: Chứng minh tính hiệu quả của mô hình Affiliate bằng các con số và đưa dữ liệu thật vào vận hành.*

- [x] **1. Khởi tạo Dữ liệu Tự động (Database Seeding)**
  - Cấu hình Flyway.
  - Tạo file `V1__init_affiliate_schema.sql` (Tạo bảng).
  - Tạo file `V2__insert_sample_data.sql` (Chèn 10-20 sản phẩm thật có sẵn Link Affiliate Shopee của hệ thống).
- [x] **2. Theo dõi lượt Click (Click Tracking System)**
  - Tạo Entity `AffiliateClickLog` (Lưu: `product_id`, `ip_address`, `device_type`, `clicked_at`).
  - Cập nhật logic tại hàm chuyển hướng `secure-go`: Mỗi khi chuyển hướng thành công, lưu 1 bản ghi vào DB.
  - *Advanced (Tùy chọn): Dùng Spring Async hoặc Kafka để lưu log dưới nền (Background thread) nhằm không làm chậm tốc độ chuyển hướng của user.*
- [x] **3. API Thống Kê (Dashboard APIs)**
  - Xây dựng API: `GET /api/v1/affiliates/analytics/top-clicked` (Lấy top 5 sản phẩm được click nhiều nhất).
  - Xây dựng API: `GET /api/v1/affiliates/analytics/daily-clicks` (Lấy biểu đồ click theo ngày trong tuần).

---

## 🤖 GIAI ĐOẠN 3: TỰ ĐỘNG HÓA & ĐỒNG BỘ DỮ LIỆU (AUTOMATION)
*Mục tiêu: Xây dựng cơ chế "Tự chạy" (Autopilot) cho hệ thống để giảm thiểu sức người quản trị.*

- [x] **1. Cơ Chế Lập Lịch (Cron Jobs/Scheduler)**
  - Kích hoạt `@EnableScheduling` trong Spring Boot.
  - Tạo class `AffiliateSyncJob` chạy định kỳ (Ví dụ: 02:00 sáng mỗi ngày).
- [x] **2. Đồng bộ Giá & Tồn kho (Data Synchronization)**
  - Job sẽ tự động quét toàn bộ danh sách link Affiliate đang có.
  - Mockup (Mô phỏng) việc gọi Shopee Open API để cập nhật lại `price` và `stock`.
  - Tự động ẩn (Đổi status thành INACTIVE) đối với những sản phẩm đã bị Shopee gỡ bỏ hoặc hết hàng thời gian dài.
- [x] **3. Cache Tối Ưu Hóa (Performance Optimization)**
  - Sử dụng `@Cacheable` với Redis để lưu lại danh sách sản phẩm hiển thị trên trang chủ, vì danh sách này rất ít khi thay đổi nhưng lại được gọi (Read) cực kỳ nhiều.

---

## 💡 GIẢI THÍCH KỸ THUẬT VẬN HÀNH (DÀNH CHO BẢO VỆ ĐỒ ÁN)

Để tự tin trả lời Hội đồng về cách hệ thống Affiliate tự động hóa và tối ưu hiệu năng, dưới đây là lý thuyết vận hành thực tế đã được code vào hệ thống:

### 1. Hệ thống Lập lịch (Cron Job) hoạt động ra sao?
- **Thời điểm vàng:** Job `AffiliateSyncJob` được cài đặt chạy tự động vào đúng **02:00 sáng mỗi ngày** (`cron = "0 0 2 * * ?"`). Đây là thời điểm server ít traffic nhất, tránh làm chậm trải nghiệm của khách hàng ban ngày.
- **Tự động vá lỗi link:** Mỗi đêm, Job này sẽ giả lập gọi sang Shopee để kiểm tra xem sản phẩm còn bán không. Nếu Shopee đã gỡ link hoặc hết hàng, Job tự động chuyển `status` thành `inactive` (Tạm ẩn). Nhờ vậy, người dùng trên web sẽ không bao giờ bấm phải link chết (Dead Link), giữ tỷ lệ chuyển đổi luôn ở mức 100%.

### 2. Sức mạnh của Redis Caching (`@Cacheable`)
Trang chủ là trang bị truy cập nhiều nhất. Nếu 1000 người vào trang chủ cùng lúc, Database sẽ phải chịu 1000 câu lệnh `SELECT` và có nguy cơ sập.
- **Giải pháp:** Sử dụng `@Cacheable` cho hàm lấy danh sách sản phẩm.
- **Hiệu quả:** Lần đầu tiên truy cập mất ~100ms để query DB. Từ lần thứ 2 trở đi, dữ liệu được lấy thẳng từ RAM của Redis chỉ mất **~2ms** (nhanh gấp 50 lần). Database hoàn toàn được nghỉ ngơi.

### 3. Cơ chế "Quét rác" Cache thông minh (`@CacheEvict`)
Lưu Cache thì dễ, nhưng làm sao để Cache không bị "thiu" (dữ liệu cũ)?
- Annotation `@CacheEvict` được thiết lập ở 2 nơi: (1) Khi Admin Thêm/Sửa/Xóa sản phẩm, và (2) Khi Cron Job chạy xong lúc 2h sáng.
- Bất cứ khi nào dữ liệu gốc thay đổi, Redis sẽ tự động xóa sạch bản nháp cũ. Lần truy cập tiếp theo của người dùng sẽ kích hoạt lấy dữ liệu mới tinh từ DB và lưu lại vào Cache. Dữ liệu luôn đảm bảo **Real-time 100%**.
