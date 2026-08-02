# Remediation Tasks — DealWear Platform

Phiên bản: 1.0
Ngày: 2026-08-02
Tác giả: Automated Security & Architecture Scan

Mục tiêu: Chuyển các phát hiện bảo mật/hiệu suất từ báo cáo thành danh sách task cụ thể, có thể giao cho developer để xử lý và kiểm tra.

Hướng dẫn sử dụng: Mỗi task bao gồm - Mức độ ưu tiên, Vị trí file liên quan, Mô tả ngắn, Các bước cụ thể để sửa, Code mẫu, Kiểm thử và Tiêu chí chấp nhận (Acceptance Criteria), Ước lượng thời gian.

Thư mục này chứa các task đầu tiên; tôi sẽ tiếp tục quét và bổ sung thêm tasks tự động.

---

## Tóm tắt ưu tiên (Top 5 hành động cần làm ngay)
1. Enforce JWT secret presence & rotate (gateway + auth-service) — Nghiêm trọng
2. Stop returning access token in OAuth2 redirect URL; implement backend exchange + HttpOnly cookie — Nghiêm trọng
3. Harden crawler/service authentication — không tin header X-User-Role — Nghiêm trọng
4. CSRF & CORS consistency across Gateway và Services — Nghiêm trọng → audit toàn hệ thống
5. Migrate blacklist từ full-JWT -> jti claim (Redis) — Cảnh báo

---

## Task template (mẫu)
- ID: `TASK-<NNN>`
- Mức độ: (Nghiêm trọng / Cảnh báo / Khuyến nghị)
- Liên quan: module(s) / file(s) / đường dẫn
- Mô tả: tóm tắt vấn đề
- Bước sửa cụ thể (Dev steps): danh sách các bước để sửa
- Code mẫu (nếu có)
- Tests: unit/integration/manual checks
- Acceptance criteria: điều kiện để coi task hoàn thành
- Ước lượng: <hours/days>

---

## Task list

### TASK-001 — Enforce JWT secret presence & remove fallback
- Mức độ: Nghiêm trọng
- Liên quan: `gateway/src/main/java/com/dealwear/gateway/config/SecurityConfig.java`, `service/auth-service` (JwtService)
- Mô tả: Hiện tại code có fallback key phát triển khi `jwt.secret` không được cấu hình. Trong production điều này không chấp nhận được.
- Bước sửa cụ thể:
  1. Cập nhật `jwtSecretKey()` bean để validate env var `JWT_SECRET_BASE64` và ném IllegalStateException nếu không có.
  2. Xóa mọi code log hiển thị fallback key hoặc ghi cảnh báo mà KHÔNG xuất password/secret.
  3. Thêm script/CI check để fail build/deploy nếu secret không tồn tại trên environment (ví dụ: GitHub Actions check step gọi `mvn -DskipTests -Pcheck-secrets` hoặc custom script).
  4. Hướng dẫn deploy: gia nhập Secret Manager (AWS/GCP/Azure/HashiCorp) và cập nhật pipelines để inject secret.
- Code mẫu:
```java
@Bean
public SecretKey jwtSecretKey(@Value("${jwt.secret:}") String jwtSecret) {
    if (jwtSecret == null || jwtSecret.trim().isEmpty()) {
        throw new IllegalStateException("JWT secret not configured. Set JWT_SECRET_BASE64 env var before starting.");
    }
    byte[] decoded = Base64.getDecoder().decode(jwtSecret);
    if (decoded.length < 32) throw new IllegalStateException("JWT secret too short");
    return Keys.hmacShaKeyFor(decoded);
}
```
- Tests:
  - Unit test: when env missing -> context fail startup
  - Integration: deploy to staging missing secret -> fail
- Acceptance criteria: App fails fast without secret; no fallback secrets logged
- Ước lượng: 2-4 giờ


### TASK-002 — OAuth2: do not return JWT in redirect URL
- Mức độ: Nghiêm trọng
- Liên quan: `service/auth-service` OAuth2 success handler, `frontend/my-app/src/pages/auth/OAuth2RedirectHandler.jsx`
- Mô tả: Token được gắn vào query parameter trên redirect → rò rỉ token.
- Bước sửa cụ thể:
  1. Implement Authorization Code + PKCE or server-side exchange in OAuth2SuccessHandler.
  2. After retrieving tokens, set `dealwear_access_token` as HttpOnly, Secure cookie with SameSite=Lax/Strict as appropriate and short TTL.
  3. Redirect to frontend WITHOUT token in URL.
  4. Update frontend to rely on `/auth/me` endpoint (cookie sent automatically) rather than reading token from URL.
