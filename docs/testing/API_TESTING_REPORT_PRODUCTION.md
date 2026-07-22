# Báo Cáo Triển Khai Kịch Bản Kiểm Thử API (Production-Ready)

**Dự án:** DealWear Platform  
**Ngày cập nhật:** 22/07/2026  
**Người thực hiện:** Antigravity (AI Assistant)

---

## 1. Mục Đích & Bối Cảnh
Hệ thống DealWear Platform đã trải qua nhiều đợt refactor khiến kiến trúc microservices thay đổi đáng kể (ví dụ: gộp Search, AI vào Product; sáp nhập User vào Auth). Do đó, các kịch bản kiểm thử Postman và tài liệu cũ (`TESTING_ROADMAP_PRODUCTION.md`, `POSTMAN_TEST_CASES.md`) không còn phản ánh đúng thực tế, sinh ra nhiều file rác và gây khó khăn cho quá trình CI/CD.

Báo cáo này tổng kết quá trình dọn dẹp và tái cấu trúc lại toàn bộ bộ API Test đạt chuẩn **Production Ready**.

---

## 2. Quá Trình Dọn Dẹp (Cleanup Process)

Qua quá trình quét (scan) toàn bộ thư mục `postman`, các file/folder sau đã được xác định là **rác (obsolete/junk)** và đã được xoá bỏ hoàn toàn:

*   **Các thư mục Service cũ chia sai cấu trúc:** `01` đến `07` (Auth, User, Product, Affiliate, Search, Notification, AI) cùng thư mục `BVA`.
*   **Tài liệu cũ không khớp Source Code:** `TESTING_ROADMAP_PRODUCTION.md`, `POSTMAN_TEST_CASES.md`.
*   **Các Collection cũ rời rạc:**
    *   `postmain.json`: File nháp test lỗi Captcha.
    *   `DealWear_Redis_Tests.postman_collection.json`: Kịch bản test Redis (đã được tích hợp vào các test Rate Limit chuẩn).
    *   `DealWear_Security_Attacks.postman_collection.json`: File gom chung các đòn tấn công (hiện đã được nhúng trực tiếp vào các collection của từng service).

---

## 3. Kiến Trúc Kiểm Thử Mới (New Testing Architecture)

Thay vì test chay (không có test script kiểm chứng), bộ Postman Collection mới đã được gen tự động bám sát **100% source code** hiện hành tại thư mục `service`. Hệ thống hiện xoay quanh 4 file cốt lõi:

1.  **`01-auth-service.json`**: Bao phủ `UserController`, `AuthController`.
2.  **`02-product-service.json`**: Bao phủ `PartnerShopController`, `SearchController`, các controller AI (`Recommend`, `Chat`, `Copywriter`) và `AdminModeration`.
3.  **`03-affiliate-service.json`**: Bao phủ `AffiliateProductController`, `WebhookLogController` (Tích hợp Shopee Webhook).
4.  **`04-notification-service.json`**: Bao phủ `NotificationController`, `NotificationTriggerController`.

---

## 4. Phương Pháp Triển Khai (Methodology & Production Standards)

Toàn bộ 4 file JSON mới đã được lập trình sẵn kịch bản kiểm tra tự động (Automated Assertions) trong tab `Tests` của Postman. Khi chạy Collection Runner hoặc Newman, hệ thống sẽ tự động chấm điểm **Pass/Fail** dựa trên các tiêu chí sau:

### 4.1. Happy Path & Performance
*   **HTTP Status Check:** Đảm bảo luồng chuẩn trả về `200 OK` hoặc `201 Created`.
*   **Performance / Load Time:** Tự động đo lường `Response Time < 500ms`. Trượt mốc này, test case sẽ đánh dấu Failed (cảnh báo nút thắt cổ chai hiệu năng).
*   **Chaining Variables (Tự động hoá):** Khi gọi `/auth/login` thành công, script sẽ bóc tách `token` từ cục JSON response và tự động lưu vào biến môi trường `{{token}}`. Các API phía sau (tạo sản phẩm, xem thông báo) sẽ tự động lấy token này để sử dụng, lập trình viên không cần copy-paste thủ công.

### 4.2. Boundary Value Analysis (BVA) & Negative Testing
*   Xác minh hệ thống không bị crash (Lỗi 500) khi nhận dữ liệu rác.
*   Ví dụ: Nhập mật khẩu yếu, nhập sai định dạng ID, hoặc đẩy 1 payload rất lớn (10.000 ký tự) vào Notification.
*   **Assertion:** Script sẽ tự động bắt buộc API phải trả về `400 Bad Request` cùng với Error Message rõ ràng.

### 4.3. Security & Vulnerability Scans
Các kịch bản phòng chống lỗ hổng nghiêm trọng (OWASP) đã được tích hợp ngay trong bộ test:
*   **SQL Injection (SQLi):** Thử chèn payload `' OR 1=1 --` vào thanh tìm kiếm và form đăng nhập. Yêu cầu trả về `400`.
*   **Cross-Site Scripting (XSS):** Thử chèn thẻ `<script>alert(1)</script>` khi tạo Shop mới. Yêu cầu hệ thống chặn hoặc Escape chuỗi.
*   **Rate Limiting & Anti-Spam:** Cố tình bắn spam API Login. Yêu cầu Redis Rate Limiter phải bắt được và trả về `429 Too Many Requests`.

### 4.4. Kỹ Thuật Nâng Cao (Advanced Testing)

Để tối ưu hóa luồng CI/CD và mô phỏng thực tế gần nhất, các kỹ thuật sau đã được bổ sung:

*   **End-to-End (E2E) Workflows (`05-e2e-workflows.json`)**: Mô phỏng hành trình xuyên suốt (User Đăng ký -> Đăng nhập -> Tạo Shop -> Tạo Sản phẩm -> Admin Duyệt -> Tạo Link Affiliate). Tự động luân chuyển Token và ID sinh ra từ bước trước sang bước sau.
*   **Data-Driven Testing (Thư mục `test-data`)**: Tạo sẵn file `users_invalid.csv` (chứa hàng loạt cặp email/mật khẩu sai) để chạy tự động bằng Postman Collection Runner, tăng phạm vi bao phủ (coverage) mà không cần viết nhiều code.
*   **Load Testing (Thư mục `load-testing`)**: Viết kịch bản K6 (`k6-load-test.js`) mô phỏng 50 User liên tục gọi API để kiểm tra khả năng chịu tải, đảm bảo 95% request phải phản hồi dưới 500ms.

---

## 5. Hướng Dẫn Sử Dụng Trên Môi Trường CI/CD

Bộ test hiện tại đã sẵn sàng để chạy trong Pipeline (GitHub Actions / GitLab CI) hoặc Command Line:

```bash
# Cài đặt Newman (Postman CLI)
npm install -g newman

# Chạy tự động (Ví dụ với Auth Service)
newman run postman/01-auth-service.json -e postman/00-environment/prod.json
```
Nếu bất kỳ Assertion nào (như lộ lọt SQLi hay Response Time quá chậm) bị Failed, Newman sẽ trả về `exit code 1` và tự động đánh rớt luồng Deploy, không cho phép code lỗi lên Production.
