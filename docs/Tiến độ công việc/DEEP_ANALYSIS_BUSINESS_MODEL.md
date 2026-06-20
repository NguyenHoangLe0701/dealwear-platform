# 🔬 PHÂN TÍCH CHUYÊN SÂU: MÔ HÌNH KINH DOANH DEALWEAR

Tài liệu này "mổ xẻ" đến tận cùng gốc rễ cách hệ thống Affiliate Shopee và Chợ Pass đồ hoạt động thực tế, các luồng kỹ thuật đằng sau, cũng như các rủi ro (Edge cases) có thể xảy ra.

---

## 🛍️ 1. PHÂN TÍCH LUỒNG SHOPEE AFFILIATE (TIẾP THỊ LIÊN KẾT)

### 📌 1.1 Cơ chế hoạt động (Bản chất kỹ thuật)
Chúng ta không bán hàng, chúng ta là **"Cò mồi số"**. 
Khi bạn tham gia Shopee Affiliate (hoặc qua Network như Accesstrade/Ecomobi), hệ thống cấp cho bạn 1 mã định danh (ví dụ: `aff_id=DEALWEAR_01`). Bạn có thể gắn thêm các tham số theo dõi phụ (gọi là `sub_id`) để biết ai là người click.

**Luồng người dùng (User Journey):**
1. **Khám phá:** Khách hàng lướt web DealWear, thấy cái áo thun local brand đẹp.
2. **Click:** Bấm nút *"Mua trên Shopee"*. Hệ thống Backend của DealWear nhận lệnh này, ghi log vào Database (Khách A vừa click áo B lúc 10h sáng).
3. **Chuyển hướng (Redirect):** DealWear đẩy khách sang link Affiliate, ví dụ:
   `https://shopee.vn/ao-thun?aff_id=DEALWEAR_01&sub_id=click_9988`
4. **Lưu Cookie (Luật chơi của Shopee):** Trình duyệt/App Shopee của khách sẽ lưu lại Cookie chứa mã `DEALWEAR_01`. Cookie này thường có "tuổi thọ" **7 ngày (trên Web) hoặc 30 ngày (trên App)**.
5. **Mua hàng:** Bất cứ lúc nào trong 7-30 ngày đó, khách chốt đơn mua hàng (kể cả họ mua cái áo khác, mua tủ lạnh, hay mua tivi), Shopee đều ghi nhận công lao cho DealWear nhờ cái Cookie kia.

### 📌 1.2 Làm sao DealWear biết nhận được bao nhiêu tiền?
Chúng ta **KHÔNG THỂ** biết ngay lập tức số tiền khi khách vừa bấm mua.
*   **Cách lấy dữ liệu:** DealWear phải dùng API của Shopee (Shopee Open API) hoặc Accesstrade để tự động "kéo" (pull) báo cáo doanh thu về mỗi ngày.
*   **Dữ liệu trả về (Report):** API của Shopee sẽ trả về: Mã đơn hàng (Che ẩn một phần), Số tiền giao dịch, Trạng thái đơn, Tiền hoa hồng (Commission), và cái `sub_id=click_9988` mà ta đã cài cắm lúc đầu.
*   **Khớp dữ liệu:** DealWear dùng `sub_id` này tra ngược lại Database để biết chính xác món đồ nào trên web đang đem lại tiền nhiều nhất, từ đó Admin đẩy món đó lên top đầu.

### 📌 1.3 Rủi ro có thể xảy ra (Trường hợp ngoại lệ / Edge Cases)
1. **Luật "Last Click Wins" (Click cuối ăn tất):** Khách bấm link của DealWear. Nhưng trước khi chốt thanh toán, khách lại lên Facebook bấm nhầm vào link Shopee của một KOL khác. **👉 Hoa hồng thuộc về KOL kia, DealWear mất trắng.**
2. **Khách bom hàng / Trả hàng:** Đơn báo thành công trên app, nhưng khách bom hàng hoặc đổi trả. Shopee sẽ chuyển trạng thái hoa hồng từ `Pending` sang `Rejected` (Hủy). **👉 Phải mất 30-45 ngày Shopee mới đối soát và trả tiền thật.**
3. **Bị khóa link Shopee Open API:** Shopee đôi khi chặn các Tool cào dữ liệu (Crawler) lấy ảnh và thông tin.
    *   **Giải pháp cho Dev:** Dùng Selenium/Puppeteer có gắn Proxy, hoặc xịn nhất là đăng ký chính ngạch Shopee Open Platform để lấy API lấy thông tin sản phẩm chuẩn.

