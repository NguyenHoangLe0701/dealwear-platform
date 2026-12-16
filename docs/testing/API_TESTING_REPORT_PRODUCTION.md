# Báo Cáo Kiểm Thử API (Production-Ready) — DealWear Platform

**Dự án:** DealWear Platform (Solo Capstone Project)  
**Người thực hiện:** Nguyễn Hoàng Lê (Developer & QA Tester)  
**Ngày cập nhật:** 22/07/2026  

---

## 1. Mục Đích & Phạm Vi Kiểm Thử

Báo cáo này tổng hợp kiến trúc, phạm vi, kết quả thực thi thực tế và phương pháp triển khai bộ kịch bản kiểm thử API tự động cho hệ thống **DealWear Platform** (kiến trúc Microservices). Toàn bộ bộ test được thiết kế bám sát 100% các API endpoints thực tế của hệ thống (tài liệu hóa tập trung qua **Swagger / OpenAPI**), sẵn sàng chạy tự động qua **Postman Collection Runner** và **Newman CLI** trong quy trình CI/CD.

---

## 2. Tổng Hợp Bộ Kịch Bản Kiểm Thử (5 Collections — 89 API Test Cases)

| STT | File Collection | Phạm vi kiểm thử (Microservices / Flows) | Số Test Cases |
| :---: | :--- | :--- | :---: |
| 1 | `01-auth-service.json` | `AuthController`, `UserController` (Login, Register, JWT, RBAC, Captcha, Rate Limit, Brute-Force Lockout, Token Blacklist) | **16** |
| 2 | `02-product-service.json` | `PartnerShopController`, `SearchController`, AI Controllers (`Recommend`, `Chat`, `Copywriter`), `AdminModeration` | **32** |
| 3 | `03-affiliate-service.json` | `AffiliateProductController`, `WebhookLogController` (Tích hợp & đối soát Shopee Webhook) | **16** |
| 4 | `04-notification-service.json` | `NotificationController`, `NotificationTriggerController` | **15** |
| 5 | `05-e2e-workflows.json` | Luồng E2E xuyên suốt (Register → Login → Create Shop → Product → Admin Moderation → Affiliate Link → Notification) | **10** |
| | **Tổng cộng** | **4 Microservices + 1 End-to-End Suite** | **89** |

**Tài nguyên đi kèm:**
- **Environment:** `postman/00-environment/DealWear_Environment.postman_environment.json`
- **Data-Driven CSV:** `postman/test-data/users_invalid.csv` (8 bộ dữ liệu đầu vào lỗi để chạy lặp tự động)
- **Load Testing (k6):** `postman/load-testing/k6-load-test.js`

---

## 3. Kết Quả Thực Thi & Minh Chứng Trực Quan (Execution Evidence)

### 3.1. Kết quả chạy luồng E2E trên Postman Runner (`10/10 Passed`)
- **Collection:** `05 - E2E Workflows (Production Ready)`
- **Kết quả:** **10/10 Passed (100%)** | **0 Failed** | **0 Errors** | **Tổng thời gian:** `7.73s` | **Avg. Response Time:** `664ms`
- **Ghi nhận thực tế:** Bước `POST Admin Create Affiliate Product` đạt `1163ms` và `GET Check User Notifications` đạt `802ms` trên môi trường local Docker (cao hơn mục tiêu `500ms` — là điểm cần theo dõi/tối ưu khi lên staging), trong khi `GET Generate Secure Link` đạt `54ms`.

![Postman E2E & Security Test Results](../assets/postman-security-tests.jpg)

### 3.2. Tài liệu API tập trung (Swagger UI) & Quy trình DevSecOps CI/CD
Toàn bộ API của các microservices được gom tập trung qua API Gateway (Swagger UI) để phục vụ kiểm thử hợp đồng API (API Contract Testing), kết hợp quy trình **6-stage DevSecOps CI/CD** trên GitHub Actions (**Gitleaks → Maven/JUnit 5 → Frontend Lint → SonarCloud → Trivy → ArgoCD**).

![Centralized Swagger UI](../assets/swagger-ui.png)

![CI/CD Pipeline Flow](../assets/CICD.png)

### 3.3. Kết quả Quality Gate trên SonarQube Cloud
- **Trạng thái:** **Quality Gate Passed** (nhánh `main`)
- **Security:** **0 Vulnerabilities**, **Security Rating: A** trên cả *New Code* lẫn *Overall Code*.

![SonarCloud Security Rating A](../assets/SonarCloud.png)

---

## 4. Phương Pháp & Tiêu Chuẩn Kiểm Thử

Toàn bộ 5 collections đều tích hợp sẵn **JavaScript Automated Assertions** trong tab `Tests` của Postman để tự động chấm **Pass/Fail** theo 4 nhóm tiêu chí:

- **Happy Path, SLA & Variable Chaining:** Xác minh `200 OK` / `201 Created`, cấu trúc JSON, kiểm soát thời gian phản hồi và tự động trích xuất `access_token`, `user_id`, `shop_id`, `product_id` truyền giữa các bước E2E.
- **Boundary Value Analysis (BVA) & Negative Testing:** Kiểm thử mật khẩu yếu, sai định dạng email/ID, thiếu trường bắt buộc, payload vượt giới hạn (10.000 ký tự) đảm bảo trả về `400 Bad Request` thay vì crash `500`.
- **Kiểm Thử Bảo Mật & Phân Quyền (OWASP & RBAC):** Kiểm thử SQL Injection (`' OR 1=1 --`), XSS (`<script>alert(1)</script>`), RBAC 3 vai trò (`User / Merchant / Admin`), Brute-force Lockout, Tampered JWT, Token Blacklist sau Logout và Redis Rate Limiting (`429 Too Many Requests`).
- **Data-Driven & Load Testing:** Chạy lặp với `users_invalid.csv` qua Collection Runner; thiết lập kịch bản **k6** mô phỏng 50 concurrent users (mục tiêu SLA: `p(95) < 500ms`, `error rate < 1%`).

---

## 5. Hướng Dẫn Thực Thi Tự Động (Newman CLI & k6)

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