- Code mẫu (backend):
```java
ResponseCookie cookie = ResponseCookie.from("dealwear_access_token", accessToken)
    .httpOnly(true).secure(true).sameSite("Lax").path("/").maxAge(1800).build();
response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
response.sendRedirect(frontendRedirectUrlWithoutToken);
```
- Tests:
  - Manual: OAuth flow completes, URL has no token, `auth/me` returns user when called by browser.
  - Automated: E2E test simulating OAuth provider.
- Acceptance criteria: No access_token in redirect query; cookie present, `/auth/me` returns 200 for authenticated user.
- Ước lượng: 1-2 days


### TASK-003 — Harden crawler admin auth (no header-trust)
- Mức độ: Nghiêm trọng
- Liên quan: `service/instagram-crawler/src/interfaces/http/api.ts`
- Mô tả: adminAuthMiddleware chỉ kiểm tra header `X-User-Role` → có thể spoofed.
- Bước sửa cụ thể:
  1. Replace header-check with JWT validation logic verifying signature, expiry and role claim.
  2. Alternatively require internal network-only access (allow requests only from gateway or via mutual TLS) and enforce an API key.
  3. Update Gateway to add X-User-* headers only AFTER JWT verification and ensure internal network policy blocks direct access to crawler endpoints.
- Code mẫu (Express):
```ts
import jwt from 'jsonwebtoken';
const adminAuthMiddleware = (req,res,next) => {
  const auth = req.header('Authorization');
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' });
  try{ const payload = jwt.verify(auth.substring(7), process.env.JWT_SECRET); if (payload.role!=='ROLE_ADMIN') return res.status(403); next(); } catch(e){ return res.status(401); }
};
```
- Tests: unit tests for middleware; integration via Gateway to ensure direct calls without JWT are rejected.
- Acceptance criteria: /crawl endpoint rejects requests without valid JWT with ROLE_ADMIN.
- Ước lượng: 4-8 giờ


### TASK-004 — CSRF & CORS consistency audit
- Mức độ: Nghiêm trọng
- Liên quan: Gateway (SecurityConfig.java), services (Auth service SecurityConfig), frontend axios (api.js)
- Mô tả: Một phần service disable CSRF/CORS while cookies are sometimes used — inconsistency risk.
- Bước sửa cụ thể:
  1. Decide on a single auth mode: Cookies (stateful) OR Bearer token (stateless). Document decision.
  2. If cookies chosen: enable CSRF protections (HttpOnly cookie + double-submit), configure SameSite and Secure.
  3. If bearer tokens: ensure frontend doesn't use withCredentials and all services disable CSRF safely.
  4. Add integration tests covering cross-origin requests and cookie flows.
- Tests: simulate cross-origin login & protected POST endpoints.
- Acceptance criteria: No CSRF bypass possible under selected mode.
- Ước lượng: 1-2 days


### TASK-005 — Migrate blacklist to jti claim
- Mức độ: Cảnh báo
- Liên quan: `gateway` blacklist logic; `JwtService` token creation
- Mô tả: current blacklist uses entire JWT as redis key (memory heavy). Use jti claim instead.
- Bước sửa cụ thể:
  1. Modify JwtService to add `jti` (UUID) claim when generating tokens.
  2. On logout/blacklist, store `BLACKLIST:jti` in Redis with TTL matching token expiry.
  3. Gateway parses jwt, reads jti and checks Redis key.
  4. Migrate existing blacklist entries (if feasible) by mapping hash(jwt) -> jti — or expire old entries.
- Tests: logout & attempt to use old token -> 401.
- Acceptance criteria: blacklist memory usage reduced; blacklist check uses jti.
- Ước lượng: 1 day


---

## Ghi chú triển khai
- Tất cả thay đổi production cần PR, code review, và deploy sang staging trước khi rollout.
- Thực hiện canary deploy và monitor metrics (401 spikes, error rate) sau rollout.
- Thêm automated tests trong `postman` collections hoặc e2e CI job.

---

## Next actions by Copilot (tôi sẽ làm tiếp)
1. Tạo thư mục `docs/remediation_tasks/` và file `README.md` (đã thực hiện ở commit này).
2. Tiếp tục quét sâu hơn để liệt kê file/hàng dòng cụ thể (line numbers) và tạo task-per-file patch diffs.
3. Nếu bạn muốn tôi có thể tạo PR drafts cho top-3 tasks (y/n).