---

## ♻️ 2. PHÂN TÍCH LUỒNG SECOND-HAND (CHỢ PASS ĐỒ)

### 📌 2.1 Cơ chế hoạt động
Đây là mô hình **C2C (Customer to Customer)** thuần túy. DealWear chỉ làm "Bảng tin rao vặt", không giữ tiền, không chịu trách nhiệm vận chuyển.

**Luồng người dùng:**
1. Người bán tạo tài khoản DealWear, upload ảnh áo cũ, nhập mô tả: *"Pass áo khoác mặc 1 lần, giá 200k, liên hệ Zalo 090xxx"*.
2. Bài đăng bay vào hàng chờ (Pending).
3. Admin DealWear kiểm duyệt (Approve) -> Hiện lên web.
4. Người mua lướt web, thấy thích, bấm nút *"Lấy SĐT"*. Gọi điện cho nhau chốt đơn tự do.

### 📌 2.2 Rủi ro lừa đảo (Scam) và cách phòng chống
Vì DealWear không giữ tiền (Không có ví/không thanh toán trung gian), rủi ro lừa đảo (chuyển khoản cọc xong bị block) là cực kỳ cao. Uy tín của DealWear sẽ bị ảnh hưởng nếu làm không chặt.

**Hệ thống cần phát triển các tính năng phòng vệ:**
1. **Report System (Nút Báo Cáo):** Người mua nếu bị lừa có thể bấm nút "Báo cáo lừa đảo" trên bài đăng. Nếu 1 User bị 3 người báo cáo, hệ thống tự động khóa vĩnh viễn (Banned) số điện thoại và email đó.
2. **Hệ thống Verify (Xác thực):** Những người bán uy tín có thể chụp Căn cước công dân (CCCD) gửi Admin. Admin cấp cho họ một huy hiệu **"Tick Xanh Uy Tín"** bên cạnh tên. Người mua sẽ ưu tiên mua của Tick Xanh.
3. **Cảnh báo tự động:** Backend phải cài sẵn một đoạn code chèn chữ cảnh báo to đùng ở dưới mỗi bài đăng 2Hand: *"DealWear không tham gia vào quá trình giao dịch. Vui lòng kiểm tra kỹ hàng trước khi chuyển tiền..."*

### 📌 2.3 Rủi ro "Rác" nội dung (Spam Content)
*   **Trường hợp:** User rảnh rỗi đăng hình đồi trụy, quảng cáo cá độ banh bóng, hoặc bán đồ sai danh mục.
*   **Giải pháp kỹ thuật:** 
    - Bộ lọc từ ngữ bậy bạ (Profanity Filter): Backend duy trì 1 mảng (array) các từ cấm. Nếu Title/Mô tả chứa từ cấm -> Auto Reject bài.
    - Phải giới hạn số bài đăng: 1 User bình thường chỉ được đăng tối đa 3 bài/ngày để chống bot spam.

---

## 🖥️ 3. KIẾN TRÚC API CẦN CÓ ĐỂ ĐÁP ỨNG MÔ HÌNH TRÊN

Thay vì tập trung làm Giỏ hàng, Team Backend cần tập trung thiết kế bộ Database và API sau:

1. **Table `affiliate_products`:**
   - Cột `original_url`: Link shopee gốc.
   - Cột `affiliate_url`: Link đã qua chuyển đổi.
   - Cột `click_count`: Theo dõi số người đã bấm.
2. **Table `secondhand_posts`:**
   - Cột `status`: PENDING (Chờ duyệt), APPROVED (Đã duyệt), REJECTED (Từ chối), SOLD (Đã bán).
   - Cột `seller_id`: Khóa ngoại trỏ về User.
   - Cột `report_count`: Đếm số lượt bị cảnh báo lừa đảo.
3. **Hệ thống Worker (Chạy ngầm):**
   - Viết các Cronjob (chạy ngầm mỗi đêm) để khóa tự động các bài Pass đồ cũ đã đăng quá 30 ngày (để tránh rác Database).
   - Cronjob gọi API Accesstrade/Shopee mỗi 1h sáng để cập nhật số tiền Hoa hồng kiếm được trong ngày hôm qua.
