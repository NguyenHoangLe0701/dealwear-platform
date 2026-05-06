# 🔐 Auth Service Implementation Guide (Production-Ready)

## 1. 🎯 Mục tiêu

Triển khai **Auth Service** theo chuẩn production với:

* JWT Authentication (Access + Refresh Token)
* OAuth2 Login (Google)
* Secure API với Spring Security
* Khả năng mở rộng (microservice-ready)

---

## 2. 🏗️ Kiến trúc tổng thể

### 2.1 Vai trò của Auth Service

Auth Service chịu trách nhiệm:

* Xác thực người dùng (Authentication)
* Cấp phát và quản lý token
* Xử lý OAuth2 login
* Bảo vệ API

---

### 2.2 Flow tổng quát

#### Login thường

```
Client → /auth/login → Validate → Generate JWT → Response
```

#### Refresh Token

```
Client → /auth/refresh → Verify refreshToken → New accessToken
```

#### OAuth2

```
Client → Google → Callback → Generate JWT → Redirect frontend
```

---

## 3. 📁 Cấu trúc thư mục

```
auth-service/
├── controller/
│   └── AuthController.java
├── service/
│   ├── AuthService.java
│   ├── JwtService.java
│   └── UserService.java
├── security/
│   ├── SecurityConfig.java
│   ├── JwtAuthenticationFilter.java
│   └── CustomUserDetailsService.java
├── oauth/
│   ├── OAuth2SuccessHandler.java
│   └── OAuth2UserService.java
├── dto/
│   ├── LoginRequest.java
│   ├── AuthResponse.java
│   └── RefreshTokenRequest.java
├── entity/
│   └── User.java
├── repository/
│   └── UserRepository.java
└── config/
    └── AppConfig.java
```

---

## 4. 🔐 JWT Implementation

### 4.1 JwtService

Chức năng:

* Tạo token
* Validate token
* Extract thông tin user

```java
public String generateToken(UserDetails userDetails) {
    return Jwts.builder()
        .setSubject(userDetails.getUsername())
        .setIssuedAt(new Date())
        .setExpiration(new Date(System.currentTimeMillis() + 1000 * 60 * 15))
        .signWith(getSigningKey(), SignatureAlgorithm.HS256)
        .compact();
}
```

---

### 4.2 JwtAuthenticationFilter

* Intercept request
* Lấy token từ header
* Validate token

```java
String authHeader = request.getHeader("Authorization");
if (authHeader != null && authHeader.startsWith("Bearer ")) {
    String jwt = authHeader.substring(7);
    String username = jwtService.extractUsername(jwt);
}
```

---

## 5. 🔑 AuthController

### 5.1 Login API

```http
POST /auth/login
```

Request:

```json
{
  "username": "user",
  "password": "123456"
}
```

Response:

```json
{
  "accessToken": "...",
  "refreshToken": "...",
  "user": {...}
}
```

---

### 5.2 Refresh Token API

```http
POST /auth/refresh
```

---

## 6. 🌐 OAuth2 Implementation

### 6.1 SecurityConfig

```java
.oauth2Login(oauth -> oauth
    .successHandler(oAuth2SuccessHandler)
)
```

---

### 6.2 OAuth2SuccessHandler

* Nhận user từ Google
* Tạo JWT
* Redirect frontend

```java
response.sendRedirect("http://localhost:3000/oauth2/success?token=" + token);
```

---

## 7. 🔐 Security Configuration

```java
http
    .csrf().disable()
    .authorizeHttpRequests(auth -> auth
        .requestMatchers("/auth/**", "/oauth2/**").permitAll()
        .anyRequest().authenticated()
    )
    .sessionManagement(session -> session
        .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
    );
```

---

## 8. 🗄️ Refresh Token Strategy

### Option 1: Database

* Lưu refreshToken trong DB

### Option 2 (Recommended): Redis

* Nhanh, scalable
* TTL tự động

---

## 9. 🧪 Testing

### 9.1 Unit Test

* JwtService
* AuthService

### 9.2 Integration Test

* Login API
* Refresh API

---

### 9.3 BVA Test

#### Username

* "" ❌
* "a" ✅
* 50 ký tự ✅
* 51 ký tự ❌

#### Password

* <6 ký tự ❌
* > =6 ký tự ✅

---

### 9.4 Security Test

* Token hết hạn
* Token giả
* Sai password
* Spam login

---

## 10. 🚀 Deployment

### 10.1 Docker

```
FROM openjdk:17
COPY target/auth-service.jar app.jar
ENTRYPOINT ["java","-jar","/app.jar"]
```

---

### 10.2 Environment Variables

```
JWT_SECRET=your_secret
DB_URL=...
REDIS_HOST=...
```

---

## 11. 📈 Best Practices

* Access token ngắn hạn
* Refresh token dài hạn
* Hash password bằng BCrypt
* Validate input
* Log audit

---

## 12. ⚠️ Pitfalls

* Không có refresh token ❌
* Lưu token không an toàn ❌
* Không handle expire ❌
* Không test edge case ❌

---

## 13. ✅ Kết luận

Auth Service là **trái tim của hệ thống bảo mật**.
Triển khai đúng ngay từ đầu giúp:

* giảm bug
* dễ scale
* tăng độ tin cậy

👉 Đây là nền tảng để bạn phát triển:

* user system
* payment
* notification
* toàn bộ business logic phía sau 🚀

---
