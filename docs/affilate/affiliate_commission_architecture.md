# Kiến Trúc Hệ Thống Tracking Hoa Hồng Affiliate - DealWear Platform

Tài liệu này phân tích chuyên sâu về cơ chế cốt lõi của hệ thống Affiliate: Cách tính tiền, quy trình Tracking chống thất thoát, bảo mật chống Hacker ăn cắp hoa hồng, và Hướng dẫn triển khai Production.

---

## 1. Cơ Chế Tracking & Tính Tiền (The Commission Flow)

Quy trình người dùng click vào sản phẩm cho đến khi hệ thống ghi nhận hoa hồng được triển khai qua **5 bước bảo mật khép kín**:

### Bước 1: Sinh Link An Toàn (Secure Link Generation)
- Khi user lướt web và chuẩn bị click vào nút "Mua ngay" trên nền tảng DealWear, Frontend không bao giờ gọi trực tiếp link affiliate của Shopee.
- Thay vào đó, gọi API `GET /api/v1/affiliates/products/{id}/generate-secure-link`.
- **Backend xử lý:** Tạo ra một link trung gian chứa chữ ký HMAC mã hóa từ 3 yếu tố: `ProductID`, `Thời gian hết hạn (expires - 5 phút)` và `SessionID`.

### Bước 2: Gateway Kiểm Duyệt (The Redirector Firewall)
- User bị điều hướng qua `GET /api/v1/affiliates/products/secure-go/{id}?exp=...&sig=...`. 
- Tại đây, hệ thống bật 4 lớp giáp (xem phần Bảo mật bên dưới) để chặn Bot.
- Nếu hợp lệ, hệ thống tạo một bản ghi `AffiliateClickLog` trong Database (chứa `id` của cú click, gọi là `sub_id`).

### Bước 3: Điều Hướng Sang Shopee (SubID Tracking)
- Backend lấy link gốc của Shopee (vd: `https://shope.ee/abcxyz`), tự động gắn thêm tham số truy vết: `?sub_id={click_log_id}`.
- User được Redirect (HTTP 302 Found) sang Shopee và mua hàng.

### Bước 4: Shopee Tính Tiền & Gửi Webhook
- Khi đơn hàng thành công, Shopee dùng `sub_id` này để biết đây là đơn đến từ click nào của DealWear.
- Shopee Open Platform gọi lại API Webhook của DealWear: `POST /webhook-logs/shopee-receive`.
- Payload chứa `orderSn` (mã đơn), `commission` (số tiền hoa hồng), và trạng thái.

### Bước 5: Ghi Nhận Doanh Thu
- DealWear nhận Webhook, xác thực chữ ký HMAC từ Shopee, lưu vào `ShopeeWebhookLog`.
- Một Job chạy ngầm sẽ chuyển log này thành `AffiliateOrder`, cộng dồn vào `DashboardStats` (Tổng hoa hồng, EPC - Earn Per Click, Conversion Rate).

---

## 2. Phân Tích Các Lớp Bảo Mật Chống Hacker (Security Assessment)

Dựa trên việc quét mã nguồn (`AffiliateProductController.java` và `WebhookLogService.java`), hệ thống hiện tại được **Đánh Giá: RẤT CAO (Production-Ready)**. 

Sau đây là các kịch bản Hacker cố gắng phá hoại và cách hệ thống chống lại:

### Kịch Bản 1: Hacker sửa ID sản phẩm để ăn cắp Click (Tampering/Parameter Manipulation)
- **Hành động:** Hacker sửa link `secure-go/1` thành `secure-go/2` (sản phẩm của hacker).
- **Phòng thủ:** Tham số `sig` (Chữ ký HMAC) được băm bằng thuật toán `HmacSHA256` cùng `SecretKey` trên Server. Bất kỳ thay đổi nào trên URL (ID, thời gian) đều khiến `sig` sai lệch -> Hệ thống trả về `403 Forbidden`.

### Kịch Bản 2: Hacker copy link đem đi Spam (Replay Attack)
- **Hành động:** Hacker copy link đã sinh ra gửi vào group Telegram để spam click ảo hòng kéo Conversion Rate xuống hoặc lừa đảo.
- **Phòng thủ:** 
  1. Link chỉ có tuổi thọ **5 phút** (`expires`). Quá 5 phút sẽ bị trả về `410 Gone`.
  2. Ràng buộc `SessionID`: Link sinh ra bởi user A không thể được click bởi user B trên máy khác.

