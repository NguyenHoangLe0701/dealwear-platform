# Hướng Dẫn Giả Lập Shopee Webhook (Testing/Demo)

Tài liệu này hướng dẫn cách sử dụng Postman để giả lập các request Webhook từ Shopee gửi về hệ thống DealWear, rất hữu ích cho quá trình phát triển (Dev) hoặc bảo vệ đồ án khi không có quyền truy cập Shopee Open API thật.

## 1. Cấu hình Secret Key

Bạn hãy mở file `.env` (nếu chưa có thì copy từ `.env.example`) và điền đoạn mật khẩu cực mạnh dưới đây vào biến `SHOPEE_WEBHOOK_SECRET`.

> [!IMPORTANT]
> **Mật khẩu bảo mật mạnh (HMAC-SHA256 Ready):**
> `SHOPEE_WEBHOOK_SECRET=DW_Shopee_WH_x9#K2$vP7!mQ4@nB8vL1`

*(Mật khẩu này dài, có đủ chữ hoa, chữ thường, số và ký tự đặc biệt, chống lại các cuộc tấn công Brute-force).*

Sau khi lưu file `.env`, hãy khởi động lại hệ thống Docker để nạp mật khẩu mới:
```bash
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml up -d
```

## 2. Cấu hình Postman

Tạo một Request mới trong Postman với các thông số sau:

- **Method:** `POST`
- **URL:** `http://localhost:8080/api/v1/webhook-logs/shopee-receive` *(Sửa `localhost:8080` thành IP của VPS nếu bạn test trên mạng thật).*
- **Headers:** Không cần tự nhập Header chữ ký, Script dưới đây sẽ làm việc đó.

### Bước 2.1: Thêm Pre-request Script
Chuyển sang tab **Pre-request Script** trong Postman và dán toàn bộ đoạn code sau vào:

```javascript
// 1. Khai báo Secret Key (Phải giống hệt trong file .env)
const secret = "DW_Shopee_WH_x9#K2$vP7!mQ4@nB8vL1"; 

// 2. Lấy nội dung Body JSON
const payload = pm.request.body.raw;

if (payload) {
    // 3. Shopee dùng thuật toán HMAC-SHA256 để mã hóa
    const hmac = CryptoJS.HmacSHA256(payload, secret);
    
    // 4. Chuyển kết quả sang chuỗi Base64
    const signature = CryptoJS.enc.Base64.stringify(hmac);
    
    // 5. Tự động gắn các Headers bảo mật vào Request
    pm.request.headers.add({key: 'X-Shopee-Signature', value: signature});
    
    // Tự động sinh Event ID để chống lặp đơn (Idempotency)
    pm.request.headers.add({key: 'X-Shopee-Event-Id', value: "evt_test_" + Date.now()});
    
    console.log("Đã tạo chữ ký ảo thành công: " + signature);
} else {
    console.log("Vui lòng nhập Body JSON trước khi gửi.");
}
```

### Bước 2.2: Gắn Body (Dữ liệu giả lập)
Chuyển sang tab **Body**, chọn **raw** và chọn định dạng **JSON**. Dán mẫu Webhook từ Shopee vào:

```json
{
    "ordersn": "260731ABCD1234",
    "status": "COMPLETED",
    "order_value": 500000.0,
    "commission": 50000.0,
    "sub_sub_id_1": "tracking_id_cua_user_123"
}
```

## 3. Tiến Hành Bắn Webhook
Nhấn nút **Send** trên Postman. 
Nếu hệ thống trả về mã `200 OK` cùng thông báo `"Received and Verified"`, xin chúc mừng, bạn đã lừa hệ thống thành công và đơn hàng đã được ghi nhận vào Database!

> [!TIP]
> **Cách Test chống lặp đơn (Idempotency):**
> Trong tab **Headers** của Postman, bạn thử tự nhập bằng tay dòng `X-Shopee-Event-Id` với giá trị cố định (ví dụ `evt_123`), sau đó bấm Send 2 lần. Lần đầu sẽ thành công, lần thứ 2 hệ thống sẽ báo `Duplicate event` để chặn lặp tiền hoa hồng!
