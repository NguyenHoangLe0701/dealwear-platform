# 🎨 PROMPT VẼ SƠ ĐỒ KIẾN TRÚC BẢO MẬT & CHE GIẤU LINK AFFILIATE DÀNH CHO ERASER.IO

> Tài liệu chứa **Eraser.io Diagram-as-Code (Cú pháp mã hóa sơ đồ)** chuẩn định dạng cho [Eraser.io](https://www.eraser.io/).  
> Bạn chỉ cần **Copy toàn bộ đoạn mã bên dưới** và dán thẳng vào trình soạn thảo Eraser.io để tạo ra sơ đồ kiến trúc tuyệt đẹp chuẩn Production!

---

## 📐 1. ERASER.IO ARCHITECTURE DIAGRAM (Sơ Đồ Kiến Trúc Hệ Thống Che Giấu Link 4 Lớp)

*Copy đoạn mã trong ô bên dưới và dán vào chế độ **Diagram** trên Eraser.io:*

```text
// --- DEALWEAR END-TO-END AFFILIATE SECURITY & LINK MASKING ARCHITECTURE ---

// 1. Client Layer
Client [icon: monitor, color: blue] {
  User Browser [icon: user]
  Frontend React/Vite [icon: react] {
    DOM Link Masking [icon: eye-off]
    F12 DevTools Shield [icon: lock]
    BuyTransitionOverlay [icon: play]
  }
}

// 2. Network & Ingress Layer
Ingress & Gateway Layer [icon: server, color: green] {
  Nginx Ingress [icon: nginx]
  Spring Cloud Gateway [icon: cpu] {
    Route Controller [icon: git-branch]
    JWT & CORS Filter [icon: key]
  }
}

// 3. Security Microservice Layer
Microservices Layer [icon: layers, color: orange] {
  Affiliate Service [icon: shield-check] {
    HMAC Engine [icon: file-text]
    Anti-Bot Engine [icon: user-x]
    TSID SubID Generator [icon: hash]
    Async Audit Logger [icon: activity]
  }
}

// 4. Data Layer
Data Layer [icon: database, color: purple] {
  Redis Stack [icon: redis] {
    Rate Limiter (15 Clicks/Min) [icon: clock]
    Session Cache [icon: zap]
  }
  PostgreSQL Supabase [icon: postgresql] {
    affiliate_schema [icon: table]
  }
}

// 5. External E-Commerce Platforms
External Platforms [icon: globe, color: red] {
  Shopee Open API [icon: shopping-bag]
  Lazada & TikTok Shop [icon: shopping-cart]
}

// --- CONNECTIONS & DATA FLOW ---

User Browser > Frontend React/Vite: 1. Click "Mua Ngay"
Frontend React/Vite > BuyTransitionOverlay: 2. Kích hoạt Animation 1.8s (Che Link Thô)
Frontend React/Vite > Nginx Ingress: 3. REST API GET /products/{id}/generate-secure-link

Nginx Ingress > Spring Cloud Gateway: 4. Proxy HTTP Request
Spring Cloud Gateway > Affiliate Service: 5. Forward Request

Affiliate Service > HMAC Engine: 6. Sinh Chữ Ký HMAC-SHA256 (Exp 5 Mins)
Affiliate Service > Redis Stack: 7. Kiểm tra Rate Limit & Anti-DDoS
Affiliate Service > Anti-Bot Engine: 8. Lọc User-Agent & Anti-Crawler

Affiliate Service > TSID SubID Generator: 9. Sinh TSID 64-bit gắn vào sub_id_1
Affiliate Service > Shopee Open API: 10. Gắn SubID vào Link Shopee
Affiliate Service > PostgreSQL Supabase: 11. Async Audit Log Clicks

Frontend React/Vite > Shopee Open API: 12. Redirect Tab Mới Bảo Mật (0ms Exposure)
```

---

## 🔄 2. ERASER.IO SEQUENCE DIAGRAM (Sơ Đồ Luồng Dữ Liệu Chuyển Hướng Chi Tiết)

*Copy đoạn mã này dán vào chế độ **Sequence Diagram** trên Eraser.io:*

```text
// --- DEALWEAR LINK MASKING & HMAC REDIRECT SEQUENCE ---

title DealWear — Link Masking & Affiliate Security Sequence Flow

actor User as Người Dùng
participant FE as React Frontend (Vite)
participant Overlay as BuyTransitionOverlay (FE)
participant Gateway as Spring Cloud Gateway
participant Affiliate as Affiliate Microservice
participant Redis as Redis Cache & Rate Limit
participant DB as Supabase PostgreSQL
participant Shopee as Shopee Open API

User -> FE: 1. Di chuột trên sản phẩm (Hover)
note over FE: DOM Masking: KHÔNG để lộ link Shopee thô trên thanh trạng thái (StatusBar)

User -> FE: 2. Bấm nút "Mua Ngay"
FE -> Overlay: 3. Bật Màn Hình Kính Mờ 3D (1.8s Glassmorphism Animation)

FE -> Gateway: 4. GET /api/v1/affiliates/products/{id}/generate-secure-link
Gateway -> Affiliate: 5. Authenticate & Route Request

Affiliate -> Redis: 6. Check Rate Limit (Max 15 clicks/min/IP)
Redis --> Affiliate: 7. Rate Limit OK

Affiliate -> Affiliate: 8. Anti-Bot Filter & Sinh Chữ Ký HMAC-SHA256 (Sống 5 phút)
Affiliate --> Gateway: 9. Trả về Secure Endpoint Link (/secure-go/123?exp=...&sig=...)
Gateway --> FE: 10. Link HMAC Bảo Mật

note over Overlay: Thanh Tiến Trình (Progress Bar) Đạt 100% (1.8s)
Overlay -> FE: 11. Hoàn thành Animation & Đóng Overlay

FE -> Gateway: 12. GET /api/v1/affiliates/products/secure-go/{id}?exp=...&sig=... (Tab Mới)
Gateway -> Affiliate: 13. Validate HMAC Signature & Expiration

Affiliate -> Affiliate: 14. Xác thực HMAC & Expiration thành công!
Affiliate -> Affiliate: 15. Sinh TSID 64-bit làm sub_id_1
Affiliate -> Shopee: 16. Generate Custom Link kèm sub_id_1
Shopee --> Affiliate: 17. Link Shopee Đã Gắn SubID Hoa Hồng

Affiliate -> DB: 18. Async Log Click Record (Non-blocking)
Affiliate --> User: 19. HTTP 302 Found (Redirect thẳng tới Shopee)
```

---

## 📋 3. BẢNG TỔNG HỢP CÁC LỚP GIÁP BẢO MẬT ĐỂ ĐƯA VÀO CHÚ THÍCH (LEGEND)

| Lớp Giáp (Layer) | Công Nghệ & Vị Trí | Mục Tiêu Bảo Mật |
| :--- | :--- | :--- |
| **Lớp 1: FE Masking** | `ProductCard.jsx` & `BuyTransitionOverlay.jsx` | Ẩn 100% link gốc Shopee khỏi thẻ `<a href>`, dùng Animation 1.8s đệm giấu tham số hoa hồng. |
| **Lớp 2: F12 DevTools Shield** | `vite.config.js` (`sourcemap: false`, ESBuild drop console) | Xóa sạch cây thư mục mã nguồn `src/` và log debug khỏi F12 Developer Tools. |
| **Lớp 3: HMAC-SHA256 Link** | `AffiliateProductController.java` (`/secure-go`) | Tạo link ngẫu nhiên tồn tại đúng 5 phút. Chống giả mạo URL và Replay Attacks. |
| **Lớp 4: Anti-Bot & Anti-DDoS** | User-Agent Filter & Redis Rate Limiter | Chặn các tool cào link tự động, giới hạn 15 clicks/phút/IP để bảo vệ băng thông. |
| **Lớp 5: Anti-Commission Hijacking** | TSID 64-bit Dynamic `sub_id_1` | Gắn mã TSID duy nhất vào Shopee Affiliate link, chống bị tiện ích duyệt web xấu đổi mã hoa hồng. |
