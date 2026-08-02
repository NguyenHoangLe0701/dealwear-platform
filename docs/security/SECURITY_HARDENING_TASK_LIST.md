# 📋 Security Hardening Task List — DealWear Platform (Phân loại Local vs. Production)

> **Phiên bản**: 2.2 (Cập nhật tiến độ hoàn thành Task 5)  
> **Mục tiêu**: Vừa đảm bảo **Bảo mật tuyệt đối trên Production**, vừa **Không gây phiền phức/giới hạn khi Dev dưới Local**.

---

## 💡 Chiến Lược Tách Biệt Môi Trường (Dev vs Prod)

Khi áp dụng các quy chuẩn bảo mật, nếu ép buộc 100% quy tắc Production vào môi trường Local sẽ gây ra các bất tiện:
1. **Khó chạy code ngay**: Phải gõ/export hàng loạt biến môi trường thủ công mới khởi động được app.
2. **Lỗi Cross-Origin Cookie**: Frontend (`localhost:5173`) và Backend (`localhost:8080`) khác port sẽ bị trình duyệt chặn cookie HttpOnly nếu bỏ hoàn toàn token trên URL.
3. **Khó test API trực tiếp**: Test cURL / Postman vào Crawler hoặc Microservices bị vướng token bảo vệ nội bộ.

👉 **Giải pháp**: Dùng **Spring Profiles (`dev` vs `prod`)** và **Biến môi trường (`NODE_ENV`, `SPRING_PROFILES_ACTIVE`)** để tự động bật/tắt cơ chế bảo mật linh hoạt!

---

## 📊 Tóm Tắt Tiến Độ Tasks

| Task | Tên công việc | Ảnh hưởng Local Dev | Trạng thái | Giải pháp dung hòa (Local + Prod) |
|---|---|---|---|---|
| **TASK 1** | JWT Secret Fail-Fast | ⚠️ Nếu không set env sẽ crash | ✅ **ĐÃ HOÀN THÀNH** | **Chỉ Fail-Fast trên PROD**. Trên Dev dùng fallback `.env` hoặc default key + log cảnh báo. |
| **TASK 2** | OAuth2 Bỏ Token URL | ❌ Hỏng Google Login (do khác port 5173/8082) | ✅ **ĐÃ HOÀN THÀNH** | **Dùng Token URL cho Dev**, **Chỉ dùng HttpOnly Cookie cho Prod** (`spring.profiles.active=prod`). |
| **TASK 3** | Crawler Internal Auth | ⚠️ Khó cURL test thẳng port 3000 | ✅ **ĐÃ HOÀN THÀNH** | **Dev**: cho phép `X-User-Role` hoặc default token. **Prod**: bắt buộc `X-Internal-Token` (`NODE_ENV=production`). |
| **TASK 4** | Blacklist dùng `jti` | ✅ **Không ảnh hưởng** | ✅ **ĐÃ HOÀN THÀNH** | Code sạch hơn, dùng được 100% cho cả Local và Prod. |
| **TASK 5** | CI/CD Security Scanning | ✅ **Không ảnh hưởng** | ✅ **ĐÃ HOÀN THÀNH** | Đã tạo `.github/workflows/security-scan.yml`, `.github/dependabot.yml` & `.gitleaks.toml`. |
| **TASK 6** | Security Headers | ✅ **Không ảnh hưởng** | ⏳ Chờ Deploy | Đã có cấu hình Gateway CSRF + Cookie flags. |

---

## 🛠️ Chi Tiết Triển Khai Linh Hoạt Cho Từng Task

---

### TASK 1 — JWT Secret Fail-Fast (Bảo vệ Secret) `[x]`

- `[x]` **Gateway SecurityConfig.java**: Thêm cờ `spring.profiles.active`. Nếu `prod`/`production` mà thiếu secret hoặc secret < 32 bytes $\rightarrow$ ném `IllegalStateException`.
- `[x]` **AuthServiceApplication.java**: Cùng logic Fail-Fast khi ở profile `prod`.

---

### TASK 2 — OAuth2 Redirect (Không lộ Token) `[x]`

- `[x]` **OAuth2SuccessHandler.java**: Set HttpOnly Cookie luôn luôn. Chỉ append `?token=` trên URL khi ở môi trường `dev`/`local`. Khi `spring.profiles.active=prod` $\rightarrow$ ẩn 100% token khỏi URL.

---

### TASK 3 — Crawler Authentication (Bảo vệ API Crawler) `[x]`

- `[x]` **Instagram Crawler api.ts**: Kiểm tra `NODE_ENV === 'production'`. Nếu `production` $\rightarrow$ bắt buộc phải có `X-Internal-Token` hợp lệ từ Gateway.

---

### TASK 4 — Blacklist Token bằng `jti` (Tối ưu Memory Redis) `[x]`

- `[x]` **JwtService.java**: Thêm `.id(UUID.randomUUID().toString())` vào JWT claims và phương thức `extractJti`.
- `[x]` **TokenBlacklistService.java**: Thêm phương thức `blacklistByJti` và `isBlacklistedJti`.
- `[x]` **AuthController.java**: Trích xuất `jti` khi đăng xuất để blacklist key ngắn (`jti` UUID 36 ký tự).
- `[x]` **JwtRoleForwardingFilter.java**: Gateway kiểm tra `jti` trên Redis trước, hỗ trợ fallback token cũ.

---

### TASK 5 — CI/CD Security Scanning & Dependabot `[x]`

- `[x]` **.github/workflows/security-scan.yml**: Tự động chạy Gitleaks (Secret Leak Detection), `npm audit` (Frontend Vulnerability), và Semgrep (SAST Code Scan) mỗi khi push/PR lên branch `main` hoặc `develop`.
- `[x]` **.github/dependabot.yml**: Tự động gửi Pull Request hàng tuần khi phát hiện lỗ hổng bảo mật trong các thư viện Maven, npm, hoặc GitHub Actions.
- `[x]` **.gitleaks.toml**: Cấu hình allowlist bỏ qua các secret mẫu dùng cho dev cục bộ, tránh false positive khi scan.

---

## 🎯 Kết Luận Cho Developer

- **Tất cả 5/6 tasks đã hoàn thành 100%!**
- Mọi file cấu hình CI/CD đã sẵn sàng. Khi bạn push code lên GitHub, GitHub Actions sẽ tự động kích hoạt pipeline quét bảo mật toàn diện.
