# 🏛️ ĐẠI BẢN VẼ KIẾN TRÚC & NGHIỆP VỤ: DEALWEAR CONSIGNMENT (C2B2C)

Đây là tài liệu đặc tả hệ thống (System Specification) cực kỳ chi tiết, vạch ra toàn bộ vòng đời, kiến trúc tổng quan, thiết kế cơ sở dữ liệu và giao diện cho mô hình **DealWear Ký Gửi Đồ Hiệu**.

---

## 🗺️ 1. KIẾN TRÚC TỔNG QUAN HỆ THỐNG (SYSTEM ARCHITECTURE)

Hệ thống được thiết kế theo chuẩn **Event-Driven Microservices** để đảm bảo không bị "thắt cổ chai" khi thanh toán và xử lý đơn hàng.

```mermaid
graph TD
    Client[Frontend: React/Vite] --> Gateway[API Gateway - Port 8080]
    Gateway --> Auth[Auth Service]
    Gateway --> User[User Service]
    Gateway --> Product[Product Service]
    Gateway --> Consign[Consignment Service]
    Gateway --> Order[Order & Payment Service]
    Gateway --> Wallet[Wallet Service]
    Gateway --> Notif[Notification Service]

    Order -- Publish Event --> Kafka[Kafka / RabbitMQ Message Broker]
    Consign -- Publish Event --> Kafka
    
    Kafka -- Consume --> Wallet
    Kafka -- Consume --> Product
    Kafka -- Consume --> Notif

    Product --- DB_Product[(PostgreSQL: Product DB)]
    Consign --- DB_Consign[(PostgreSQL: Consign DB)]
    Order --- DB_Order[(PostgreSQL: Order DB)]
    Wallet --- DB_Wallet[(PostgreSQL: Wallet DB)]
    Order --- Redis[(Redis: Cart & Lock)]
```

### Giải thích luồng Event-Driven (Cực kỳ quan trọng):
Khi một đơn hàng thanh toán thành công, `Order Service` KHÔNG gọi trực tiếp sang `Wallet Service` (gọi trực tiếp nếu mạng lag sẽ làm sập cả 2). Thay vào đó, nó bắn một thông báo (Event) lên **Kafka/RabbitMQ**: *"Đơn hàng #123 đã thanh toán"*. 
Lúc này:
- `Wallet Service` tự động nghe thấy, cộng tiền cho người Ký gửi.
- `Product Service` nghe thấy, đổi trạng thái áo thành `SOLD`.
- `Notification Service` nghe thấy, bắn email cho người mua.

---

## 🗄️ 2. THIẾT KẾ CƠ SỞ DỮ LIỆU (DATABASE SCHEMA PROPOSAL)

Để giải quyết bài toán nghiệp vụ, đây là các Table bắt buộc phải xây dựng mới:

### A. Consignment Service DB
*   `consignment_requests`: Yêu cầu ký gửi từ user.
    *   `id` (UUID), `user_id`, `brand`, `condition` (độ mới), `expected_price`, `status` (PENDING, RECEIVED, AUTHENTICATED, REJECTED, RETURNED).
    *   `tracking_number`: Mã vận đơn lúc khách gửi hàng tới kho.
*   `authentication_logs`: Lịch sử thẩm định của Admin.
    *   `id`, `consignment_id`, `admin_id`, `notes` (Ghi chú ví dụ: "Áo fake lô lỗi tag"), `is_real` (boolean).

### B. Product Service DB (Mở rộng)
*   `products`: Bổ sung cột.
    *   Thêm `is_consignment` (boolean).
    *   Thêm `seller_id` (trỏ về User).
    *   Thêm `commission_rate` (Ví dụ 0.2 tức là DealWear ăn 20%).

### C. Order Service DB
*   `orders`: Đơn hàng của khách mua.
    *   `id`, `buyer_id`, `total_amount`, `status` (PENDING_PAYMENT, PAID, SHIPPED, DELIVERED, COMPLETED, CANCELLED).
*   `order_items`: Chi tiết đơn hàng.

### D. Wallet Service DB (Kế toán Sổ Cái - Bắt buộc thiết kế dạng Ledger)
Tuyệt đối không chỉ lưu `balance = 500`. Phải lưu lịch sử giao dịch để đối soát.
*   `wallets`: `id`, `user_id`, `available_balance` (Khả dụng), `frozen_balance` (Đóng băng chờ hoàn hàng).
*   `wallet_transactions`: Lịch sử giao dịch (Biến động số dư).
    *   `id`, `wallet_id`, `amount` (+ hoặc -), `type` (SALE_REVENUE, WITHDRAWAL, REFUND, PLATFORM_FEE).
    *   `reference_id` (Mã đơn hàng liên quan).

---

## 💻 3. CHI TIẾT FRONTEND (UI/UX) - CÁC MÀN HÌNH CẦN VẼ

