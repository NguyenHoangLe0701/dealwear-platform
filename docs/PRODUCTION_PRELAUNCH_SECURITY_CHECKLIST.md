# Production Pre-launch Security Checklist

Phiên bản: 2026-08-02
Tạo bởi: GitHub Copilot (tự động)

Mục đích
--------
Tài liệu này tóm tắt các vấn đề bảo mật còn tồn, các bản vá khẩn cấp và checklist kiểm tra trước khi đưa dự án `dealwear-platform` lên production. Bao gồm: hành động ưu tiên, ví dụ code sửa nhanh, kiểm thử cần thực hiện và các kiểm tra vận hành (ops).

LƯU Ý: đây là checklist tổng quan, không phải pentest đầy đủ. Thực hiện các bước sau trên môi trường staging trước khi lên production.

1) Tổng quan rủi ro ưu tiên
---------------------------
- CSRF / CORS inconsistency (Cookie vs Bearer token) — High
- JWT secret fallback / weak secret — High
- Header-trusting (X-User-Role, X-Internal-Token defaults) — High
- Cookie flags (Secure / SameSite / HttpOnly) không ép ở prod — Medium
- Actuator / metrics / admin endpoints exposure — Medium
- Dotenv / .env usage, plaintext defaults in code — Medium
- Dependency & image vulnerabilities (crawler: Playwright/puppeteer) — Medium
- Static file serving (/uploads) → file upload hardening — Medium

2) Quyết định chính sách (bắt buộc trước production)
-----------------------------------------------------
- Quyết định authentication mode (1 trong 2):
  - Option A (RECOMMENDED cho SPA + API): Bearer tokens (JWT) — stateless
    - Frontend sử dụng Authorization: Bearer <token>, KHÔNG dùng withCredentials.
    - CSRF có thể disabled trên services (không dùng cookie)
  - Option B: Cookies (stateful) — stateful session / HttpOnly cookie
    - Bật CSRF protection (double-submit cookie hoặc token repository)
    - Set SameSite=Strict/Lax phù hợp và Secure=true

Ghi chú: nếu hiện có OAuth flows sử dụng cookie redirection, Option B có thể cần — lựa chọn phải được document và đồng bộ toàn bộ stack.

3) Hotfixes code (áp dụng ngay ở repo)
--------------------------------------
- A. JWT secret: fail-fast, không dùng fallback development key

Ví dụ sửa (gateway/src/.../SecurityConfig.java):

```java
@Bean
public SecretKey jwtSecretKey(@Value("${jwt.secret:}") String jwtSecret) {
    if (jwtSecret == null || jwtSecret.trim().isEmpty()) {
        throw new IllegalStateException("CRITICAL: JWT_SECRET environment variable is missing. Abort startup.");
    }
    byte[] decoded;
    try {
        decoded = Base64.getDecoder().decode(jwtSecret);
    } catch (IllegalArgumentException e) {
        throw new IllegalStateException("CRITICAL: JWT_SECRET is not valid Base64", e);
    }
    if (decoded.length < 32) {
        throw new IllegalStateException("CRITICAL: JWT_SECRET must be at least 256 bits (32 bytes)");
    }
    return Keys.hmacShaKeyFor(decoded);
}
```

- B. INTERNAL_TOKEN / admin token: remove default fallback; require env in production

Ví dụ sửa (service/instagram-crawler/src/interfaces/http/api.ts) - loại bỏ giá trị mặc định:

```ts
const expectedToken = process.env.INTERNAL_TOKEN;
if (isProd) {
  if (!internalToken || internalToken !== expectedToken) {
    return res.status(401).json({ error: 'Unauthorized: Invalid internal service token' });
  }
}
```

Và thêm check: if (isProd && !expectedToken) fail startup (throw error).

- C. Không tin tưởng header-trust để xác thực quyền admin

Thay X-User-Role header check bằng:
  - 1) Gateway chỉ forward X-User-* sau khi đã verify JWT (trusted boundary), và downstream services chỉ trust requests from internal network + internal token; OR
  - 2) Downstream services tự verify JWT signature (no header-trust).

Ví dụ (Express middleware):
```ts
import jwt from 'jsonwebtoken';
const adminAuthMiddleware = (req,res,next) => {
  const auth = req.header('Authorization');
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const payload = jwt.verify(auth.substring(7), process.env.JWT_SECRET_BASE64);
    if (payload.role !== 'ROLE_ADMIN') return res.status(403).json({ error: 'Forbidden' });
    next();
  } catch(e) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
};
```

