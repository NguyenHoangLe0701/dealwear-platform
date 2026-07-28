# 🛍️ Tài Liệu Nghiệp Vụ: Quy Trình Giao Dịch & Liên Hệ Shop Đối Tác (Partner Shop Lead Flow)

Tài liệu này định nghĩa cách thức giao dịch, liên hệ mua sản phẩm và luồng chuyển đổi giữa người dùng DealWear với các Cửa hàng đối tác bên ngoài (ví dụ: Aphiau Garments).

---

## 🏗️ 1. Nguyên Tắc Thiết Kế (Design Principles)

Không giống như các sản phẩm thương mại điện tử thuần túy (Add to Cart -> Checkout), sản phẩm từ các Shop đối tác Streetwear/Vintage được bán qua các kênh mạng xã hội hoặc trực tiếp tại cửa hàng của họ. Vì vậy, DealWear tối ưu luồng giao dịch theo cơ chế **Lead Redirection + Discount Code Attribution (Chuyển hướng liên hệ + Gán mã ưu đãi)**.

### Mục tiêu:
1. **Tiện lợi cho khách hàng**: Bấm 1 chạm là sao chép được mã giảm giá độc quyền và mở chat nhắn tin trực tiếp với shop.
2. **Không tốn phí vận hành**: Giao dịch hoàn tất trực tiếp giữa khách hàng và shop, không cần cổng thanh toán tích hợp phức tạp.
3. **Báo đơn tức thì cho Shop/Admin**: Hệ thống gửi thông báo real-time qua Telegram Bot để Shop chăm sóc khách hàng ngay lập tức.

---

## 🔄 2. Sơ Đồ Luồng Nghiệp Vụ (Workflow Diagram)

```mermaid
sequenceDiagram
    participant Khach as Khách Hàng (Web Frontend)
    participant BE as Product Service (Backend)
    participant TG as Telegram Bot API
    participant Zalo as Zalo / Messenger (Shop Owner)

    Khach->>Khach: Xem chi tiết sản phẩm của Shop đối tác
    Khach->>Khach: Bấm "Liên hệ mua hàng" -> Mở Modal Popup
    Khach->>Khach: Nhập Tên & SĐT (Không bắt buộc)
    
    alt Lựa chọn 1: Chat Zalo / Messenger trực tiếp
        Khach->>Zalo: Redirect tới Zalo Deep-link với tin nhắn soạn sẵn
        Note over Zalo: "Tôi muốn hỏi mua [Tên sản phẩm] - Voucher [Voucher]"
    else Lựa chọn 2: Gửi yêu cầu tư vấn nhanh
        Khach->>BE: POST /api/v1/products/public/contact-lead
        BE->>TG: POST /bot{Token}/sendMessage
        TG-->>Zalo: Nổ chuông báo đơn mới trên Telegram Điện thoại Shop
        BE-->>Khach: Thông báo gửi yêu cầu thành công
    end
```

---

## 🛠️ 3. Chi Tiết Kịch Bản Vận Hành (Operational Cases)

### 3.1. Cơ chế Sao chép Voucher & Soạn tin nhắn tự động (Voucher Auto-prefilled Chat)
- Trên giao diện chi tiết sản phẩm, hệ thống tự động sinh Mã giảm giá độc quyền của Shop (VD: `APHIAU10` - giảm 10%).
- Nút bấm **"Nhắn Zalo"** sẽ gọi đường dẫn Deep-link:
  ```text
  https://zalo.me/{contactPhone}?text=Chào%20Shop%20em%20muốn%20hỏi%20mua%20sản%20phẩm%20{productName}%20-%20Giá%20{price}%20-%20Mã%20giảm%20giá%20{discountCode}
  ```
- Khi khách hàng click, Zalo tự động mở cửa sổ chat với Shop và điền sẵn câu chào trên. Khách chỉ cần nhấn **Gửi**.

### 3.2. Luồng Báo đơn qua Telegram Bot
Khi khách hàng nhập thông tin và chọn gửi yêu cầu tư vấn trên Web, hệ thống sẽ thực hiện cuộc gọi API ngầm:
- **API Backend**: `POST /api/v1/products/public/contact-lead`
- **Telegram Alert Payload**:
  ```text
  🔔 [ĐƠN HÀNG MỚI] KHÁCH HÀNG ĐANG QUAN TÂM SẢN PHẨM!
  ──────────────────────────────────────
  🛍️ Sản phẩm: STONE ISLAND SS09 BY CARLO RIVETTI INDIGO TEE
  💰 Giá chốt mã APHIAU10: 1.251.000 đ
  📐 Size: XL | Cửa hàng: Aphiau Garments
  👤 Khách hàng: Anh Cường (SĐT/Zalo: 0912xxx)
  🔗 Xem web: http://localhost:5173/jdm-prints/1778700000135
  ```
- **Hành động của Shop**: Chủ shop click vào link Zalo khách hàng gửi kèm trong tin nhắn Telegram để phản hồi và chốt đơn nhanh chóng.

---

## 🔒 4. Tiêu Chuẩn Bảo Mật & Phòng Chống Spam (Anti-Spam Controls)

Để đảm bảo không bị kẻ xấu spam làm hỏng dữ liệu hoặc spam Telegram Bot:
1. **Rate Limiting tại Gateway**: Chỉ cho phép 1 IP gửi tối đa 1 yêu cầu liên hệ/phút (`RequestRateLimiter` cấu hình với Redis).
2. **Ẩn số điện thoại khách hàng trên Web**: Số điện thoại khách hàng gửi lên chỉ được bắn về Telegram riêng của shop hoặc lưu trữ mã hóa trong DB, không hiển thị công khai trên giao diện web của DealWear.
3. **Cấu hình Chat ID độc lập**: Chat ID của mỗi shop đối tác được cấu hình riêng biệt trong hệ thống quản trị để đảm bảo Shop A không nhận được thông báo đơn hàng của Shop B.