### A. Customer App (Web Mua Hàng & Ký Gửi)
1. **Flow Ký gửi (Seller Flow):**
   - **Landing Page Ký Gửi:** Trang giới thiệu *"Tại sao nên ký gửi tại DealWear? Phí chỉ 15%, bán siêu nhanh"*.
   - **Step 1 - Khai báo:** Form chọn Brand, Loại đồ, Tình trạng, Up 3 tấm ảnh chụp bằng điện thoại, Nhập giá mong muốn.
   - **Step 2 - Vận chuyển:** Màn hình hướng dẫn đóng gói gửi bưu điện về địa chỉ kho DealWear (Có nút "Tạo mã vận đơn J&T/GHTK" nếu tích hợp API vận chuyển).
   - **My Consignments (Dashboard):** Thanh Timeline Tracking (Ví dụ: `Đã gửi` ➔ `Kho đã nhận` ➔ `Đang lên Web` ➔ `Đã bán`).
2. **Flow Rút tiền (Wallet Flow):**
   - **Ví của tôi:** Hiện cục tiền siêu to. Báo rõ `500k Khả dụng` và `200k Chờ đối soát`.
   - **Form Rút Tiền:** Điền Tên Ngân Hàng, STK. (Lưu lại thông tin ngân hàng cho lần sau).
3. **Flow Khách mua đồ (Buyer Flow):**
   - **Shop Page:** Bộ lọc siêu cấp (Chỉ lọc đồ Like New 99%, Lọc Đồ Cond 8/10).
   - **Chi tiết sản phẩm:** Ghi rõ huy hiệu **"Verified Authentic by DealWear"** (Đã kiểm định). Hiện rõ tình trạng lỗi (nếu có ảnh xước/rách).
   - **Checkout Page:** Form điền địa chỉ ship hàng. Tích hợp thanh toán VNPay QR Code.

### B. Admin Portal (Cổng Quản Trị Hệ Thống)
1. **Kho & Thẩm định (Warehouse & Authentication):**
   - Màn hình quét Mã Vạch (Barcode): Admin cầm gói hàng khách gửi, gõ mã vận đơn vào -> Hiện ra thông tin khách khai báo.
   - Nút bấm duyệt hàng: *"Đồ Real - Duyệt"*. 
   - Khung nhập giá bán chính thức lên Web. (Nút "Tự động trừ 20% phí hiện ra số tiền khách nhận được").
2. **Kế toán & Đối soát (Finance):**
   - Màn hình duyệt lệnh Rút tiền. Hiện danh sách `Nguyễn Văn A xin rút 5 triệu`. Kế toán copy STK chuyển khoản tay xong bấm nút `Đã Chuyển Khoản` trên hệ thống.
3. **Quản lý Vận đơn (Shipping Manager):**
   - In bill gửi hàng cho khách mua. 

---

## 🛠️ 4. CẤU TRÚC THƯ MỤC BACKEND SẼ THAY ĐỔI NHƯ THẾ NÀO?

Trong thư mục `service/` của Mono-repo, cấu trúc sẽ nở rộ ra:

```text
dealwear-platform/
 ├── service/
 │   ├── auth-service/
 │   ├── user-service/
 │   ├── product-service/
 │   ├── notification-service/
 │   │
 │   ├── order-service/           [MỚI]
 │   │   ├── controller/OrderController.java
 │   │   ├── service/CartRedisService.java      <-- Quản lý Giỏ hàng bằng Redis
 │   │   └── service/CheckoutService.java       <-- Logic khóa kho độc bản (Redisson Lock)
 │   │
 │   ├── payment-service/         [MỚI]
 │   │   ├── controller/VNPayWebhookController.java <-- Hứng dữ liệu VNPay trả về
 │   │   └── service/PaymentGatewayService.java
 │   │
 │   ├── consignment-service/     [MỚI]
 │   │   └── controller/ConsignmentController.java
 │   │
 │   └── wallet-service/          [MỚI]
 │       ├── controller/WalletController.java
 │       └── service/LedgerService.java         <-- Ghi log dòng tiền (Cộng/Trừ)
```

---

## 🚨 5. PHÂN TÍCH RỦI RO CHUYÊN SÂU & CÁCH KHẮC PHỤC (DEEP MITIGATION)

