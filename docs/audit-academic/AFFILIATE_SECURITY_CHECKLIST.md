# Checklist Bảo mật & Nâng cấp Hệ thống Deal Aggregator (Shopee Affiliate)

*Lưu ý: Đây là tài liệu được điều chỉnh lại dựa trên mô hình: Chủ Website (Admin) là Affiliate duy nhất. Nguồn thu nhập đến từ việc gắn link Shopee Affiliate lên nền tảng để người dùng click qua Shopee mua hàng.*

---

## 1. Các Rủi ro & Lỗ hổng (Threat Model) thực tế cho mô hình này

Vì bạn là Affiliate duy nhất và nhận tiền trực tiếp từ Shopee, hệ thống của bạn **KHÔNG CẦN** quan tâm đến các lỗi như Rút tiền (Withdrawal), Gian lận hoàn tiền (Cashback Fraud), hay Race Condition của Ví điện tử.

Tuy nhiên, bạn phải đối mặt với các rủi ro hoàn toàn mới:

**A. Link Hijacking (Đánh cắp Affiliate Tag):**
- **Kịch bản:** Kẻ gian dùng Extension trình duyệt hoặc viết Script tiêm vào trang web của bạn để tự động thay thế `aff_id` (Mã giới thiệu Shopee của bạn) thành mã của chúng nó trên các nút "Đến nơi bán".
- **Hậu quả:** Bạn mất traffic, mất đơn hàng dù người dùng xuất phát từ web của bạn.

**B. Data Scraping (Bị đối thủ cào dữ liệu deals):**
- **Kịch bản:** Bạn mất công săn mã giảm giá, tìm sản phẩm ngon. Đối thủ viết Bot (Crawler) tự động cào toàn bộ danh sách sản phẩm và mã giảm giá từ API của bạn về web của họ.
- **Hậu quả:** Tốn tài nguyên server (băng thông, CPU) và mất lợi thế cạnh tranh.

**C. Bypassing Link Tracking:**
- **Kịch bản:** Người dùng nhìn thấy sản phẩm ngon, nhưng họ cố tình copy tên sản phẩm sang app Shopee tìm thủ công (không bấm qua link của bạn) để mua qua link người quen của họ.
- **Hậu quả:** Mất hoa hồng.

---

## 2. Giải pháp Phòng chống & Nâng cấp (Dành cho Production)

### 🛡️ Tầng Code Logic (Frontend & Backend)

1. **Che giấu Affiliate Link (Link Cloaking/Redirect):**
   - **Tuyệt đối KHÔNG** phơi bày link Shopee gốc (`https://shopee.vn/universal-link...`) trực tiếp trên thẻ `<a href>` của Frontend.
   - **Cách làm:** Khi User bấm "Mua ngay", hãy gọi API Redirect của bạn: `GET /api/go?productId=123`. Backend sẽ đếm số lượt click, sau đó trả về HTTP 302 Redirect chuyển hướng User tới link Shopee.
   - **Lợi ích:** Kẻ gian không thể dùng extension để đổi mã `aff_id` bằng Javascript được nữa, đồng thời bạn có thể tự thống kê được tỷ lệ Click (CTR).

2. **Chống Crawler/Scraper cào trộm Deal:**
   - **Rate Limiting:** Giới hạn API Load danh sách sản phẩm (Ví dụ: 1 IP chỉ được gọi API lấy danh sách Deal tối đa 30 lần/phút).
   - **Bot Protection:** Cấu hình Cloudflare (WAF) bật chế độ Bot Fight Mode ở mức cơ bản để chặn các user agent lạ hoặc các IP Data Center chuyên đi cào dữ liệu.

3. **Cơ chế Fallback & Quản lý Link chết (Link Rot):**
   - Các chiến dịch Shopee thường xuyên hết hạn hoặc sản phẩm hết hàng.
   - **Cách làm:** Viết một Cron Job trên Backend chạy hàng đêm, gọi API Shopee hoặc kiểm tra HTTP Status của các link Affiliate đang có trên hệ thống. Nếu link die (404) -> tự động ẩn sản phẩm đó khỏi trang chủ để giữ trải nghiệm người dùng.

### 🛡️ Tầng Database / Thiết kế

1. **Bỏ bớt râu ria - Thiết kế tinh gọn:**
   - Xoá hoặc ẩn các tính năng/bảng liên quan đến `Wallets`, `Withdrawals`, `User Commissions`.
   - Bảng `Product` hoặc `Deal` chỉ cần lưu: `id`, `name`, `original_price`, `discount_price`, `shopee_aff_link`, `status`, `click_count`.

2. **Tracking Click (Để tối ưu chiến dịch):**
   - Lập thêm bảng `click_logs` lưu trữ `product_id`, `ip_address`, `clicked_at`. 
   - Dữ liệu này giúp bạn biết được Món đồ nào đang hot, Giờ vàng nào người ta click nhiều để sau này đẩy SEO.

---

## 🎯 Task List Lên Production (Mô hình Cá nhân)

1. [ ] **Xây dựng Redirect Endpoint:** Tạo API `/api/redirect/{productId}`. Frontend chỉ được gọi API này, Backend làm nhiệm vụ chuyển hướng HTTP 302 sang Shopee.
2. [ ] **Làm sạch Database:** Gỡ bỏ các entity/code thừa liên quan đến rút tiền, hoa hồng nội bộ để tránh nợ kỹ thuật (Technical Debt) gây nhầm lẫn về sau.
3. [ ] **Thêm Rate Limiting cơ bản:** Dùng Bucket4j hoặc Redis Rate Limiter để bảo vệ các API Public không bị bot cào sập Server.
4. [ ] **Thống kê Click cơ bản:** Bổ sung cơ chế đếm số lượt click vào sản phẩm để đo lường độ hiệu quả.
