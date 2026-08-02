# TASK-001 — Enforce JWT secret presence & remove fallback

Mức độ: Nghiêm trọng

Vị trí: gateway/src/main/java/com/dealwear/gateway/config/SecurityConfig.java -> jwtSecretKey()

Vấn đề & Hậu quả:
- Code hiện có fallback secret cho môi trường dev; nếu biến môi trường JWT secret không được cấu hình, ứng dụng sử dụng key yếu hard-coded.
- Rủi ro: attacker có thể forge JWT, truy cập trái phép vào API.

Giải pháp (cụ thể):
1. Bắt buộc biến môi trường JWT_SECRET_BASE64 (hoặc jwt.secret) phải tồn tại ở startup; nếu không -> throw IllegalStateException và fail-fast.
2. Validate Base64 decode và độ dài (>= 32 bytes). Không log giá trị secret.
3. Lưu secret trong Secret Manager (AWS/GCP/Azure/HashiCorp) và inject qua CI/CD.

Code mẫu:
```java
@Bean
public SecretKey jwtSecretKey(@Value("${jwt.secret:}") String jwtSecret) {
    if (jwtSecret == null || jwtSecret.trim().isEmpty()) {
        throw new IllegalStateException("JWT secret not configured. Set JWT_SECRET_BASE64 env var before starting.");
    }
    byte[] decoded;
    try { decoded = Base64.getDecoder().decode(jwtSecret); }
    catch (IllegalArgumentException e) { throw new IllegalStateException("JWT secret is not valid Base64", e); }
    if (decoded.length < 32) { throw new IllegalStateException("JWT secret too short. Use 256-bit+ key."); }
    return Keys.hmacShaKeyFor(decoded);
}
```

Kiểm thử / Acceptance:
- Unit: khởi tạo context khi env missing => exception.
- Integration (staging): app không khởi động khi secret thiếu.

Ước lượng thời gian: 2-4 giờ
