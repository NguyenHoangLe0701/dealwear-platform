# Kế hoạch Phát triển & Kiến trúc Chuẩn DealWear Platform

Tài liệu này định nghĩa kiến trúc Microservices chuyên nghiệp, cấu trúc thư mục tiêu chuẩn và quy trình vận hành cho hệ thống DealWear - Nền tảng Affiliate Commerce.

---

## 🏗️ 1. Sơ đồ Kiến trúc Tổng thể (System Architecture)

```mermaid
graph TD
    User((Khách hàng)) -->|HTTPS| Gateway[Spring Cloud Gateway]
    Admin((Quản trị viên)) -->|HTTPS| Gateway

    subgraph "Nền tảng Microservices"
        Gateway --> AuthS[Auth Service]
        Gateway --> UserS[User Service]
        Gateway --> ProdS[Product Service]
        Gateway --> AffS[Affiliate Service]
        Gateway --> CommS[Commission Service]
        Gateway --> NotiS[Notification Service]
    end

    ProdS <-->|API| Shopee(Shopee Open Platform)
    
    subgraph "Hạ tầng Dữ liệu & Message"
        ProdS & AffS & CommS -->|Cache| Redis[(Redis)]
        ProdS & AffS & CommS -->|Persistence| MySQL[(MySQL)]
        ProdS -.->|Events| Kafka{Kafka}
        Kafka -.-> CommS
        Kafka -.-> NotiS
    end

    subgraph "Giám sát & Vận hành"
        Prom[Prometheus] -->|Scrape Metrics| Gateway & AuthS & ProdS
        Loki[Grafana Loki] -->|Collect Logs| Gateway & AuthS & ProdS
        Grafana[Grafana Dashboard] -->|Visualize| Prom & Loki
    end
```

---

## 📂 2. Cấu trúc Thư mục Chuyên nghiệp (Standard Structure)

Cấu trúc hiện tại của bạn đã đi đúng hướng, nhưng cần bổ sung các thư mục hỗ trợ vận hành chuyên nghiệp:

```text
dealwear-platform/
├── common-lib/             # ✅ Code dùng chung tránh lặp lại (DTO, Utils, Events)
├── gateway/                # ✅ Cửa ngõ bảo mật & định tuyến
├── service/                # 📂 Chứa các dịch vụ nghiệp vụ độc lập
│   ├── auth-service/       # Quản lý định danh (JWT, OAuth2)
│   ├── user-service/       # Quản lý thông tin & phân quyền người dùng
│   ├── product-service/    # MỚI: Tích hợp Shopee API, quản lý sản phẩm
│   ├── affiliate-service/  # Quản lý mã Affiliate, tracking link
│   ├── commission-service/ # MỚI: Tính toán hoa hồng & ví tiền (Logic nội bộ)
│   ├── payment-service/    # MỚI: Xử lý giao dịch rút tiền/ngân hàng
│   ├── notification-service/ # MỚI: Gửi Email/Push/SMS
│   └── audit-service/      # MỚI: Ghi log tài chính vĩnh viễn (Chống gian lận)
├── infrastructure/         # 📂 Hạ tầng vận hành (DevOps)
│   ├── Docker/             # Config cho MySQL, Redis, Kafka, RabbitMQ
│   ├── k8s/                # Triển khai lên cụm Kubernetes (Prod)
│   ├── monitoring/         # MỚI: Config Prometheus, Grafana, Loki
│   └── configs/            # Quản lý cấu hình tập trung cho từng môi trường
├── tests/                  # 📂 Kiểm thử hệ thống
│   ├── integration/        # Test luồng giữa các service
│   └── performance/        # Kịch bản test tải (Load test)
├── scripts/                # 📂 Script hỗ trợ (Dựng DB, Backup, Deploy nhanh)
├── docs/                   # 📂 Tài liệu kỹ thuật
│   ├── architecture/       # Sơ đồ thiết kế
│   └── api-specs/          # OpenAPI/Swagger specs của từng service
└── frontend/               # ✅ Giao diện người dùng (React/Vite)
```

---

## ⚙️ 3. Các thành phần quan trọng để không phải "Xây lại"

