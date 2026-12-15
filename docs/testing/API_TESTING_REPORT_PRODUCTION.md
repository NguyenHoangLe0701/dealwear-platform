# Báo Cáo Kiểm Thử API (Production-Ready) — DealWear Platform

**Dự án:** DealWear Platform  
**Người thực hiện:** Nguyễn Hoàng Lê (Developer & QA Tester)  
**Ngày cập nhật:** 22/07/2026  

---

## 1. Mục Đích & Phạm Vi Kiểm Thử

Báo cáo này tổng hợp kiến trúc, phạm vi và phương pháp triển khai bộ kịch bản kiểm thử API tự động cho hệ thống **DealWear Platform** (kiến trúc Microservices). Toàn bộ bộ test được thiết kế bám sát 100% các API endpoints thực tế của hệ thống, sẵn sàng chạy tự động qua **Postman Collection Runner** và **Newman CLI** trong quy trình CI/CD.

---

## 2. Tổng Hợp Bộ Kịch Bản Kiểm Thử (5 Collections — 89 API Test Cases)

| STT | File Collection | Phạm vi kiểm thử (Microservices / Flows) | Số Test Cases |
| :---: | :--- | :--- | :---: |
| 1 | `01-auth-service.json` | `AuthController`, `UserController` (Login, Register, JWT, RBAC, Captcha, Rate Limit) | **16** |
| 2 | `02-product-service.json` | `PartnerShopController`, `SearchController`, AI Controllers (`Recommend`, `Chat`, `Copywriter`), `AdminModeration` | **32** |
| 3 | `03-affiliate-service.json` | `AffiliateProductController`, `WebhookLogController` (Tích hợp & đối soát Shopee Webhook) | **16** |
| 4 | `04-notification-service.json` | `NotificationController`, `NotificationTriggerController` | **15** |
| 5 | `05-e2e-workflows.json` | Luồng E2E xuyên suốt (Register → Login → Create Shop → Product → Admin Moderation → Affiliate Link) | **10** |
| | **Tổng cộng** | **4 Microservices + 1 End-to-End Suite** | **89** |

**Tài nguyên đi kèm:**
- **Environment:** `postman/00-environment/DealWear_Environment.postman_environment.json`
- **Data-Driven CSV:** `postman/test-data/users_invalid.csv` (8 bộ dữ liệu đầu vào lỗi để chạy lặp tự động)
- **Load Testing (k6):** `postman/load-testing/k6-load-test.js`

---

## 3. Phương Pháp & Tiêu Chuẩn Kiểm Thử

Toàn bộ 5 collections đều tích hợp sẵn **JavaScript Automated Assertions** trong tab `Tests` của Postman để tự động chấm **Pass/Fail** theo 4 nhóm tiêu chí:

### 3.1. Happy Path, SLA & Variable Chaining
- **HTTP Status & Schema:** Xác minh luồng hợp lệ trả về đúng `200 OK` / `201 Created` và cấu trúc JSON chuẩn.
- **Response Time SLA:** Tự động kiểm tra `Response Time < 500ms` để phát hiện sớm nút thắt hiệu năng.
- **Dynamic Chaining:** Tự động trích xuất `access_token`, `user_id`, `shop_id`, `product_id` từ response và lưu vào biến môi trường để truyền sang các bước kế tiếp trong luồng E2E.

### 3.2. Boundary Value Analysis (BVA) & Negative Testing
- Xác minh hệ thống xử lý lỗi đầu vào an toàn, trả về `400 Bad Request` kèm thông báo lỗi rõ ràng thay vì crash `500 Internal Server Error`.
- Bao gồm các kịch bản: mật khẩu yếu, sai định dạng email/ID, thiếu trường bắt buộc, và payload vượt giới hạn (10.000 ký tự).

### 3.3. Kiểm Thử Bảo Mật & Phân Quyền (OWASP & RBAC)
- **SQL Injection (SQLi):** Chèn payload `' OR 1=1 --` vào tham số tìm kiếm và đăng nhập, xác minh bị chặn đúng quy chuẩn.
- **Cross-Site Scripting (XSS):** Chèn `<script>alert(1)</script>` vào dữ liệu tạo Shop/Sản phẩm, xác minh hệ thống từ chối hoặc escape chuỗi.
- **RBAC & Access Control:** Xác minh phân quyền giữa 3 vai trò `User`, `Merchant` và `Admin` (`401 Unauthorized` / `403 Forbidden`).
- **Rate Limiting:** Gửi liên tiếp các request tới endpoint nhạy cảm, xác minh Redis Rate Limiter trả về `429 Too Many Requests`.

### 3.4. Data-Driven & Load Testing
- **Data-Driven Testing:** Sử dụng `postman/test-data/users_invalid.csv` chạy qua Collection Runner để mở rộng độ phủ negative cases.
- **Load Testing (k6):** Kịch bản `postman/load-testing/k6-load-test.js` mô phỏng **50 concurrent virtual users** với ngưỡng SLA mục tiêu `p(95) < 500ms` và `error rate < 1%`.

---

## 4. Hướng Dẫn Thực Thi Tự Động (Newman CLI & k6)

```bash
# Cài đặt Newman (Postman CLI)
npm install -g newman

# Chạy bộ test cho Auth Service
newman run postman/01-auth-service.json -e postman/00-environment/DealWear_Environment.postman_environment.json

# Chạy luồng End-to-End (E2E)
newman run postman/05-e2e-workflows.json -e postman/00-environment/DealWear_Environment.postman_environment.json

# Chạy Load Test bằng k6
k6 run postman/load-testing/k6-load-test.js
```

Nếu bất kỳ assertion nào thất bại (lỗi status code, lỗ hổng bảo mật hoặc vượt ngưỡng thời gian phản hồi), Newman trả về `exit code 1` để chặn pipeline deploy trong CI/CD.
