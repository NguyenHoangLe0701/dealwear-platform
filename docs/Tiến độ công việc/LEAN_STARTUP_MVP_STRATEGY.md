# 🚀 CHIẾN LƯỢC KHỞI NGHIỆP TINH GỌN (LEAN STARTUP MVP STRATEGY)
**Dự án:** DealWear Platform
**Mục tiêu:** Đưa hệ thống lên môi trường thực tế (Production) nhanh nhất, ít rủi ro pháp lý nhất, chi phí vận hành bằng 0 và không làm khó Đội ngũ lập trình.

---

## 🎯 1. BỐI CẢNH VÀ CHIẾN LƯỢC (TẠI SAO CẦN LEAN STARTUP?)
Nếu code một hệ thống Ký gửi (Consignment) khổng lồ với đầy đủ tính năng Cổng thanh toán, Ví điện tử và Vận chuyển, team sẽ mất ít nhất 3-6 tháng và đối mặt với vô vàn rủi ro pháp lý/tài chính.

**Chiến lược MVP (Minimum Viable Product):** Chúng ta sẽ "cắt gọt" hệ thống. Backend chỉ làm phần việc quản lý dữ liệu (Sản phẩm, User, Trạng thái đơn). Còn lại các rủi ro liên quan đến dòng tiền thật sẽ được giải quyết bằng các công cụ bên ngoài (QR Code, App Ngân hàng, App Giao Hàng).

---

## 💳 2. GIẢI QUYẾT KHÂU THANH TOÁN (PAYMENT) MÀ KHÔNG CẦN GIẤY PHÉP
Tuyệt đối không tích hợp trực tiếp Cổng thanh toán (như VNPay, Momo) để tránh rườm rà về ký kết pháp nhân kinh doanh.

### Giải pháp Kỹ thuật: Sử dụng VietQR (Mã QR Chuyển khoản tĩnh/động)
- **Luồng hoạt động (User Flow):** 
  Khách hàng bấm "Thanh toán" -> Website gọi API của VietQR (Miễn phí hoàn toàn) để sinh ra một hình ảnh QR Code.
- **Nội dung QR Code:** Chứa sẵn [Số Tài Khoản Cá Nhân của Admin DealWear], [Số tiền tổng đơn], và [Nội dung CK: Mã đơn hàng DW123].
- **Cách Backend xử lý:**
  - Không cần nhận Webhook từ ngân hàng.
  - Admin nghe tiếng "Ting ting" trên điện thoại -> Mở trang Quản trị (Admin Panel) của DealWear -> Bấm nút **"Xác nhận đã nhận tiền"**.
  - Đơn hàng tự động chuyển từ trạng thái `PENDING_PAYMENT` sang `PROCESSING` (Chuẩn bị giao).

---

## 💰 3. GIẢI QUYẾT KHÂU VÍ TIỀN KÝ GỬI (KHÔNG LÀM VÍ ĐIỆN TỬ)
Việc tạo ra chức năng "Ví tiền" (Wallet) với nút "Rút tiền" trên UI sẽ khiến dự án trông giống một tổ chức tài chính/ngân hàng -> Cực kỳ rủi ro về mặt luật pháp nếu chưa có giấy phép.

### Giải pháp Kỹ thuật: Hệ thống "Sổ Kế Toán Đối Soát Định Kỳ"
- **Thay đổi Database:** Bỏ qua `Wallet Service` rườm rà. Chỉ cần thêm bảng `seller_payouts` (Bảng thanh toán cho người bán).
- **Luồng Ký Gửi (Seller Flow):**
  - Khách muốn gửi đồ pass: Lên web điền form, bắt buộc khai báo thông tin **STK Ngân hàng**.
  - Khi cái áo của khách bán thành công và hoàn tất giao hàng (sau 3-5 ngày), Backend tự động ghi nhận một khoản nợ vào bảng `seller_payouts` với trạng thái `PENDING_PAYOUT` (Chờ đối soát trả tiền).
- **Cách Admin xử lý:**
  - Quy định trên Web: *DealWear đối soát trả tiền ký gửi vào ngày 15 và 30 hàng tháng.*
  - Đến ngày hẹn, Admin xuất danh sách (Export Excel) các khoản cần trả. Dùng App ngân hàng chuyển khoản tay một loạt.
  - Chuyển xong, Admin lên Web ấn nút **"Đã hoàn tất thanh toán"**. User nhận được thông báo Email/App.

---

## 🚚 4. GIẢI QUYẾT KHÂU VẬN CHUYỂN & GIAO HÀNG
Tích hợp API của các hãng vận chuyển (GHTK, GHN) mất rất nhiều thời gian test và đăng ký tài khoản doanh nghiệp.

### Giải pháp Thực chiến:
- Lên đơn thủ công bằng App trên điện thoại.
- Khách đặt hàng xong -> Admin gói cái áo lại -> Mở App GHTK trên điện thoại tự ấn gọi ship (Tạo đơn thu hộ COD hoặc không thu hộ).
- Admin lấy **Mã vận đơn** từ App GHTK -> Dán ngược lại vào trang quản lý đơn hàng của DealWear để hệ thống gửi mã đó cho khách theo dõi.

---

## 🛡️ 5. KHÍA CẠNH PHÁP LÝ & BẢO VỆ DỰ ÁN

| 🔴 Vấn đề Pháp lý | 🟢 Giải pháp Tinh gọn (Mitigation) |
| :--- | :--- |
| **Bảo vệ quyền lợi đồ án** | Để chân trang Web: *"Dự án thử nghiệm Đồ án tốt nghiệp - Không có giá trị pháp lý/thương mại"*. |
| **Giấy phép Kinh doanh** | Nếu muốn đưa ra public kiếm tiền thật: Đăng ký **"Hộ kinh doanh cá thể"** ở phường. Phí 500k, làm trong 3 ngày. Hoàn toàn hợp pháp để buôn bán qua mạng. |
| **Bán hàng Fake (Rep 1:1)** | Thêm 1 checkbox bắt buộc lúc Ký gửi: *"Tôi cam kết chịu trách nhiệm hình sự nếu ký gửi hàng giả"*. DealWear rũ bỏ được trách nhiệm tiếp tay. |

---

## 🎯 TỔNG KẾT: ĐỘI DEV CẦN CODE GÌ NGAY LÚC NÀY?

Nhờ chiến lược Lean Startup, khối lượng công việc Backend đã **giảm đi một nửa**! Các bạn chỉ cần tập trung làm 3 việc cốt lõi sau:
1. **API Ký gửi (Consignment API):** Form điền thông tin đồ muốn pass + Upload ảnh + STK Ngân hàng của người bán.
2. **API Giỏ hàng & Order (Core E-commerce):** Đồ độc bản (Số lượng = 1). Khóa giỏ hàng bằng Redis trong 15 phút.
3. **API Generate QR Code (VietQR):** Nhúng API của VietQR để sinh ra ảnh quét mã chuyển khoản.

Mô hình này vừa chứng minh được tư duy xây dựng hệ thống quy mô lớn, vừa thực tế đến mức có thể **deploy lên AWS/VPS ngay cuối tuần này** và chạy thử nghiệm bán đồ cho bạn bè trong trường!