### 🔹 3.1. Database & Persistence

- **MySQL**: Dùng cho dữ liệu quan hệ cần tính nhất quán cao (Tiền, Đơn hàng).
- **Flyway/Liquibase**: PHẢI dùng để quản lý phiên bản database. Tránh tình trạng người này tạo bảng này, người kia tạo bảng kia thủ công.

### 🔹 3.2. Caching & Performance với Redis

- **Product Cache**: Lưu metadata sản phẩm Shopee (1h - 6h) để không bị khóa API Shopee do gọi quá nhiều.
- **Circuit Breaker**: Sử dụng Resilience4j để khi Shopee API lỗi, hệ thống của bạn vẫn lấy được dữ liệu cũ từ Cache phục vụ khách hàng.

### 🔹 3.3. Bảo mật (Security)

- **Role-Based Access Control (RBAC)**: Phân quyền chặt chẽ ngay từ Gateway.
  - `ROLE_USER`: Chỉ thấy sản phẩm, thực hiện mua.
  - `ROLE_ADMIN`: Xem dashboard hoa hồng, duyệt thanh toán.
- **Secrets Management**: Không lưu mật khẩu DB hay API Key trong code. Sử dụng Vault hoặc Environment Variables.

---

## 💸 4. Quy trình Hoa hồng (Chống thất thoát)

1. **Shopee Webhook**: Khi có đơn hàng, Shopee gọi về hệ thống.
2. **Audit Log**: Ghi lại sự kiện đơn hàng mới vào `audit-service`.
3. **Kafka Event**: Bắn tin nhắn vào Kafka topic `order-events`.
4. **Commission Worker**: `commission-service` nhặt tin nhắn và tính toán hoa hồng dự kiến.
5. **Settlement**: Sau 7-15 ngày, nếu đơn thành công (không đổi trả), tự động xác nhận hoa hồng thực.

---

## 🛡️ 5. Quản trị Rủi ro & Vận hành

Mô hình Affiliate giúp tối giản rủi ro vận hành, nhưng cần lưu ý các vấn đề sau:

### 🔹 5.1. Vấn đề "Bom hàng" (Hủy đơn/Trả hàng)

- **Trách nhiệm**: Thuộc về Shopee và Người bán. Bạn là trung gian, không chịu phí ship hay phí hàng hoàn.
- **Tác động**: Bạn chỉ bị "mất" khoản hoa hồng dự kiến của đơn đó (trạng thái chuyển từ `PENDING` sang `REJECTED`).

### 🔹 5.2. Chính sách Thuế (Tax)

- **Thuế TNCN**: Theo quy định tại Việt Nam, khi thu nhập từ hoa hồng vượt mức nhất định (thường là > 2 triệu VNĐ/lần chi trả), Shopee hoặc nền tảng sẽ khấu trừ **10% thuế TNCN** tại nguồn trước khi chuyển tiền cho bạn.
- **Kế hoạch**: Hệ thống của bạn trong tương lai cần có phần xuất báo cáo thu nhập để người dùng (Admin) đối soát thuế dễ dàng.

### 🔹 5.3. Rủi ro Nền tảng

- **Thay đổi chính sách**: Shopee có thể thay đổi tỷ lệ hoa hồng hoặc quy định về link affiliate.
- **Cookie**: Hoa hồng chỉ được tính nếu khách mua hàng trong thời hạn cookie (thường là 7 ngày với Shopee) và tuân theo nguyên tắc "Last Click".

---

## 📝 6. Đánh giá & Khuyến nghị

**Cấu trúc hiện tại của bạn:**

- Đã có khung Monorepo Microservices tốt.
- Cần bổ sung các Service về logic tài chính (`commission`, `audit`) để tách biệt hoàn toàn với `product`.

**Khuyến nghị làm ngay:**

1. Thêm **Docker cấu hình Redis** vào `docker-compose.yml` (Đã thực hiện).
2. Tạo thư mục `docs/api-specs/` để viết tài liệu API.
3. Cấu hình **Monitoring** để theo dõi sức khỏe hệ thống (Đã thực hiện).
