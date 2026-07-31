# 🗺️ Lộ Trình Mở Rộng Hệ Thống (Roadmap - Phase 2)

Tài liệu này vạch ra lộ trình công nghệ và các tính năng nâng cao (Scale-up) cần triển khai *SAU KHI* hệ thống đã hoàn tất quá trình tối ưu cơ bản (Hardening) ở Phase 1. 
Mục tiêu của Phase 2 là đưa DealWear Platform trở thành một hệ thống **Sẵn Sàng Cho Dữ Liệu Lớn (Big Data Ready)** và vận hành tự động (Automation).

---

## 🏗️ 1. Nâng Cấp Hạ Tầng & Tự Động Hóa (Infrastructure & GitOps)

### 1.1. Tự Động Hóa Scale (Horizontal Pod Autoscaler - HPA)
- **Vấn đề:** Hiện tại số lượng container bị fix cứng (VD: 1 Gateway, 1 Product Service). Khi có Flash Sale, lượng truy cập tăng vọt sẽ làm server quá tải. Nếu cấu hình số lượng lớn sẵn thì lại tốn kém khi không có ai truy cập.
- **Giải pháp:** Cấu hình HPA trên Kubernetes. K8s sẽ theo dõi, nếu CPU của Service vượt 70%, nó tự động đẻ thêm 2-3 container mới. Khi hết Sale, nó tự động giảm về 1 container để tiết kiệm tiền.

### 1.2. Triển Khai Không Downtime bằng GitOps (ArgoCD)
- **Vấn đề:** Hiện tại khi deploy code mới, chúng ta phải SSH vào VPS gõ `kubectl apply` hoặc `docker-compose`. Rất thủ công và dễ sai sót.
- **Giải pháp:** Cài đặt **ArgoCD**. Nó sẽ theo dõi nhánh `main` trên GitHub. Cứ có code mới được merge, ArgoCD sẽ tự động kéo về và apply lên K8s. Đặc biệt hỗ trợ **Blue/Green Deployment** (Chạy song song 2 bản cũ-mới, người dùng không hề biết hệ thống đang được update).

---

## 🗄️ 2. Tối Ưu Lưu Trữ & Dữ Liệu (Data Optimization)

### 2.1. Tách Biệt Đọc/Ghi Database (Read/Write Replica)
- **Vấn đề:** Trong E-Commerce, 90% lượng request là Đọc (Xem sản phẩm) và chỉ 10% là Ghi (Tạo đơn hàng). Dồn tất cả vào 1 DB sẽ gây nghẽn cổ chai (Bottleneck).
- **Giải pháp:** Thiết lập PostgreSQL Master-Slave Replication. Master chỉ dùng để `INSERT/UPDATE` (Tạo đơn, thanh toán). Các Replica (Slave) chỉ dùng để `SELECT` (Tìm kiếm sản phẩm).

### 2.2. Lưu Trữ File Trạng Thái Riêng Biệt (Object Storage S3)
- **Vấn đề:** Ảnh sản phẩm hiện tại có thể đang bị dính chặt vào ổ cứng của VPS. Nếu chạy 3 container Product Service, ảnh up lên container này thì container kia sẽ không thấy.
- **Giải pháp:** Chuyển toàn bộ ảnh sang lưu trữ ở S3 (Của AWS) hoặc tự build server **MinIO**. Microservice chỉ lưu đường link ảnh vào DB.

### 2.3. Công cụ Tìm kiếm Siêu Tốc (Elasticsearch)
- **Vấn đề:** Tìm kiếm sản phẩm bằng câu lệnh SQL `LIKE %từ_khóa%` rất chậm nếu có hàng triệu sản phẩm, và không hỗ trợ tìm lỗi đánh máy (Typo).
- **Giải pháp:** Tích hợp Elasticsearch. Sync dữ liệu từ DB sang ES qua Kafka. Giúp tìm kiếm mờ, gợi ý từ khóa (Autocomplete) trong vòng chưa tới 50ms.

---

## 📈 3. Nghiệp Vụ Kinh Doanh Nâng Cao (Advanced Business)

### 3.1. Hệ Thống Gợi Ý Sản Phẩm (Recommendation Engine)
- **Mô tả:** Sử dụng Kafka để stream toàn bộ sự kiện click, xem hàng, bỏ vào giỏ hàng của User. Dựa vào đó xây dựng thuật toán Machine Learning nhỏ để gợi ý "Những người mua áo này cũng mua chiếc quần kia", giúp tăng doanh số tự động.

### 3.2. Quản Lý Ví Điện Tử & Đối Soát (Wallet & Reconciliation)
- **Mô tả:** Nâng cấp Affiliate Service để mỗi Publisher có một "Ví Điện Tử" ảo. Hệ thống tự động cộng trừ tiền hoa hồng dựa trên trạng thái đơn hàng hoàn tất. Đến cuối tháng, tự động tạo lệnh Payout (chuyển khoản ngân hàng) hàng loạt qua API của ngân hàng đối tác.

---

## 💰 4. FinOps (Tối Ưu Chi Phí Đám Mây)

- **Thu Dọn Rác Container:** Tự động xóa các Docker Image cũ không còn dùng trên VPS để tránh đầy ổ cứng.
- **Right-Sizing:** Dùng Grafana theo dõi lượng tiêu thụ RAM thực tế của từng Microservice trong 1 tháng. Rút bớt cấu hình (`requests/limits` trong K8s) của các service nhàn rỗi (như Notification Service) để nhường RAM cho các service nặng (như Product Service), tối đa hóa hiệu suất của VPS hiện tại mà không cần bỏ thêm tiền mua gói xịn hơn.
