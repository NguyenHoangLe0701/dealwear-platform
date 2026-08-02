# Báo cáo Rủi ro Production — DealWear Platform

Phiên bản: 1.0
Ngày: 2026-08-02
Tác giả: Automated Security & Architecture Scan

Mục tiêu: Tập hợp các rủi ro nghiêm trọng, cảnh báo và khuyến nghị thấy trong mã nguồn của repo `NguyenHoangLe0701/dealwear-platform`. Báo cáo này tập trung vào: Hiệu suất & Ổn định, Bảo mật (OWASP), Lỗi runtime/logic, và các cấu hình production cần tối ưu.

Lưu ý: Nội dung dựa trên mã nguồn đã đọc (README, gateway, common-lib, auth-service, product-service, frontend/my-app, instagram-crawler, docs/*). Một số kết quả tìm kiếm có giới hạn; bạn có thể xem repo đầy đủ: https://github.com/NguyenHoangLe0701/dealwear-platform

---

| Mức độ | Vị trí (file -> hàm) | Vấn đề & Hậu quả | Giải pháp (mô tả + code mẫu) |
|---|---|---|---|
| Nghiêm trọng | gateway/src/main/java/com/dealwear/gateway/config/SecurityConfig.java -> jwtSecretKey() | Fallback JWT secret phát triển (hard-coded) và log warn. Nếu env JWT secret thiếu trong môi trường production, ứng dụng sẽ dùng khóa yếu, tạo cơ hội giả mạo JWT => truy cập trái phép. | Bắt buộc cấu hình secret; không dùng fallback trong production; validate Base64 và độ dài; lưu secret ở Secret Manager. Code mẫu:
```java
@Bean
public SecretKey jwtSecretKey(@Value("${jwt.secret:}") String jwtSecret) {
    if (jwtSecret == null || jwtSecret.trim().isEmpty()) {
        throw new IllegalStateException("JWT secret not configured. Set JWT_SECRET_BASE64 env var before starting.");
    }
    byte[] decoded;
    try {
        decoded = Base64.getDecoder().decode(jwtSecret);
    } catch (IllegalArgumentException e) {
        throw new IllegalStateException("JWT secret is not valid Base64", e);
    }
    if (decoded.length < 32) { // >= 256 bit
        throw new IllegalStateException("JWT secret too short. Use a 256-bit+ key encoded in Base64.");
    }
    return Keys.hmacShaKeyFor(decoded);
}
```

| Nghiêm trọng | gateway/src/main/java/com/dealwear/gateway/config/SecurityConfig.java -> springSecurityFilterChain() | CORS bị disable (.cors(...::disable)) → Gateway có thể chấp nhận request từ origins không mong muốn nếu không bảo vệ ở layer khác. Rủi ro: Cross-origin misuse, lộ API. | Kích hoạt CORS với allowlist từ biến môi trường; cấu hình allowed headers, methods, allowCredentials. Code mẫu:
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

| Nghiêm trọng | frontend/my-app/src/pages/auth/OAuth2RedirectHandler.jsx & backend OAuth2SuccessHandler | OAuth2 flow trả token trong query parameter (token=...) → token có thể bị rò rỉ (referrer, server logs, browser history).  | Chuyển sang Authorization Code Flow + PKCE, hoặc backend exchange token và set HttpOnly Secure cookie; KHÔNG trả token qua query. Backend example (Spring):
```java
// After obtaining accessToken
ResponseCookie cookie = ResponseCookie.from("dealwear_access_token", accessToken)
    .httpOnly(true).secure(true).sameSite("Lax").path("/").maxAge(1800).build();
response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
response.sendRedirect(frontendRedirectUrlWithoutToken);
```

| Nghiêm trọng | service/instagram-crawler/src/interfaces/http/api.ts -> adminAuthMiddleware | Xác thực admin chỉ dựa trên header 'X-User-Role' → header có thể bị spoofed nếu request bỏ qua gateway; dẫn tới bypass phân quyền. | Không tin header từ client; validate JWT/API key/mTLS; ví dụ Express middleware JWT validation:
```ts
import jwt from 'jsonwebtoken';
const adminAuthMiddleware = (req,res,next) => {
  const auth = req.header('Authorization');
  if (!auth?.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' });
  try{
    const token = auth.substring(7);
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.role !== 'ROLE_ADMIN') return res.status(403).json({ error: 'Forbidden' });
    next();
  }catch(e){ return res.status(401).json({ error: 'Invalid token' }); }
}
```

| Nghiêm trọng | gateway/src/main/java/com/dealwear/gateway/config/SecurityConfig.java -> CSRF config | CSRF token repository dùng CookieServerCsrfTokenRepository.withHttpOnlyFalse() (HttpOnly=false) để JS đọc — nếu XSS xảy ra thì attacker có thể lấy token. | Bật HttpOnly cho cookie; nếu frontend cần token để gửi header, thay bằng endpoint /csrf-token (authenticated) hoặc double-submit cookie + SameSite. Code thay đổi:
```java
CookieServerCsrfTokenRepository repo = CookieServerCsrfTokenRepository.withHttpOnlyFalse();
repo.setCookieHttpOnly(true);
repo.setCookiePath("/");
repo.setCookieName("XSRF-TOKEN");
```

| Cảnh báo | gateway/src/main/java/com/dealwear/gateway/config/SecurityConfig.java -> actuator IP check | Kiểm tra IP dựa trên exchange.getRequest().getRemoteAddress() và startsWith các range private — trong k8s/ingress, IP thật nằm trong X-Forwarded-For. Hậu quả: lộ actuator nếu proxy không cấu hình trusted proxies. | Bảo vệ actuator bằng authentication (role-based) hoặc giới hạn exposure tại network layer (Internal Service / NetworkPolicy). Nếu cần IP check, parse X-Forwarded-For và chỉ trust từ trusted proxies. Ví dụ: require ROLE_OPERATOR: `http.authorizeExchange().pathMatchers("/actuator/**").hasAuthority("ROLE_OPERATOR");`

| Cảnh báo | frontend/my-app/src/services/api.js -> token refresh queue & isRefreshing | Cơ chế refresh bằng biến isRefreshing + failedQueue, nhưng không giới hạn kích thước queue, không timeout — có thể gây queue memory growth, retry storm và bottleneck khi refresh thất bại. | Thêm cap cho queue, timeout cho refresh request, và metrics; dùng mutex lib (async-mutex) để serialize refresh. Ví dụ:
```javascript
const MAX_QUEUE = 200;
if (failedQueue.length > MAX_QUEUE) return handleAuthReset(new Error('Too many queued requests'));
const refreshPromise = api.post('/auth/refresh', {}, { timeout: 10000 });
```

| Cảnh báo | frontend/my-app/src/store/AuthContext.jsx & OAuth handling | Lưu toàn bộ user object (có thể chứa PII) vào localStorage; nếu token cũng được lưu vào localStorage => dễ bị chiếm phiên khi XSS. | Lưu tối thiểu thông tin không nhạy cảm; lưu token trong HttpOnly Secure cookies. Trước khi lưu: strip sensitive fields:
```javascript
const safeUser = { id: u.id, role: u.role, locale: u.locale };
localStorage.setItem(AUTH_KEY, JSON.stringify(safeUser));
```
Và thêm CSP, SRI, và audit XSS sources.

| Cảnh báo | frontend/my-app/src/hooks/usePageTracker.js -> analytics storage & beacon | Lưu event vào localStorage và gửi beacon ngay — có thể chặn main thread, lưu dồn, chứa PII/referrer. Hậu quả: UI latency, localStorage blowup, leak. | Thay bằng IndexedDB queue hoặc ServiceWorker background sync; batch gửi; strip PII. Limit size to e.g., 200 events.

| Cảnh báo | service/product-service/src/main/java/com/dealwear/product_service/ai/AiConfig.java -> geminiWebClient/openAiWebClient | WebClient không có timeout/retry/circuit-breaker và không inject Authorization header từ env → cuộc gọi đến dịch vụ ngoài có thể treo, consume connection pool, gây tăng latency và possible OOM. | Cấu hình timeouts, responseTimeout, retry/circuit-breaker (Resilience4j), set Authorization header from secure env. Code mẫu:
```java
@Bean
public WebClient openAiWebClient(@Value("${openai.key}") String key) {
  return WebClient.builder()
    .baseUrl("https://api.openai.com")
    .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + key)
    .clientConnector(new ReactorClientHttpConnector(HttpClient.create()
       .option(ChannelOption.CONNECT_TIMEOUT_MILLIS, 5000)
       .responseTimeout(Duration.ofSeconds(20))
       .doOnConnected(conn -> conn.addHandlerLast(new ReadTimeoutHandler(20)))))
    .build();
}
```

| Cảnh báo | service/* (JPA usage) | Có nguy cơ N+1 queries do lazy relations serialized into DTOs, hoặc LazyInitializationException. Hậu quả: truy vấn thừa, tăng latency, OOM. | Dùng DTO projections, @EntityGraph, fetch joins, hoặc enable hibernate.batch_size; audit log SQL and fix hotspots. Ví dụ JPQL fetch join:
```java
@Query("SELECT p FROM Product p JOIN FETCH p.images WHERE p.id = :id")
Optional<Product> findByIdWithImages(@Param("id") Long id);
```

| Cảnh báo | gateway (forward headers) | Gateway forward headers X-User-* sau khi lấy claim; nếu không xóa header client-supplied trước, có thể dẫn header spoofing. | Luôn remove client-supplied headers before mutate and set server-trusted ones. Ví dụ:
```java
mutatedRequest = exchange.getRequest().mutate()
    .headers(h -> {
       h.remove("X-User-Role");
       h.set("X-User-Id", userId);
    })
    .build();
```

| Cảnh báo | service/instagram-crawler/src/interfaces/http/api.ts -> app.use('/uploads', express.static(...)) | Phục vụ uploads cục bộ có thể expose file độc hại, path traversal, hoặc làm đầy disk. | Lưu uploads lên object storage (S3) hoặc sanitize file names/types; set response headers (nosniff, CSP). Example:
```ts
app.use('/uploads', express.static(path.join(process.cwd(),'public','uploads'), {
  index: false,
  extensions: ['jpg','png','webp'],
  setHeaders: (res) => {
    res.set('X-Content-Type-Options','nosniff');
  }
}));
```

| Khuyến nghị | frontend (ThemeProvider / animations) | Heavy DOM updates & view transition measure trên click có thể gây jank trên thiết bị thấp; transition.ready.then(... animate) có chi phí. | Cache computed palettes, debounce toggles, fallback CSS-only transitions.

| Khuyến nghị | CI/CD & config (pom.xml uses dotenv-java) | dotenv usage khuyến khích secrets trong .env; rủi ro commit nhầm secrets. | Dùng Secret Manager (Vault/KMS), disable dotenv in prod; enforce secret scanning (gitleaks) in CI; add pre-commit hooks.

---

Hành động đã thực hiện: tôi đã quét các file README.md, gateway SecurityConfig.java, một số modules (common-lib, auth-service README), frontend/services/api.js, OAuth2 redirect handler, analytics hook, instagram-crawler api, product-service AiConfig và nhiều tài liệu audit/security trong docs/.

Ưu tiên khuyến nghị sửa (theo mức độ):
1. Loại bỏ fallback JWT secret & enforce secret injection
2. Thay đổi OAuth2 token-in-URL flow sang Authorization Code Flow hoặc Backend -> set HttpOnly cookie
3. Không tin header "X-User-Role" từ client; validate JWT trong services
4. Bật CORS allowlist, HttpOnly CSRF cookie
5. Cấu hình timeouts & Resilience cho WebClient calls (AI/3rd-party)

Next steps tôi có thể làm cho bạn (chọn 1 hoặc nhiều):
- Tạo PRs sửa mẫu (branch + commits) cho 1) gateway JWT secret validation, 2) OAuth2 Success Handler thay token->cookie, 3) harden crawler middleware. Tôi có thể tạo các thay đổi nhỏ và draft PRs. (Yêu cầu: repo owner quyền viết) 
- Thực hiện quét toàn bộ repo và sinh file CSV/Excel chi tiết line numbers & patches.
- Viết test tích hợp (mock) cho token flows & CSRF behavior.

Nếu bạn muốn, tôi sẽ commit file này vào `docs/PRODUCTION_RISKS_AND_RECOMMENDATIONS.md` trong repository (tôi đang thực hiện nó ngay bây giờ).
