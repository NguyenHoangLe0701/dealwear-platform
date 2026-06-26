# Kế hoạch Triển khai AI Content & Smart Link (Phiên bản Nâng cao - Chuẩn Doanh Nghiệp)

Dựa trên yêu cầu khắt khe về tối ưu chi phí (Token) và chất lượng Content chuyên biệt cho từng nền tảng, dưới đây là bản thiết kế lại toàn bộ luồng xử lý AI.

## User Review Required

> [!IMPORTANT]
> Bản thiết kế này đã được bổ sung các "Lớp khiên bảo vệ" (Guardrails) để chống lãng phí Token AI và Hệ thống Prompt chuyên sâu (System Instructions). Bạn vui lòng xem kỹ phần **Prompt Engineering** bên dưới xem đã đúng ý đồ tư vấn bán hàng chưa nhé!

## 1. Tối ưu chi phí & Chống Spam (Anti-Abuse)

Ngay cả khi tài khoản là Admin, việc gửi request bừa bãi hoặc quá dài cũng sẽ làm cạn kiệt ngân sách Token API.
- **Giới hạn ký tự đầu vào (Validation):** Input mô tả sản phẩm (`productName`) sẽ bị giới hạn tối đa **200 ký tự**. Đủ để truyền đạt ý tưởng nhưng không thể nhét nguyên một bài báo vào để phá hệ thống.
- **Giới hạn tần suất (Rate Limit):** Áp dụng cấu hình chặn ở Gateway hoặc Controller: Tối đa **5 requests / phút / User**. Nếu vượt quá, trả về lỗi 429 Too Many Requests.

## 2. Thiết kế "Kho học liệu" & Ràng buộc ngữ cảnh (System Prompt Guardrails)

Trong `GeminiService.java`, thay vì dùng Prompt thông thường, ta sẽ xây dựng một **System Prompt (Chỉ thị hệ thống)** cực kỳ nghiêm ngặt:

```text
Bạn là một chuyên gia Marketing Affiliate xuất sắc của nền tảng thời trang DealWear.
Nhiệm vụ duy nhất của bạn là viết Caption quảng cáo bán quần áo, phụ kiện thời trang.

RÀNG BUỘC TUYỆT ĐỐI (GUARDRAILS):
1. Nếu thông tin đầu vào KHÔNG PHẢI là quần áo, thời trang, phụ kiện, hoặc là câu hỏi linh tinh (ví dụ: thời tiết, chính trị, code, v.v.), BẠN PHẢI TỪ CHỐI BẰNG CÂU: "Xin lỗi, tôi là trợ lý AI chuyên biệt của DealWear. Tôi chỉ hỗ trợ viết bài quảng cáo thời trang và phụ kiện."
2. Không bao giờ giải thích thêm, chỉ xuất ra nội dung bài viết.
```

## 3. Tối ưu Content theo từng Nền Tảng (Platform-Specific Optimization)

Khi gọi API AI, backend sẽ chèn thêm bộ luật riêng biệt dựa vào biến `platform` người dùng chọn:

- **TikTok:**
  - *Luật AI:* "Viết cực kỳ ngắn gọn (dưới 150 chữ). Văn phong GenZ, tạo sự tò mò. Kết bài luôn là lời kêu gọi bấm vào Link Bio hoặc Giỏ hàng màu vàng."
- **Instagram:**
  - *Luật AI:* "Phong cách Aesthetic (thẩm mỹ), sang trọng hoặc lifestyle. Tập trung miêu tả cảm giác khi mặc. Xuống dòng đẹp mắt. Chèn ít nhất 10-15 hashtag chuyên về thời trang ở cuối bài."
- **Facebook:**
  - *Luật AI:* "Viết chi tiết hơn, có bố cục rõ ràng (Tiêu đề in hoa gây sốc -> Vấn đề khách hàng gặp phải -> Giải pháp từ sản phẩm -> Kêu gọi hành động mạnh mẽ). Giãn cách dòng thoáng, nhiều emoji minh họa."
- **Zalo:**
  - *Luật AI:* "Văn phong thân thiện, chân thực, gần gũi như đang nhắn tin với bạn bè. Ngắn gọn, tập trung thẳng vào giá và chất lượng."

## 4. Các thay đổi Code (Backend)

### [MODIFY] `service/notification-service/src/main/java/com/dealwear/notification/service/GeminiService.java`
- Đổi cách build Prompt: Tách biệt rõ ràng **System Instructions** (Quy định vai trò) và **User Prompt** (Nội dung cần viết).
- Thêm `if (productName.length() > 200) throw new Exception("Vượt quá giới hạn ký tự");`
- Cấu hình lại Timeout 30 giây cho `WebClient`.

### [MODIFY] `service/notification-service/src/main/java/com/dealwear/notification/config/SecurityConfig.java`
- Thêm `@EnableMethodSecurity` và `RoleHeaderAuthenticationFilter` để cấp quyền ADMIN chuẩn xác, giải quyết triệt để lỗi 500 khi gọi API hiện tại.

### [MODIFY] `service/affiliate-service/src/main/java/com/dealwear/affiliate_service/controller/AffiliateProductController.java`
- Bổ sung `@GetMapping("/{id}/redirect")` để Frontend (Smart Link) có thể ghép UTM và cho ra một Link Affiliate Tracking vĩnh viễn mang đi Share.

## Verification Plan

### Automated Tests
- Gửi Prompt: *"Cách nấu món phở bò?"* -> AI phải trả lời: *"Xin lỗi, tôi là trợ lý AI chuyên biệt..."*
- Gửi Prompt mô tả dài 300 chữ -> Hệ thống từ chối để tiết kiệm token.
- Gửi Prompt yêu cầu viết cho Instagram -> Kết quả phải có dải hashtag.
