# Tài Liệu Kỹ Thuật: Hệ Thống Instagram Crawler & Shop Moderation

Tài liệu này chi tiết hóa cấu trúc, quy trình vận hành và các tiêu chuẩn bảo mật của hệ thống tự động thu thập dữ liệu sản phẩm từ Instagram cho nền tảng DealWear.

---

## 1. Tổng Quan Hệ Thống (System Overview)

Hệ thống giải quyết bài toán nhập liệu sản phẩm từ mạng xã hội thông qua cơ chế cào dữ liệu (scrapping) tự động, xử lý hình ảnh và đưa vào quy trình kiểm duyệt (moderation) tập trung.

### 🛠️ Stack Công Nghệ (Tech Stack)
*   **Crawler Engine**: Playwright (Node.js) kết hợp `stealth` plugin để giả lập hành vi người dùng thật.
*   **Task Management**: Redis & BullMQ xử lý hàng đợi (Queue), đảm bảo hệ thống không bị quá tải khi cào nhiều Shop cùng lúc.
*   **Core Backend**: Spring Boot xử lý nghiệp vụ kiểm duyệt và quản lý sản phẩm.
*   **Data Consistency**: PostgreSQL lưu trữ trạng thái sản phẩm, Prisma ORM quản lý dữ liệu Crawler.
*   **Media Storage**: Tự động đồng bộ ảnh sang Supabase Storage/S3 để tránh tình trạng "Link ảnh chết" từ Instagram.

---

## 2. Kiến Trúc & Luồng Dữ Liệu (Architecture)

### 2.1 Sơ đồ luồng dữ liệu (Data Flow)

```mermaid
graph TD
    Admin((Admin)) -->|1. Kích hoạt cào| FE[Frontend React]
    FE -->|2. HTTP POST| IC[Instagram Crawler Service]
    IC -->|3. Push Job| RD[(Redis Queue)]
    RD -->|4. Pull Job| Worker[Worker Playwright]
    Worker -->|5. Scrape| IG[Instagram Web]
    Worker -->|6. Upload Ảnh| ST[Supabase/S3 Storage]
    Worker -->|7. Notify Webhook| PS[Product Service]
    PS -->|8. Store PENDING| DB[(PostgreSQL)]
    Admin -->|9. Review & Approve| FE
```

### 2.2 Luồng xử lý chi tiết (Sequence Diagram)

```mermaid
sequenceDiagram
    participant Admin
    participant Frontend
    participant Crawler as Instagram Crawler Service
    participant Storage as Supabase Storage
    participant Backend as Product Service

    Admin->>Frontend: Nhấn "Instagram Crawl"
    Frontend->>Crawler: POST /api/crawl {target, shopId}
    Crawler-->>Frontend: 202 Accepted (Job ID)
    
    Note over Crawler: Worker chạy ngầm (Headless Mode)
    Crawler->>Storage: Tải ảnh gốc & Upload lên Bucket riêng
    Storage-->>Crawler: Trả về Public URL
    
    Crawler->>Backend: Webhook POST /api/v1/crawl/webhook
    Note right of Backend: Lưu sản phẩm status = 'PENDING'
    
    Admin->>Frontend: Shop Console (Kiểm duyệt)
    Admin->>Frontend: Nhấn "Approve"
    Frontend->>Backend: PUT /api/v1/partner-shops/{id}/products/{pId}
    Backend-->>Admin: Thành công (Sản phẩm hiển thị công khai)
```

---

## 3. Chi Tiết Kỹ Thuật (Technical Deep-Dive)

### 3.1 Cơ chế cào dữ liệu "2 Lớp" (Dual-Layer Extraction)
Để đảm bảo thu thập đầy đủ 100% bài viết, hệ thống sử dụng cơ chế kép:
1.  **API Listener**: Lắng nghe các phản hồi XHR/JSON từ Instagram khi trình duyệt cuộn trang. Đây là cách nhanh nhất để lấy dữ liệu chất lượng cao.
2.  **DOM Fallback**: Nếu Instagram không trả về JSON (do cơ chế bảo vệ), hệ thống tự động bóc tách (parse) dữ liệu trực tiếp từ mã nguồn HTML (DOM) của trang web.

### 3.2 Thuật toán trích xuất giá (Price Extraction)
Hệ thống sử dụng các mẫu Regex an toàn (đã fix ReDoS) để nhận diện giá tiền trong caption bài viết:
*   Hỗ trợ các định dạng: `150k`, `200.000đ`, `1.5tr`, `300,000 VND`.
*   Tự động tính toán giá DealWear dựa trên `% Markup` đã cấu hình cho từng Shop.

### 3.3 Database Schema (Lược đồ dữ liệu)
*   **Bảng `InstagramPost`**: Lưu thông tin thô từ Instagram (shortcode, caption, timestamp).
*   **Bảng `InstagramMedia`**: Quản lý ảnh/video đã được đồng bộ lên Storage cá nhân.
*   **Bảng `shop_products`**: Lưu thông tin sản phẩm sau khi đã được chuẩn hóa (name, shop_price, dealwear_price, status).

---

## 4. Báo Cáo Chất Lượng Code (SonarQube Remediation)

Hệ thống đã được kiểm tra và khắc phục triệt để các lỗi bảo mật/hiệu suất:

| Mã Lỗi | Loại | Mô tả & Cách khắc phục |
| :--- | :--- | :--- |
| **S5852** | Security | **Fix ReDoS**: Thay thế các Regex backtracking bằng cấu trúc tuyến tính an toàn. |
| **S3776** | Reliability | **Cognitive Complexity**: Refactor hàm `worker.ts` giảm từ 37 xuống <15 bằng cách tách module. |
| **S2486** | Reliability | **Exception Handling**: Đảm bảo toàn bộ khối `catch` đều được log và xử lý, không bỏ trống. |
| **S5843** | Security | **Regex Complexity**: Đơn giản hóa các biểu mẫu tìm kiếm URL trong caption. |
| **S1192** | Maintenance | **Literal Duplication**: Sử dụng biến hằng số thay vì lặp lại chuỗi `'shop_products'` trong SQL. |

---

## 5. Danh Sách Hoàn Thành (Checklist)

- [x] **Crawler Engine**: Hoàn thiện giả lập trình duyệt, vượt qua cơ chế chặn của Instagram.
- [x] **Media Sync**: Tự động chuyển đổi ảnh sang Storage nội bộ (Supabase/S3).
- [x] **Webhook Pipeline**: Tự động báo cáo dữ liệu về Backend khi cào xong.
- [x] **Moderation UI**: Giao diện kiểm duyệt trực quan cho Admin.
- [x] **Security Hardening**: Fix 100% lỗi SonarQube High/Medium.
- [x] **Utility Scripts**: Bộ 11 công cụ quản lý DB/Redis nhanh trong thư mục `scripts/`.

---

## 6. Hướng Dẫn Vận Hành & Debug

### Kiểm tra hệ thống:
*   Xem log Crawler: `docker logs -f instagram-crawler`
*   Kiểm tra Job Queue: Truy cập dashboard BullMQ (nếu có) hoặc dùng `node scripts/check-counts.js`.

### Troubleshooting:
1.  **Bị Instagram chặn (429 Too Many Requests)**: Kiểm tra lại proxy hoặc tăng thời gian delay trong `InstagramEngine.ts`.
2.  **Ảnh không hiển thị**: Kiểm tra cấu hình `SUPABASE_URL` và quyền truy cập Bucket.
3.  **Dữ liệu không về Backend**: Kiểm tra Webhook URL trong file `.env` của Crawler.

