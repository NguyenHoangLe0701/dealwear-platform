# Hướng dẫn Cấu trúc Báo cáo Khóa luận: Dự án Startup DealWear

Tài liệu này là một bản phác thảo ý tưởng giúp bạn (và team) "đóng gói" bộ source code DealWear Platform hiện tại thành một Quyển Báo cáo Khóa luận Tốt nghiệp xuất sắc. Thay vì trình bày như một bài tập sinh viên, hãy định vị nó như một **Dự án Startup công nghệ thực chiến**.

---

## 1. Gợi ý Đặt tên Đề tài (Thesis Titles)

Hãy chọn những cái tên mang tầm vóc hệ thống, có nhắc đến các công nghệ và bài toán lõi:
1. *Nghiên cứu, thiết kế và triển khai nền tảng Affiliate E-Commerce (Startup DealWear) ứng dụng kiến trúc Microservices trên môi trường Production.*
2. *Xây dựng hệ thống Affiliate Marketing chống gian lận đa tầng: Từ giải pháp kiến trúc Microservices đến tối ưu chi phí hạ tầng Cloud.*
3. *Triển khai hệ thống cốt lõi (Core Backend) cho Startup DealWear: Ứng dụng Spring Boot, Supabase và bảo mật đa lớp bằng Nginx Gateway.*

---

## 2. Điểm nhấn "Ăn tiền" cần đưa vào Báo cáo (Key Highlights)

Hội đồng chấm thi thường chán ngán với các bài báo cáo chỉ có CRUD (Thêm/Sửa/Xóa). Hãy nhấn mạnh vào **Cách bạn giải quyết các Nỗi đau thực tế (Real-world Pain Points)** của một dự án kinh doanh:

### A. Bài toán Kiến trúc & Dữ liệu (Architecture & Data)
- **Tách rạch ròi dịch vụ:** Giới thiệu mô hình Microservices (Gateway, Auth, Product, Affiliate...). Giải thích lợi ích của việc nếu Product sập thì Affiliate vẫn chạy.
- **Offload Database lên Cloud:** Thay vì tự cài PostgreSQL gây nặng máy, dự án tích hợp **Supabase** với cơ chế **Connection Pooler (PgBouncer)**. Điều này chứng minh bạn biết cách chống nghẽn cổ chai database khi có 10.000 users truy cập cùng lúc.

### B. Bài toán Tối ưu Chi phí Hạ tầng (DevOps & Cost Optimization)
*(Đây là phần Giảng viên và Tech Lead cực kỳ thích)*
- Trình bày phân tích lý do **Từ chối dùng Kubernetes (K3S)** cho cấu hình VPS 4 Core 8GB vì lãng phí 25% CPU cho các overhead không cần thiết.
- Quyết định lựa chọn kiến trúc "Golden Trio": **Docker Compose + Spring Boot Admin + Sentry.io** thay vì cụm Prometheus/Grafana đắt đỏ.
- Kết quả: Tiết kiệm được ~40% chi phí thuê Server hàng tháng cho Startup mà vẫn đảm bảo được khả năng theo dõi lỗi (Error Tracking) theo thời gian thực.

### C. Bài toán Bảo mật & Chống gian lận (Security & Anti-Fraud)
- **Cơ chế chống trộm hoa hồng:** Giải thích thuật toán sinh link Affiliate sử dụng **HMAC-SHA256**, gắn IP khách hàng vào chữ ký và thiết lập thời gian sống (TTL) 5 phút.
- **Nginx Shield:** Trình bày cấu hình Nginx chặn đứng nạn Brute-force mật khẩu (giới hạn 5 req/s ở API Login) và chống DDoS cơ bản.
- **Cơ chế Fallback (Resilience4j):** Đưa ra kịch bản khi API của Shopee bị lỗi, hệ thống của bạn không bị treo (nhờ Circuit Breaker) mà tự động fallback sang cơ chế nối chuỗi link, đảm bảo khách hàng vẫn mua được đồ.

---

## 3. Gợi ý cấu trúc các Chương (Table of Contents)

Nếu đây là Khóa luận, quyển báo cáo nên được chia thành:
* **Chương 1: Tổng quan dự án Startup DealWear** (Bài toán kinh doanh, Mô hình Affiliate, Khó khăn thách thức).
* **Chương 2: Cơ sở Lý thuyết & Công nghệ lựa chọn** (Microservices vs Monolith, Tại sao chọn Spring Boot, Docker, Supabase).
* **Chương 3: Phân tích & Thiết kế Hệ thống** (Vẽ sơ đồ luồng dữ liệu, ERD Database, Thiết kế API, Sơ đồ thuật toán mã hóa HMAC).
* **Chương 4: Triển khai Hạ tầng & Tối ưu hóa trên Production** (Quá trình deploy lên VPS, bài toán loại bỏ Grafana thay bằng Sentry, cấu hình Nginx).
* **Chương 5: Kết quả đạt được & Định hướng tương lai** (Show ảnh web thực tế, show ảnh log Sentry bắt lỗi, Kế hoạch thêm tính năng Rút gọn link / Kafka cho phase 2).

---

## 4. Ghi CV đi xin việc sau khi Tốt nghiệp

Sau khi đồ án được chấm điểm và web chạy thực tế trên `dealwear.vn`, hãy ghi vào CV như sau:

> **Co-founder / Backend Engineer | DealWear Affiliate Platform**
> - Xây dựng hệ thống lõi Microservices bằng Spring Boot 3 và Java 21 cho nền tảng trung gian Affiliate.
> - Thiết kế giải pháp bảo mật Link Affiliate chống trộm hoa hồng (HMAC + TTL), đảm bảo an toàn doanh thu.
> - Cấu trúc hạ tầng Docker trên VPS, tối ưu hóa giảm 40% chi phí bằng Sentry.io và Spring Boot Admin.
> - Cấu hình Nginx Gateway xử lý Rate Limiting chống Brute-force và DDoS.