- D. Cookies: bật Secure mặc định cho production

application.properties / env:

```
COOKIE_SECURE=true
COOKIE_SAMESITE=Strict
```

Kiểm tra mọi place set cookie (OAuth redirect, auth service) để đảm bảo HttpOnly + Secure + SameSite.

- E. CORS: bật ở gateway với allowlist từ env, không disable

Ví dụ (gateway):
```java
@Bean
public CorsConfigurationSource corsConfigurationSource(@Value("${cors.allowed-origins:}") String allowedOrigins) {
    CorsConfiguration config = new CorsConfiguration();
    List<String> origins = Arrays.stream(allowedOrigins.split(","))
                                  .map(String::trim).filter(s -> !s.isEmpty()).collect(Collectors.toList());
    config.setAllowedOrigins(origins.isEmpty() ? List.of("https://your.production.domain") : origins);
    config.setAllowedMethods(List.of("GET","POST","PUT","PATCH","DELETE","OPTIONS"));
    config.setAllowedHeaders(List.of("Authorization","Content-Type","X-XSRF-TOKEN"));
    config.setAllowCredentials(true);
    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", config);
    return source;
}
```

4) Acceptance criteria & verification
------------------------------------
- Startup checks: service fails fast if JWT_SECRET or INTERNAL_TOKEN missing in production profile.
- CSRF: if cookie mode selected, POST/PUT/PATCH/DELETE protected by CSRF token; integration tests must fail if missing token.
- CORS: only allowed origins can access from browser; test with curl + Origin header and browser E2E.
- Header-trust: endpoints that previously relied on X-User-Role should reject direct calls without Authorization Bearer JWT.
- Cookie flags: inspect Set-Cookie in browser (devtools) — HttpOnly + Secure + SameSite present.
- Actuator / /actuator/prometheus: only accessible from internal IPs (test from public IP → 403).

5) CI / Ops hardening (automated checks)
-----------------------------------------
- Add GitHub Actions workflow(s):
  - Secret scanning & fail if jwt.secret.default present
  - Trivy scan for container images
  - Dependabot enabled / Snyk on PRs
  - SAST (SonarCloud already configured) and additional OWASP ZAP scan against staging

- Example GitHub Action jobs to add:
  - trivy-scan.yml (scan built images)
  - dependency-review.yml (use `dependency-review-action`)

6) Network / infra
--------------------
- Ensure Nginx / Kubernetes ingress only expose gateway & frontend; downstream services private (ClusterIP).
- Add NetworkPolicy to restrict access to /actuator endpoints.
- Mount TLS certs securely; nginx.prod.conf already enforces HSTS — ensure certs are valid and renewed.

7) Pentest checklist (before go-live)
-------------------------------------
- Auth: test for JWT forgery (weak secrets), replay tokens, refresh token rotation
- CSRF: test cookie flows and cross-site POSTs
- IDOR: check resource access by altering TSID / ids
- SSRF / open-redirect: test webhook & redirect endpoints
- File upload: path traversal & content sniffing on /uploads

8) Useful commands & tests
--------------------------
- Check cookie flags via curl:
```
curl -I -v -H "Origin: https://your.production.domain" https://your.domain/api/v1/auth/login
```
- Test missing JWT secret (simulate prod profile):
```
JWT_SECRET= 
SPRING_PROFILES_ACTIVE=prod java -jar app.jar
# should exit with error on startup
```
- Basic trivy example (run in CI):
```
trivy fs --severity CRITICAL,HIGH .
```

9) Ghi chú kỹ thuật & tham chiếu
---------------------------------
- Files đã kiểm tra: gateway SecurityConfig, OriginCheckFilter, service auth/product/affiliate SecurityConfig, instagram-crawler api.ts, docs/SECURITY_AUDIT_REPORT.md, docs/PRODUCTION_RISKS_AND_RECOMMENDATIONS.md, nginx.prod.conf, Dockerfile (auth-service)
- Link repo: https://github.com/NguyenHoangLe0701/dealwear-platform

10) Công việc tiếp theo tôi có thể thực hiện cho bạn
---------------------------------------------------
- Tạo PR sửa hotfix (jwt fail-fast, remove internal token fallback, enforce cookie secure) — cần quyền push.
- Tạo GitHub Actions workflows (trivy, dependency-review).
- Tạo danh sách issues ưu tiên trong repo.

---

Nếu bạn muốn, tôi sẽ tạo PR/Patches cho các hotfix A–D ngay bây giờ. Bạn muốn tôi bắt đầu với PR hotfix nào?