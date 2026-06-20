# 🚀 Kiến Trúc Luồng Thu Thập Dữ Liệu (Data Ingestion Workflow)

Tài liệu này mô tả thiết kế và cách triển khai hệ thống thu thập dữ liệu (sản phẩm, deal) tự động cho Dealwear Platform bằng **n8n**, kết hợp 2 nguồn dữ liệu chính:
1. **Shopee Affiliate:** Quản lý thủ công qua Google Sheets.
2. **Instagram Partner Shop:** Tự động lấy bài post mới (ảnh, caption) từ đối tác.

---

## 🏗 Tổng Quan Kiến Trúc (Architecture Overview)

Kiến trúc sử dụng mô hình **ETL (Extract - Transform - Load)**:
- **Extract (Trích xuất):** Lấy dữ liệu từ Google Sheets (Shopee) và Instagram (qua API/Scraper).
- **Transform (Biến đổi):** n8n chuẩn hóa dữ liệu, tách tên, giá, ảnh thành định dạng JSON chuẩn.
- **Load (Tải):** n8n gọi API `POST` đẩy dữ liệu vào Backend (Spring Boot) và bắn thông báo lên Telegram.

```mermaid
graph TD
    A[Shopee Affiliate] -->|Nhập tay| B(Google Sheets)
    C[Instagram Partner Shop] -->|Tự động quét định kỳ| D{Công cụ cào: Apify / IG API}
    
    B -->|Trigger: New Row| E((n8n - Workflow Engine))
    D -->|JSON Data| E
    
    E -->|1. Chuẩn hóa Data| E
    E -->|2. Gọi REST API| F[Spring Boot Backend: /api/v1/deals]
    E -->|3. Bắn tin nhắn| G[Telegram Deal Channel]
    
    F --> H[(MySQL Database)]
```

---

## 🛠 Triển Khai Luồng 1: Shopee Affiliate + Google Sheets

**Giải quyết:** Không có API Shopee, cần nơi nhập liệu nhanh chóng thay vì làm Admin UI phức tạp.

### Bước 1: Setup Google Sheets
Tạo 1 file Google Sheets với các cột sau:
- `ID_Giao_Dich` (Tự tăng hoặc UUID)
- `Ten_San_Pham`
- `Gia_Goc`
- `Gia_Sale`
- `Link_Anh`
- `Link_Affiliate`
- `Trang_Thai` (Giá trị: `NEW` hoặc `DONE`)

### Bước 2: Thiết kế Workflow trên n8n
1. **Google Sheets Trigger:** Chạy 15 phút/lần. Quét tìm các dòng có `Trang_Thai = 'NEW'`.
2. **Item Lists Node:** Lặp qua từng sản phẩm (nếu có nhiều dòng `NEW`).
3. **HTTP Request Node (Tới Backend):**
   - **Method:** `POST`
   - **URL:** `https://api.dealwear.com/v1/ingest/shopee`
   - **Headers:** `X-API-KEY: <chuỗi_bảo_mật>` (Để tránh bị phá API).
   - **Body:** Truyền JSON chứa Tên, Giá, Link...
4. **Telegram Node:** Gửi tin nhắn định dạng đẹp lên Channel săn deal.
5. **Google Sheets Update Node:** Quay lại file Sheets, sửa cột `Trang_Thai` của dòng vừa xử lý thành `DONE`.

---

## 📸 Triển Khai Luồng 2: Lấy dữ liệu từ Instagram (Shop Đối Tác)

**Giải quyết:** Tránh việc phải tải từng ảnh và copy caption bằng tay từ shop đối tác.

> ⚠️ **Lưu ý kỹ thuật:** Instagram chặn scraping (cào web) trực tiếp rất gắt. Nếu code bot Python tự động đăng nhập cào sẽ bị khóa tài khoản nhanh chóng. 
> **Giải pháp tối ưu:** Sử dụng nền tảng **Apify (Instagram Scraper)** tích hợp vào n8n. Apify có cung cấp tier miễn phí đủ dùng cho sinh viên/đồ án. (Firecrawl không tối ưu cho Instagram).

### Thiết kế Workflow trên n8n:
1. **Schedule Trigger:** Đặt lịch 1 ngày chạy 1 lần (ví dụ 10h sáng).
2. **Apify Node (hoặc HTTP Node gọi Apify API):**
   - Chạy Actor: `apify/instagram-post-scraper`
   - Input: Username của shop đối tác (VD: `@shop_doi_tac_dealwear`).
   - Limit: Lấy 3-5 bài post mới nhất.
3. **Code Node (Xử lý Text):** 
   - Bài post IG thường gom cả tên và giá vào chung 1 Caption.
   - Node này sẽ dùng JavaScript (Regex) để bóc tách:
     - *Tách Giá:* Tìm các chuỗi kiểu `150k`, `150.000đ`, `150,000`.
     - *Tách Tên:* Lấy dòng đầu tiên của caption.
     - *Lấy URL Ảnh:* Trích xuất link ảnh đầu tiên từ mảng ảnh của post.
4. **HTTP Request Node (Tới Backend):**
   - **Method:** `POST`
   - **URL:** `https://api.dealwear.com/v1/ingest/instagram`
   - **Body:** JSON chứa ảnh gốc từ IG và caption đã được xử lý.

---

## 🛡️ Thiết Kế Tại Backend (Spring Boot)

Để hệ thống an toàn, Backend không mở API này cho Public gọi. Bạn cần tạo một Endpoint nội bộ.

### 1. Tạo API Key Authentication
Bảo vệ các endpoint có tiền tố `/api/v1/ingest/**` bằng cách yêu cầu header `X-API-KEY`. 
Trong file `application.yml` Backend cấu hình 1 secret key, khi n8n gọi API phải đính kèm key này vào Header.

### 2. Định dạng dữ liệu DTO
```java
public class IngestionRequestDTO {
    private String source; // "SHOPEE" hoặc "INSTAGRAM"
    private String productName;
    private BigDecimal originalPrice;
    private BigDecimal salePrice;
    private String imageUrl;
    private String externalLink; // Link Shopee Aff hoặc Link bài post IG
    private String rawCaption; // Dành riêng cho IG (lưu lại text gốc để Admin review)
}
```

---

## 🎯 Chiến Lược Báo Cáo Hội Đồng (Điểm Tuyệt Đối)

Khi viết báo cáo hoặc slide thuyết trình, hãy nhấn mạnh các "Buzz-words" này để thể hiện tư duy thiết kế hệ thống chuẩn Enterprise:

1. **Omnichannel Data Ingestion (Thu thập dữ liệu đa kênh):** Không phụ thuộc 1 nguồn. Hệ thống thu thập data từ cả File (Sheets) và Social Media (IG).
2. **Decoupled Architecture (Kiến trúc phân tách):** Tách biệt tầng thu thập dữ liệu (n8n) và tầng Core Business (Spring Boot). Giúp Backend không phải "gánh" các tác vụ cào dữ liệu nặng nề, không làm treo server chính.
3. **Human-in-the-loop (Kết hợp con người và máy):** Với nguồn Shopee, vẫn giữ bước Admin lọc deal bằng tay qua Sheets để đảm bảo chất lượng, nhưng máy lo việc chuyển dữ liệu và post bài.
4. **Anti-Scraping Strategy:** Sử dụng API/Third-party (Apify) để cào Instagram thay vì cào thô bạo (Scraping), giúp hệ thống ổn định và không bị khóa IP.
