# Kế hoạch Tích hợp: Shopee Open API (Chống mất Hoa hồng)

Chào bạn, dựa theo các nguyên lý khắt khe mà bạn vừa nêu, mình đã rà soát lại toàn bộ thư mục `affiliate-service` và phải thừa nhận rằng hệ thống hiện tại đang **vi phạm nghiêm trọng** nguyên tắc số 1 và số 3. Nếu chạy thực tế, chúng ta có nguy cơ mất 100% doanh thu hoa hồng vì Shopee sẽ từ chối Tracking.

Dưới đây là kết quả rà soát và Kế hoạch đại tu:

## 1. Vấn đề Sinh Link "Tự chế" (Nối chuỗi thủ công)
- **Tình trạng hiện tại (Nguy hiểm):** Trong file `AffiliateProductController.java` (hàm `secureRedirectToAffiliate`), mã nguồn đang dùng cách nối chuỗi thuần túy: `finalUrl + "?sub_id=" + trackingId`. Cách này làm link affiliate trở nên vô nghĩa với hệ thống Tracking của Shopee.
- **Giải pháp:** Xóa bỏ đoạn nối chuỗi này. Mình sẽ viết thêm một `ShopeeApiService` dùng RestTemplate để gọi sang Shopee API (`Generate Custom Affiliate Link`). Truyền `trackingId` của chúng ta vào tham số `sub_sub_id_1` của Shopee để họ trả về Link Rút Gọn (`https://shope.ee/...`).

## 2. Vấn đề Đối soát Đơn Hàng (Sub-ID Tracking)
- **Tình trạng hiện tại:** Tốt một nửa. Chúng ta đã có cơ chế sinh TSID (`trackingId`) cực xịn và lưu vào bảng `affiliate_click_logs`. 
- **Giải pháp:** Chỉ cần kết nối `trackingId` này vào tham số `sub_sub_id_1` khi gọi API sinh link (như giải pháp 1) là hệ thống sẽ tự động ghép nối (map) được đơn hàng khi Webhook đổ về.

## 3. Vấn đề Quản lý Access Token
- **Tình trạng hiện tại (Nguy hiểm):** Hệ thống hoàn toàn KHÔNG CÓ chỗ nào lưu Access Token của Shopee, cũng không có cơ chế xin cấp lại (Refresh Token).
- **Giải pháp:** 
  1. Tạo Entity và Repository cho bảng `sys_config` để lưu trữ cặp `access_token` và `refresh_token` kèm theo `expires_at`.
  2. Viết một Cron Job `@Scheduled` (chạy mỗi đêm) kiểm tra xem token còn hạn < 3 ngày hay không. Nếu có, tự động lấy `refresh_token` để call sang Shopee xin token mới và ghi đè vào DB.

## 4. Vấn đề AdBlockers & Redirect
- **Tình trạng hiện tại:** ✅ **ĐÃ CHUẨN.**
- **Phân tích:** Mã nguồn hiện tại trong Controller đang trả về `ResponseEntity.status(HttpStatus.FOUND)`. Đây chính xác là mã **HTTP 302 (Found)** chứ không phải 301, hoàn toàn đúng chuẩn để bypass các rào cản AdBlocker cơ bản.

## User Review Required
> [!IMPORTANT]
> Khối lượng công việc để đập đi xây lại phần sinh Link và quản lý Token này là tương đối lớn. Mình sẽ cần tạo thêm:
> 1. `SysConfig` Entity & Repository.
> 2. `ShopeeApiService` để gọi HTTP sang API Shopee.
> 3. Job `ShopeeTokenRefreshJob`.
> 
> Trước khi mình bắt đầu code, bạn muốn mình **rà soát và chỉnh sửa lại đoạn Webhook để chuẩn bị bóc tách `sub_sub_id`** hay mình bắt tay ngay vào **làm API sinh link và Job Token** trước?
