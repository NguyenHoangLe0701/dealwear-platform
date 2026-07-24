# Hướng Dẫn & Checklist Kiểm Thử Bảo Mật Database Chuẩn Production

Tài liệu này cung cấp danh mục kiểm tra (Checklist) và hướng dẫn thử nghiệm nghiệm thu bảo mật cơ sở dữ liệu cho hệ thống **DealWear Platform** sau khi triển khai phân tách Schema và đóng cổng hạ tầng.

---

## 1. Checklist Phân Vùng Mạng (Network Security)

- [x] **Redis Port Exposure**: Đảm bảo trong `docker-compose.yml` và `docker-compose.prod.yml` cổng Redis chỉ bind `127.0.0.1:6379:6379` hoặc ngắt binding ra ngoài internet.
- [x] **PostgreSQL Exposure**: Kiểm tra port `5432` chỉ chấp nhận kết nối nội bộ giữa các container trong cùng Docker Bridge Network (`networks: default`).

### Lệnh kiểm tra thủ công (Terminal):
```bash
# Kiểm tra cổng 6379 và 5432 từ bên ngoài host (Kỳ vọng: Connection refused hoặc Timeout)
nc -zv <PUBLIC_IP_SERVER> 6379
nc -zv <PUBLIC_IP_SERVER> 5432
```

---

## 2. Checklist Schema Isolation (Phân Tách Dữ Liệu Microservices)

Mỗi Microservice phải chịu trách nhiệm hoàn toàn trên Schema độc lập của riêng mình:

| Microservice | Schema Được Phép Truy Cập | Bảng Chính |
| :--- | :--- | :--- |
| `auth-service` | `auth_schema` | `users`, `refresh_tokens`, `password_reset_tokens`, `user_sessions` |
| `product-service` | `product_schema` | `products`, `vouchers`, `partner_shops`, `deal_reports`, `user_favorites` |
| `affiliate-service` | `affiliate_schema` | `affiliate_products`, `affiliate_click_logs`, `affiliate_orders`, `commission_journal` |
| `notification-service` | `notification_schema` | `notifications`, `failed_emails`, `user_push_tokens` |
| `instagram-crawler` | `instagram` | `InstagramAccount`, `InstagramPost`, `InstagramMedia`, `CrawlTask` |

### Lệnh khởi tạo Schema trên PostgreSQL:
File script tại: [infrastructure/postgres/init-schemas.sql](file:///d:/Workspace/dealwear-platform/infrastructure/postgres/init-schemas.sql)

---

## 3. Checklist Phòng Chống SQL Injection (SAST & Parameter Binding)

- [x] **100% Native Queries** dùng tham số hóa (Parameterized Query) dạng `:userId`, `:id`.
- [x] **hibernate.show-sql=false** được thiết lập trên profile `docker` và `prod` để tránh rò rỉ dữ liệu ra log file.

---

## 4. Checklist Flyway Migration

- [x] **Product Service**: File migration [V8__create_vouchers_and_reports.sql](file:///d:/Workspace/dealwear-platform/service/product-service/src/main/resources/db/migration/V8__create_vouchers_and_reports.sql) đã được bổ sung để khởi tạo bảng `vouchers` & `deal_reports`.
- [x] **Notification Service**: File migration [V5__create_user_push_tokens.sql](file:///d:/Workspace/dealwear-platform/service/notification-service/src/main/resources/db/migration/V5__create_user_push_tokens.sql) đã được bổ sung để lưu `user_push_tokens`.
