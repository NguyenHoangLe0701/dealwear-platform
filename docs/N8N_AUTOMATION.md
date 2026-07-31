# 🤖 Hệ Thống Cào Dữ Liệu Tự Động (n8n Automation)

Tại DealWear, chúng tôi sử dụng **n8n** - nền tảng Workflow Automation mạnh mẽ để tự động hóa quá trình thu thập, xử lý và làm giàu dữ liệu sản phẩm và xu hướng thời trang từ **Instagram**.

<img src="./assets/ShopDoi.png" alt="Cửa hàng đối tác Instagram" width="100%" style="border-radius: 8px; margin: 10px 0;" />

## 🔄 Luồng Hoạt Động (Workflow)

Hệ thống n8n được cấu hình với các luồng công việc (Workflows) tự động chạy định kỳ (Cron Jobs) hoặc kích hoạt qua Webhooks:

1. **Thu Thập Dữ Liệu (Scraping):** 
   - Tự động gọi API hoặc dùng webhook để cào dữ liệu bài viết, hình ảnh từ các Influencer và Brands trên Instagram.
   - Trích xuất thông tin: Hình ảnh sản phẩm, xu hướng thời trang, lượt tương tác (likes/comments), và hashtag liên quan.

<img src="./assets/thuthapcao.png" alt="Bảng dữ liệu cào Instagram" width="100%" style="border-radius: 8px; margin: 10px 0;" />

2. **Tiền Xử Lý & Làm Sạch (Data Processing):**
   - Lọc bỏ các sản phẩm hết hàng hoặc không đạt tiêu chuẩn.
   - Chuẩn hóa định dạng giá tiền, phân loại danh mục (Category).

3. **Lưu Trữ & Cập Nhật (Ingestion):**
   - Đẩy dữ liệu đã làm sạch vào hệ thống thông qua API của `product-service` và `affiliate-service`.
   - Tự động cập nhật trạng thái kho hàng và giá bán mới nhất.

## 📸 Hình Ảnh N8N Workflow

![n8n Workflow](./assets/n8n.png)

---
*Tài liệu này mô tả kiến trúc Data Ingestion tự động của hệ thống DealWear.*
