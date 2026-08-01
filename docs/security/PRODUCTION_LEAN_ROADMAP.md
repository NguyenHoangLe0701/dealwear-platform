# 🎯 Kế Hoạch Đánh Giá & Triển Khai Chuẩn Production (Lean & Secure Architecture)

Tài liệu này tổng hợp kết quả quét toàn bộ mã nguồn DealWear Platform, phân loại rõ ràng **những gì đã có**, **những gì thực sự cần làm thêm**, và **những gì KHÔNG NÊN làm (tránh build dư thừa/over-engineering)** để tối ưu tài nguyên VPS và đạt độ an toàn cao nhất khi Go-Live.

---

## 🟢 1. HIỆN TRẠNG MÃ NGUỒN: Các Cơ Chế Đã Có (100% Verified)

Hệ thống đã được xây dựng nền tảng vững chắc với kiến trúc Microservices & Security-First:

### A. Xác Thực & Phân Quyền (Auth & RBAC)
- ✅ **JWT Token Rotation & Blacklist:** Xử lý bằng `JwtService.java` + Redis (`dealwear:auth-service:blacklist:`), chống tấn công Replay Attack.
- ✅ **Quản lý Session Tập Trung:** Lưu Session qua Redis (`dealwear:auth:session:`), cho phép đăng xuất từ xa và chống lỗ hổng IDOR.
- ✅ **Bảo Vệ Đăng Nhập:** Chống Brute-force (5 lần sai khóa 15 phút) + Bộ lọc CAPTCHA (`CaptchaValidationFilter.java`).
- ✅ **Bảo mật 2FA:** Hỗ trợ cả TOTP Authenticator App và Email OTP.

### B. API Gateway & Bảo Vệ Vùng Biên (Edge Security)
- ✅ **Anti-DDoS & Rate Limiting:** Phân tầng giới hạn request theo IP/Route qua Redis + Nginx.
- ✅ **Nhận diện IP Đa Tầng (Multi-Proxy IP Resolution):** Đã vá hàm `getClientIp` bóc tách chính xác IP thực qua `CF-Connecting-IP` (Cloudflare) -> `X-Real-IP` (Nginx) -> `X-Forwarded-For` (Gateway).
- ✅ **Mạch Ngắt Resilience4j:** Ngăn chặn lỗi dây chuyền khi 1 microservice gặp sự cố.
- ✅ **Giao Tiếp Nội Bộ Mật (Zero-Trust):** Tiêm `INTERNAL_TOKEN` giữa Gateway và Backend services.
- ✅ **Security Headers:** Đã bật HSTS, CSP, X-Frame-Options, X-XSS-Protection qua `SecurityHeadersFilter.java`.

### C. Giám Sát & Cảnh Báo (Monitoring & Alerting)
- ✅ **Prometheus & Grafana:** Thu thập số liệu sức khỏe hệ thống (CPU, RAM, HTTP 5xx, JVM Metrics).
- ✅ **Prometheus Alertmanager:** Đã tích hợp gửi cảnh báo tự động về Telegram khi Server sập (`InstanceDown`), RAM > 85%, CPU > 80%.

---

## 🟡 2. HẠNG MỤC CẦN THÊM (Bắt Buộc Phải Có Cho Production)

Đây là những việc **tối quan trọng** cần thực hiện trước khi công khai trang web lên môi trường thật:

### 1. Bật Bảo Vệ CSRF Cho Cookie-based Authentication
- **Hiện trạng:** Gateway đang tắt CSRF (`csrf.disable()`).
- **Giải pháp:** Bật `CookieServerCsrfTokenRepository` tại Gateway cho các request ghi (`POST`, `PUT`, `DELETE`), yêu cầu Frontend gửi kèm Header `X-XSRF-TOKEN`.

### 2. HTTPS / SSL End-to-End
- **Hiện trạng:** Cấu hình local chạy HTTP `:8080`.
- **Giải pháp:** Cấp chứng chỉ SSL (Let's Encrypt / Certbot), nạp vào Nginx Production (`nginx.prod.conf`), bật tự động chuyển hướng `301 HTTP -> HTTPS`.

### 3. Đổi Bắt Buộc `COOKIE_SECURE=true` & `JWT_SECRET` Thật
- **Hiện trạng:** Đang dùng giá trị mặc định cho môi trường Dev.
- **Giải pháp:** Khi deploy VPS, nạp biến `COOKIE_SECURE=true` và sinh chuỗi `JWT_SECRET` 256-bit thật bằng `openssl rand -base64 32`.

### 4. Quét Lỗ Hổng Thư Viện Tự Động (CI/CD Dependency Scan)
- **Giải pháp:** Thêm `OWASP Dependency-Check` hoặc `Trivy` vào GitHub Actions Workflow để chặn các thư viện Maven/NPM bị dính CVE trước khi build image.

---

## ⛔ 3. CẢNH BÁO TÍNH NĂNG "BUILD DƯ" (KHÔNG NÊN LÀM)

Để tránh lãng phí thời gian và làm kiệt quệ tài nguyên VPS (thường từ 2GB - 4GB RAM), **TUYỆT ĐỐI NÊN TRÁNH** các hạng mục sau:

1. ❌ **Không cài HashiCorp Vault / Secrets Server rườm rà:** Với hệ thống tầm trung, việc lưu secrets qua biến môi trường OS / GitHub Secrets / Docker `.env` bảo mật là quá đủ. Cài Vault sẽ tốn thêm 500MB RAM vô ích.
2. ❌ **Không deploy Kubernetes (K8s) trên 1 VPS:** Đã có `docker-compose.prod.yml` tối ưu gọn nhẹ, chạy K8s trên 1 node sẽ chiếm 60% RAM cho các tiến trình điều khiển của K8s.
3. ❌ **Không bật Zipkin Tracing 100% trên Production:** Việc ghi log tracing liên tục sẽ làm nghẽn băng thông và làm chậm API.
4. ❌ **Không viết lại hệ thống Auth/OAuth2 tùy chỉnh:** Các cơ chế Spring Security JWT hiện tại đã rất vững chắc.

---

## 📋 4. Lộ Trình Thực Hiện (Lean Action Plan)

1. **Bước 1:** Bật CSRF & Set `COOKIE_SECURE=true`
2. **Bước 2:** Cấu hình Nginx HTTPS + Certbot
3. **Bước 3:** Thêm Trivy Scan vào GitHub Actions
4. **Bước 4:** Deploy Docker Compose Prod + Nạp Env Secrets