| 🔴 Rủi ro Vận hành / Kỹ thuật | 💥 Hậu quả | 🟢 Đề xuất Khắc phục (Solution) |
| :--- | :--- | :--- |
| **1. Bán lố hàng (Over-selling / Race Condition)** | Áo chỉ có 1 cái. Khách A và B cùng bấm thanh toán 1 mili-giây. Cả 2 đều báo thành công. | Dùng **Redis Distributed Lock**. Khi A vào trang thanh toán, khóa cái `product_id` lại 15 phút. B không thể mua. Sau 15p A không trả tiền, giải phóng khóa. |
| **2. Hacker gọi API nạp tiền ảo (Parameter Tampering)** | Dùng Postman gọi API `/api/wallet/add?amount=10000000`. Hệ thống ghi nhận 10 triệu ảo. | Wallet Service **KHÔNG MỞ API CỘNG TIỀN RA NGOÀI**. Nó chỉ lắng nghe Event từ Kafka/RabbitMQ do Order Service sinh ra nội bộ. |
| **3. Bom hàng / Hoàn hàng (Return Abuse)** | DealWear cộng tiền cho người Ký gửi ngay khi bán. Sau đó Khách mua ấn Hoàn Hàng. DealWear mất cả chì lẫn chài. | Xây dựng cơ chế **"Ví Đóng Băng" (Frozen Balance)**. Tiền chỉ chuyển sang "Khả dụng" (Rút được) sau đúng **7 Ngày** kể từ khi Giao hàng thành công (Hết thời hạn khiếu nại). |
| **4. Thẩm định sai hàng Fake (Authentication Failure)** | Lọt 1 cái áo Fake. Khách mua bóc phốt. Sụp đổ toàn bộ thương hiệu DealWear Authentic. | Có chính sách rõ ràng: Bồi thường x3 nếu phát hiện Fake. Admin thẩm định phải chụp lại Tag/Code bảo hành. Hệ thống cần có màn hình cho Admin tải ảnh bằng chứng lúc kiểm duyệt. |
| **5. Dead Stock (Hàng tồn kho rác)** | Khách ký gửi toàn đồ ế, bán 1 năm không ai mua. Chiếm dụng không gian kho bãi. | Hợp đồng Online lúc Ký gửi: *"Sau 60 ngày không bán được, nền tảng tự động giảm giá 20%. Sau 90 ngày tự động giảm 50%. Sau 120 ngày khách chịu phí ship nhận lại đồ"*. Hệ thống Backend phải viết **Cronjob (Batch Processing)** chạy mỗi đêm để tự động cập nhật giảm giá. |
| **6. Giao dịch kẹt lúc Webhook VNPay rớt mạng** | Khách đã trừ tiền trong thẻ ngân hàng, nhưng mạng lag, VNPay báo về DealWear thất bại. Đơn hàng bị hủy. | Viết hệ thống **Job Scheduler (Spring Quartz / Scheduled)**. Cứ 5 phút tự động gọi API "Query Transaction" sang VNPay để hỏi lại tình trạng các đơn bị Pending để cập nhật lại cho đúng. |

---

## ⚖️ 6. PHÁP LÝ & TÀI CHÍNH (LEGAL & TAX COMPLIANCE)

Bởi vì DealWear giữ tiền và đóng vai trò trung gian, mô hình này đụng chạm trực tiếp đến pháp luật Việt Nam. Đây là các điểm cần lưu ý để hệ thống hợp pháp 100% (Rất ăn điểm khi làm Đồ án):

| 📜 Vấn đề Pháp lý | 💡 Giải pháp Thiết kế Hệ thống (Mitigation) |
| :--- | :--- |
| **1. Luật Trung gian Thanh toán (NHNN)** <br> Lập "Ví điện tử" yêu cầu vốn 50 Tỷ VNĐ và giấy phép NHNN. | **Không gọi là Ví Điện Tử.** Đổi tên UI thành *"Số dư chờ đối soát"*. <br> **Về Code:** Cấm tạo API nạp tiền (Top-up) bằng thẻ ngân hàng. Tiền trong ví chỉ được sinh ra nội bộ từ việc "Bán thành công đồ ký gửi". |
| **2. Thuế Thu nhập Cá nhân (TNCN 10%)** <br> Trả tiền hoa hồng cho cá nhân > 2.000.000đ/lần phải nộp thuế. | **Code Logic Trừ Thuế:** Khi User đặt lệnh Rút tiền (Withdraw) > 2.000.000đ, Backend tự động tính trừ 10% tổng số tiền rút. Render hóa đơn tạm tính: *"Thuế TNCN khấu trừ: x VNĐ"*. |
| **3. Đăng ký Sàn Giao dịch TMĐT** <br> Bộ Công Thương yêu cầu khai báo web. | Gắn thêm cờ dưới chân trang (Footer Frontend): *"Đây là dự án Đồ án tốt nghiệp / Thử nghiệm, không nhằm mục đích thương mại"*. Đảm bảo an toàn khi bảo vệ đồ án. |
| **4. Rủi ro Bán Hàng Giả (Sở hữu trí tuệ)** <br> Nền tảng tiếp tay tiêu thụ hàng Fake. | Tạo bảng `terms_of_service_agreements`. Bắt buộc User phải Check vào ô *"Tôi cam kết chịu trách nhiệm hình sự nếu ký gửi hàng giả"* trước khi form Ký gửi được Submit. |

---

## 🎯 KẾT LUẬN & HƯỚNG TRIỂN KHAI CHO TEAM
Mô hình này là một hệ sinh thái cực lớn. Để làm được, Team phải chia giai đoạn (Phases):
*   **Phase 2.1:** Code Giỏ hàng bằng Redis & Checkout giả lập (Chưa móc VNPay).
*   **Phase 2.2:** Dựng CSDL cho Consignment (Quản lý luồng gửi đồ).
*   **Phase 2.3:** Dựng Wallet Service & Gắn VNPay thật.
*   **Phase 2.4:** Tích hợp Kafka để các service nói chuyện mượt mà với nhau.

Bản blueprint này định hình DealWear không còn là đồ án sinh viên, mà là **System Design ngang tầm một Startup gọi vốn vòng Seed**!