### Kịch Bản 3: Đối thủ dùng Tool/Bot cào dữ liệu hoặc Click Tặc (DDoS / Botnet)
- **Hành động:** Chạy hàng vạn request vào URL Redirect để làm nghẽn Server.
- **Phòng thủ:**
  1. **User-Agent Filter:** Chặn ngay lập tức các bot Crawler (wget, spider).
  2. **Rate Limit qua Redis:** Chỉ cho phép **tối đa 15 clicks / 1 phút / 1 IP**. Quá giới hạn sẽ bị chặn bằng `429 Too Many Requests`.

### Kịch Bản 4: Hacker nhúng link của DealWear vào Website lừa đảo (Clickjacking / Hijacking)
- **Hành động:** Nhúng iframe chạy ngầm trên web đen.
- **Phòng thủ:** Kiểm tra `Referer` Header. Link chỉ hoạt động nếu referer là `dealwear.vn`. Nguồn gốc lạ sẽ bị chặn `403 Access Denied`.

### Kịch Bản 5: Hacker giả mạo Shopee gửi Webhook báo hoa hồng ảo (Fake Commission)
- **Hành động:** Dùng Postman bắn JSON vào cổng Webhook của DealWear báo "Đã nhận được 1 Tỷ VNĐ hoa hồng".
- **Phòng thủ:** API `/shopee-receive` yêu cầu Header `Authorization` chứa chữ ký HMAC. Dữ liệu thô (`rawPayload`) được kiểm tra chéo với `webhookSecret`. Không có Secret, hacker không thể fake được Webhook.

---

## 3. Hướng Dẫn Triển Khai Production (Go-Live Guide)

Để hệ thống hoạt động chính xác tiền thật, khi deploy lên Server Production cần làm các bước sau:

### 3.1. Cấu Hình Environment Variables
Tuyệt đối không để hardcode key, phải inject vào Kubernetes/Docker qua file `.env`:
```env
# Phải là chuỗi random siêu mạnh (ít nhất 32 ký tự). Dùng cho HMAC sinh link secure-go
AFFILIATE_SECURITY_SECRET=your_super_strong_random_secret_for_dealwear

# Lấy từ Dashboard Shopee Open Platform sau khi tạo App
AFFILIATE_SHOPEE_WEBHOOK_SECRET=shopee_app_secret_key
```

### 3.2. Đăng ký Webhook với Shopee
1. Đăng nhập Shopee Open Platform.
2. Vào phần App Console -> Affiliate API.
3. Thiết lập Webhook URL là: `https://api.dealwear.vn/api/v1/affiliates/webhook-logs/shopee-receive`.
4. Subscribe các Event: `Order Created`, `Order Completed`, `Order Cancelled`.

### 3.3. Test Đối Soát Tiền Thật
Trước khi chạy chiến dịch Marketing, thực hiện quy trình "Dummy Order":
1. Lên Shopee tạo 1 sản phẩm giá 1.000 VNĐ.
2. Copy link Shopee ném vào trang Admin của DealWear để sinh link Affiliate.
3. Dùng tài khoản người mua click từ trang DealWear qua Shopee mua hàng (thanh toán thật).
4. Kiểm tra Database:
   - Bảng `affiliate_click_logs`: Phải có 1 dòng ghi nhận click với IP của bạn.
   - Bảng `shopee_webhook_logs`: Vài giây/phút sau khi thanh toán, phải có dòng log báo `eventType = ORDER_CREATED`.
   - Chờ vài ngày, xác nhận "Đã nhận hàng" trên Shopee -> Webhook phải nổ tiếp event `ORDER_COMPLETED` kèm số tiền Hoa hồng.

### 3.4. Vấn Đề Lưu Ý Về Hiệu Năng
- Cần dọn dẹp (Cronjob) bảng `shopee_webhook_logs` định kỳ (ví dụ giữ log 3 tháng) vì dữ liệu rác từ các click hỏng rất lớn.
- Bật Monitoring cho `CircuitBreaker (shopeeService)` trong class `AffiliateProductService` để biết nếu Shopee API bị sập thì hệ thống sẽ tự fallback.
