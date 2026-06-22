# 🛡️ CHUYÊN ĐỀ TRÌNH BÀY: KIẾN TRÚC BẢO MẬT AFFILIATE (ANTI-SCRAPING & HIJACKING)

*Tài liệu này được biên soạn tối ưu để đưa lên Slide PowerPoint trình bày trước Hội đồng. Nội dung đi thẳng vào vấn đề, sử dụng keyword kỹ thuật chuẩn và mô hình trực quan.*

---

## 1. ĐẶT VẤN ĐỀ (Vấn đề Hội đồng đặt ra)
* **Kịch bản:** Đối thủ sử dụng Bot/Crawler để "cào" (scrape) toàn bộ link Affiliate tĩnh (ví dụ: `/go/123`) trên hệ thống và mang về nhúng vào website của họ.
* **Hệ quả:** Dữ liệu bị đánh cắp, băng thông máy chủ bị lạm dụng, và có nguy cơ thất thoát hoa hồng nếu đối thủ tìm cách phân tích để thay thế Affiliate ID.

---

## 2. GIẢI PHÁP CỦA HỆ THỐNG: CÔNG NGHỆ HMAC SIGNED URLs
Để giải quyết triệt để, hệ thống DealWear **KHÔNG DÙNG LINK TĨNH**. Chúng em áp dụng cơ chế **Cryptographic Signed URLs (Chữ ký mật mã học HMAC-SHA256)** — tương tự công nghệ Presigned URL của AWS S3 hoặc Secure Token của Cloudflare.

### Đặc điểm cốt lõi:
Một link truy cập hợp lệ không thể đoán trước, chỉ được sinh ra tại thời điểm User thao tác, có cấu trúc:
👉 `/api/v1/affiliates/products/secure-go/123?exp=1715560000&sig=XyZ98...`

Trong đó:
* `exp` (Expire): Thời điểm link hết hạn (Timestamp).
* `sig` (Signature): Chữ ký điện tử bảo mật.

---

## 3. SƠ ĐỒ LUỒNG HOẠT ĐỘNG (Dùng cho Slide)

```mermaid
sequenceDiagram
    autonumber
    participant U as User (Trình duyệt)
    participant F as Frontend (ReactJS)
    participant B as Backend (Affiliate Service)
    participant S as Shopee (Đích đến)

    Note over U,B: Giai đoạn 1: Sinh Link Động
    U->>F: Hover/Click vào nút "Mua ngay"
    F->>B: GET /123/generate-secure-link
    B->>B: Băm SHA-256 (ID + Hạn 5 phút + Session ID + SecretKey)
    B-->>F: Trả về Link: /secure-go/123?exp=...&sig=...

    Note over U,B: Giai đoạn 2: Chuyển hướng & Xác thực
    F->>B: Gọi URL vừa được sinh ra
    B->>B: 1. Kiểm tra Thời gian (exp > Hiện tại?)
    B->>B: 2. Băm lại chuỗi & So sánh Chữ ký (sig == Expected?)
    B->>B: 3. Kiểm tra Session ID có khớp trình duyệt?
    
    alt Bị giả mạo / Hết hạn
        B-->>U: 🚫 HTTP 403 / 410 (Khóa truy cập)
    else Hợp lệ
        B->>S: 🚀 HTTP 302 Chuyển hướng (+ Affiliate ID)
    end
```

---

## 4. BỐN LỚP GIÁP BẢO VỆ TUYỆT ĐỐI (Phần Biện Luận)

Khi trình bày, hãy nhấn mạnh 4 điểm này để thuyết phục hội đồng 100%:

### 🛡️ Lớp 1: Chống giả mạo (Anti-Tampering) bằng HMAC
Chữ ký `sig` được mã hóa một chiều bằng **Secret Key** chỉ lưu trên Server. Nếu hacker tự ý sửa ID sản phẩm `123` thành `456` hoặc tự kéo dài thời gian `exp`, chữ ký lập tức sai lệch và Server sẽ chặn đứng (`HTTP 403 Forbidden`).

### ⏳ Lớp 2: Chống dùng lại (Anti-Replay Attack) bằng Time-To-Live (TTL)
Đường link sinh ra **chỉ sống đúng 5 phút**. Dù đối thủ có dùng tool cào được hàng ngàn link của hệ thống đi nữa, thì chỉ 5 phút sau toàn bộ dữ liệu đó trở thành rác. Không thể mang về nhúng vào website của đối thủ để chạy lâu dài.

### 🔒 Lớp 3: Khóa cứng theo người dùng (Session Binding)
Thuật toán HMAC được trộn thêm `Session ID` của phiên làm việc hiện tại. Nếu đối thủ copy link dán sang máy tính khác hoặc gửi cho người khác, link sẽ bị vô hiệu hóa vì sai Session ID. *Link sinh ra cho ai thì chỉ máy người đó click được.*

### 🛑 Lớp 4: Chặn đứng Bot cào API (Rate Limiting via Redis)
Nếu hacker chuyển hướng sang việc "cào" API sinh link thay vì cào link đích? Hệ thống đã có bộ đếm Redis ở Gateway: Bất kỳ IP nào gọi API sinh link quá **15 lần/phút** sẽ tự động bị tống vào Blacklist, cắt đứt công cụ tự động của đối thủ.

---

## 5. CÂU HỎI MỞ RỘNG & CÁCH TRẢ LỜI
*(Slide Backup / Q&A)*

**❓ Câu hỏi:** *Nếu hacker chiếm quyền Nginx hoặc lợi dụng lỗ hổng XSS trên Frontend để đổi trực tiếp mã HTML thành link Shopee của hacker thì sao? Lúc đó Backend cũng vô dụng!*

**✅ Trả lời:** 
"Dạ đúng thưa thầy/cô, nếu hacker chiếm được Nginx thì hệ thống đã bị tổn thương hạ tầng (Infrastructure Compromise). Tuy nhiên, về mặt Software Architecture, nhóm em đã phòng chống việc này thông qua 2 lớp bảo vệ Frontend:
1. **Chống XSS:** Sử dụng thư viện ReactJS mặc định tự động escape mọi chuỗi Render, ngăn chặn chèn thẻ `<script>` độc hại.
2. **Content-Security-Policy (CSP):** Em cấu hình Header HTTP CSP tại Gateway, quy định trình duyệt CHỈ ĐƯỢC PHÉP tải và chạy file JavaScript đến từ tên miền nội bộ của dự án. Kẻ gian không thể chèn script kéo từ tên miền của hacker vào hệ thống."
