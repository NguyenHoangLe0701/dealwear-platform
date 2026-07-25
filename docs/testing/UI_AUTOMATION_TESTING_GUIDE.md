# Hướng Dẫn Kiểm Thử Giao Diện Tự Động (UI Automation Testing)
**Dự án:** DealWear Platform
**Cập nhật:** 2026

Tài liệu này quy định các tiêu chuẩn, công cụ và kịch bản áp dụng cho việc kiểm thử tự động giao diện người dùng (UI) và tự động hóa luồng nghiệp vụ.

---

## 1. Công Cụ Chính: Playwright (Kiểm Thử E2E UI)
Thay vì test thủ công bằng tay (Manual Testing), dự án sử dụng **Playwright** để giả lập thao tác người dùng trên trình duyệt (Click, Gõ phím, Cuộn trang) một cách tự động và cực kỳ nhanh chóng.

### 1.1. Tại sao chọn Playwright?
- Hỗ trợ đa trình duyệt (Chromium, Firefox, WebKit).
- Chạy siêu tốc độ so với Selenium.
- Cơ chế `auto-wait`: Tự động đợi element xuất hiện trước khi click, giảm thiểu tình trạng Flaky Test (lỗi ảo do mạng chậm).
- Hỗ trợ quay Video và chụp ảnh màn hình (Screenshot) tự động khi test fail.

### 1.2. Các Kịch Bản Cần Áp Dụng Playwright
1. **Luồng Đăng ký/Đăng nhập (Auth Flow):**
   - Điền form, báo lỗi khi nhập sai mật khẩu, báo lỗi khi email đã tồn tại.
   - Xác minh chuyển hướng (Redirect) đúng về Dashboard sau khi đăng nhập thành công.
2. **Luồng Khách hàng mua sắm (Shopping Flow):**
   - Tìm kiếm sản phẩm -> Thêm vào giỏ hàng -> Thanh toán -> Xác nhận đơn hàng.
3. **Luồng Chủ Shop (Merchant Flow):**
   - Upload ảnh sản phẩm, điền thông tin, submit lên Admin duyệt.

### 1.3. Cấu trúc thư mục Test Playwright (Đề xuất)
```text
tests/
  ├── auth/
  │   └── login.spec.ts
  ├── shop/
  │   └── create-product.spec.ts
  └── e2e/
      └── checkout-flow.spec.ts
```

---

## 2. Công Cụ Hỗ Trợ: n8n (Tự Động Hóa Workflow & Webhook Testing)
Trong khi Playwright test giao diện, **n8n** được sử dụng để kiểm thử các luồng tự động hóa ngầm (Background Automation) và luồng giao tiếp với bên thứ 3 (Shopee, Momo).

### 2.1. Ứng dụng n8n trong Testing
- **Test Webhook luồng Affiliate:** Nhận Webhook ảo từ Shopee, sau đó trigger n8n gọi API cộng tiền cho User trên DealWear.
- **Lập lịch Test định kỳ (Cronjob):** n8n có thể được cấu hình để mỗi 12h đêm tự động kích hoạt chạy bộ test Playwright/Postman, thu thập kết quả và bắn thông báo (Alert) về kênh Telegram/Slack của team Dev.
- **Tạo Data rác để test (Data Seeding):** Dùng n8n tạo hàng loạt kịch bản call API tạo 10.000 user/sản phẩm giả để chuẩn bị dữ liệu cho bài test chịu tải (Load Testing).

---

## 3. Chốt Kiến Trúc: Tích Hợp Google Lighthouse CI (Kiểm Thử Hiệu Năng UI & SEO)

Dự án chốt sử dụng **Google Lighthouse CI** làm trụ cột thứ 3 bên cạnh Playwright và n8n. Playwright đảm bảo giao diện "chạy đúng", còn Lighthouse đảm bảo giao diện "chạy mượt và chuẩn Google".

### 3.1. Mục Đích Tích Hợp
- **Đánh giá Performance:** Đo lường thời gian tải trang thực tế, đảm bảo các chỉ số Core Web Vitals (LCP, FID, CLS) đạt chuẩn.
- **Kiểm định SEO & Accessibility:** Tự động quét để đảm bảo thẻ meta, heading, alt text cho ảnh được tối ưu hóa đầy đủ trước khi deploy.

### 3.2. Kết Hợp Playwright & Lighthouse
Thay vì chạy rời rạc, dự án sử dụng thư viện `playwright-lighthouse` để ép Playwright thu thập điểm số Lighthouse ngay trong quá trình chạy test chức năng:

```javascript
// Ví dụ: Vừa test chức năng, vừa quét điểm Performance phải > 90
import { playAudit } from 'playwright-lighthouse';
import { test } from '@playwright/test';

test('Trang chủ phải đạt chuẩn Lighthouse', async ({ page }) => {
  await page.goto('https://dealwear.com');
  await playAudit({
    page: page,
    thresholds: { performance: 90, accessibility: 90, seo: 100 },
    port: 9222,
  });
});
```

---

## 4. Quy Trình Khuyến Nghị Tích Hợp (CI/CD Pipeline)

1. **Commit Code:** Dev push code Frontend lên Github/Gitlab.
2. **Build & Deploy Staging:** Hệ thống tự động build bản nháp.
3. **Trigger Playwright:** Chạy toàn bộ UI Test ẩn (Headless mode).
4. **Trigger Lighthouse:** Chấm điểm tốc độ và SEO.
5. **n8n Alert:** Nếu 1 trong các bước trên thất bại, n8n thu thập log lỗi, lấy hình ảnh/video màn hình lúc bị crash từ Playwright và bắn thẳng vào Telegram cho Dev fix ngay lập tức.
