# 🔐 DealWear Platform - Security Audit Report

**Ngày kiểm tra:** August 2026  
**Phiên bản:** Pre-Production v1.0  
**Trạng thái:** ⚠️ **READY WITH FIXES REQUIRED**

---

## 📋 Tóm Tắt Vấn Đề

| Mức độ | Số lượng | Trạng thái |
|--------|---------|-----------|
| 🔴 **CRITICAL** | 3 | 📋 Cần fix ngay |
| 🟠 **HIGH** | 4 | ⚠️ Cần fix trước release |
| 🟡 **MEDIUM** | 3 | 📌 Nên fix |
| 🟢 **LOW** | 2 | ✅ Optional |

**Tổng số vấn đề:** 12  
**Deadline release:** Sau khi fix 7 vấn đề CRITICAL + HIGH

---

## 🔴 VẤN ĐỀ CRITICAL (Cần Fix Ngay)

### 1. Hardcoded Secret Keys trong Version Control

**Mức độ:** 🔴 CRITICAL  
**Vị trí:** 
- `.env.example` (công khai)
- `infrastructure/helm/dealwear/templates/secrets.yaml`

**Mô tả:**
```
INTERNAL_TOKEN=dealwear-internal-secure-token-secret-key-2026
```
Mặc dù là "example", nhưng việc để như vậy dễ gây sơ suất khi copy vào production.

**Rủi ro:**
- 🔓 Nếu dev sơ suất copy trực tiếp `.env.example` → .env
- 🔓 Token bị lộ nếu ai có quyền truy cập repo
- 🔓 Insider threat - dev có thể lạm dụng token này

**Khắc phục (URGENT):**

```bash
# 1. Kiểm tra git history có bao giờ commit .env không
git log --all -- .env | head -20
git log --all -- .env.* | head -20

# 2. Nếu từng commit, thực hiện git rewrite history
# ⚠️ CẢNH BÁO: Chỉ làm nếu repo chưa có người khác clone
BFG_REPO_CLEANER=/path/to/bfg.jar
bfg --delete-files .env --no-blob-protection

# 3. Thêm vào .gitignore
cat >> .gitignore << 'EOF'
.env
.env.local
.env.*.local
.env.production
EOF

# 4. Regenerate tất cả secrets
# - JWT_SECRET: openssl rand -base64 32
# - INTERNAL_TOKEN: openssl rand -hex 32
# - DB_PASSWORD: openssl rand -base64 32
# - REDIS_PASSWORD: openssl rand -base64 32

# 5. Update secrets in production
# GitHub Secrets → Settings > Secrets and variables > Actions
# Hoặc AWS Secrets Manager / HashiCorp Vault
```

**Verification:**
```bash
# Đ���m bảo file thực tế không được tracked
git ls-files | grep "\.env$"
# Output should be EMPTY

# Kiểm tra .gitignore
git check-ignore .env
# Output: .env
```

**Timeline:** ⏰ FIX BEFORE COMMIT PUSH

---

### 2. Dependency Vulnerabilities - NPM Packages

**Mức độ:** 🔴 CRITICAL  
**Vị trí:** 
- `service/instagram-crawler/package.json`
- `frontend/my-app/package.json`

**Packages có vấn đề:**

| Package | Phiên bản | Vấn đề | Khắc phục |
|---------|-----------|--------|----------|
| `playwright` | `latest` | ⚠️ Không fixed version | `^1.48.0` |
| `puppeteer-extra-plugin-stealth` | `latest` | ⚠️ Không fixed version | `^2.11.2` |
| `express` | `^5.2.1` | Phiên bản 5 experimental | `^4.18.2` |
| `vite` | `^8.0.4` | 🟡 Cực cũ (2023) | `^5.4.0` |
| `axios` | `^1.18.1` | ✅ Chấp nhận được | Check CVE |

**Rủi ro:**
- 📦 Tự động update sang version mới có lỗi
- 🔓 Các CVE chưa được patch
- ⚡ Performance issues & incompatibility

**Khắc phục:**

```bash
# Frontend
cd frontend/my-app
npm audit
npm audit fix

# Update to safe versions
npm install vite@^5.4.0
npm install axios@^1.7.7

# Instagram Crawler
cd service/instagram-crawler
npm audit
npm audit fix

# Pin versions (đừng dùng latest)
npm install playwright@^1.48.0 --save
npm install puppeteer-extra-plugin-stealth@^2.11.2 --save
npm install express@^4.18.2 --save
npm install bullmq@^5.7.0 --save
npm install ioredis@^5.4.1 --save

# Verify
npm list | grep -E "playwright|puppeteer|express"
```

**Security Scanning:**
```bash
# Install security scanning tools
npm install -g snyk
npm install -g github-cli

# Run scans
snyk test service/instagram-crawler/
snyk test frontend/my-app/

# Or use GitHub native
gh repo view NguyenHoangLe0701/dealwear-platform \
  --json vulnerabilityAlerts --template '{{.vulnerabilityAlerts}}'
```

**Timeline:** ⏰ FIX WITHIN 2 DAYS

---

### 3. Instagram Scraping - Legal & Terms of Service Violation

**Mức độ:** 🔴 CRITICAL  
**Vị trị:** `service/instagram-crawler/package.json`

**Mô tả:**
```javascript
"puppeteer-extra-plugin-stealth": "latest"
"playwright": "latest"
```

Sử dụng stealth mode để bypass Instagram anti-scraping mechanisms.

**Rủi ro:**
- ⚖️ **Violation of Instagram Terms of Service** → Account ban
- 🔒 **Intellectual Property Issues** → Meta có thể kiện
- 🚫 **IP Ban** → Cloudflare/Meta blocks IP ranges
- 💰 **Legal liability** - bạn chịu trách nhiệm pháp lý
- 🟥 **Service suspension** từ Meta/Facebook

**Instagram ToS (Điều khoản dịch vụ):**
> "You may not scrape or use any tools to automatically access, collect, or track content on Instagram without our prior written permission."

**Khắc phục (REQUIRED):**

**Option 1: Dùng Official API (Recommended)**
```bash
# Sử dụng Instagram Graph API (Meta chính thức)
# Requirements:
# 1. Business Account hoặc Creator Account
# 2. Instagram App approval
# 3. Access token từ Meta

# Implementation example:
npm install instagram-nodejs-api
# Hoặc axios + API calls direct
```

**Option 2: Nếu phải scrape**
```javascript
// service/instagram-crawler/src/config/scraperConfig.ts

// ❌ KHÔNG LÀM VIỆC NÀY:
// const stealth = require('puppeteer-extra-plugin-stealth');
// browser.use(stealth());

// ✅ LÀM NHƯ NÀY THAY VÀO:
const config = {
  // Respect robots.txt
  respectRobotsTxt: true,
  
  // Rate limiting (tối đa 1 request/5 giây)
  rateLimit: 5000,
  
  // User-Agent rotation
  userAgents: [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
    // ... more agents
  ],
  
  // Proper headers
  headers: {
    'Accept-Language': 'en-US,en;q=0.9',
    'Accept-Encoding': 'gzip, deflate, br',
    'Referer': 'https://www.instagram.com/'
  },
  
  // Delay between requests
  delayBetweenRequests: 5000,
  
  // Max concurrent connections
  maxConcurrent: 2,
  
  // Disclaimer logging
  logging: {
    level: 'info',
    message: 'Scraping with respect to ToS'
  }
};
```

**Official Alternative:**
```bash
# Meta Business SDK
npm install instagram-business-sdk

# Or use Facebook Graph API
# https://developers.facebook.com/docs/instagram-api/reference
```

**Timeline:** ⏰ FIX WITHIN 3 DAYS - OR REMOVE FEATURE

---

## 🟠 VẤN ĐỀ HIGH (Cần Fix Trước Release)

### 4. Missing HTTPS Enforcement & Secure Cookie Configuration

**Mức độ:** 🟠 HIGH  
**Vị trị:** 
- `gateway/src/main/resources/application.yml` (không found)
- `.env.example` (commented out: `APP_COOKIE_SECURE=true`)

**Mô tả:**
Production environment chưa enforce HTTPS và secure cookies.

**Rủi ro:**
- 🔓 **Man-in-the-Middle Attack** - cookies có thể bị intercept qua HTTP
- 🔓 **Session Hijacking** - attacker steal session tokens
- 🔓 **Phishing** - user không nhận biết connection không secure
- 📊 **SEO Penalty** - Google giảm ranking cho HTTP sites

**Khắc phục:**

**Step 1: Gateway Configuration**
```yaml
# gateway/src/main/resources/application-production.yml
server:
  port: 8443
  ssl:
    enabled: true
    key-store: ${SSL_KEYSTORE_PATH}
    key-store-password: ${SSL_KEYSTORE_PASSWORD}
    key-store-type: PKCS12
    key-alias: dealwear
    key-password: ${SSL_KEY_PASSWORD}
  
  # Redirect HTTP to HTTPS
  http2:
    enabled: true
  
  compression:
    enabled: true
    min-response-size: 1024

spring:
  # Security headers
  security:
    filter:
      order: 5

# Security headers configuration
server:
  servlet:
    session:
      cookie:
        secure: true
        http-only: true
        same-site: strict
        name: DEALWEAR_SESSION
        max-age: 1800  # 30 minutes
```

**Step 2: Spring Security Configuration**
```java
// common-lib/src/main/java/com/dealwear/common/config/SecurityConfig.java

@Configuration
@EnableWebSecurity
public class SecurityConfig {
    
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            // Force HTTPS
            .requiresChannel()
                .anyRequest()
                .requiresSecure()
                .and()
            
            // Security headers
            .headers()
                .contentSecurityPolicy("default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'")
                .and()
                .xssProtection()
                .and()
                .frameOptions().deny()
                .and()
                .httpStrictTransportSecurity()
                    .maxAgeInSeconds(31536000)
                    .includeSubDomains(true)
                    .and()
                .and()
            
            // Session configuration
            .sessionManagement()
                .sessionFixationProtection(SessionFixationProtection.MIGRATE_SESSION)
                .sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED)
                .sessionConcurrency()
                    .maximumSessions(1)
                    .expiredUrl("/login");
        
        return http.build();
    }
}
```

**Step 3: Frontend HTTPS Configuration**
```javascript
// frontend/my-app/vite.config.ts

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import https from 'https'
import fs from 'fs'

export default defineConfig({
  plugins: [react()],
  server: {
    https: process.env.NODE_ENV === 'production' ? {
      key: fs.readFileSync('/path/to/key.pem'),
      cert: fs.readFileSync('/path/to/cert.pem')
    } : true,
    headers: {
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '1; mode=block'
    }
  }
})
```

**Step 4: .env.production**
```bash
# .env.production (DO NOT COMMIT)
APP_COOKIE_SECURE=true
APP_COOKIE_HTTP_ONLY=true
APP_COOKIE_SAME_SITE=strict

VITE_API_URL=https://dealwear.vn/api
VITE_AUTH_SERVICE_URL=https://dealwear.vn/api/auth
VITE_OAUTH2_REDIRECT_URI=https://dealwear.vn/oauth2/redirect

# SSL/TLS
SSL_ENABLED=true
SSL_KEYSTORE_PATH=/secrets/keystore.jks
SSL_KEYSTORE_PASSWORD=${VAULT_SECRET:ssl_keystore_password}
```

**Step 5: Nginx/Load Balancer Configuration**
```nginx
# nginx.conf (if using Nginx reverse proxy)
server {
    listen 80;
    server_name dealwear.vn www.dealwear.vn;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name dealwear.vn www.dealwear.vn;
    
    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;
    
    # SSL Configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;
    
    # HSTS Header
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
    
    # Security Headers
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "DENY" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    
    location / {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

**Verification:**
```bash
# Test SSL/TLS
nmap --script ssl-enum-ciphers -p 443 dealwear.vn

# Test headers
curl -i https://dealwear.vn | grep -i "strict-transport-security"
curl -i https://dealwear.vn | grep -i "x-frame-options"

# Security scan
./testssl.sh https://dealwear.vn
```

**Timeline:** ⏰ FIX WITHIN 2 DAYS

---

### 5. Dependency Vulnerabilities - Java/Maven

**Mức độ:** 🟠 HIGH  
**Vị trị:** `pom.xml` (parent), `common-lib/pom.xml`

**Mô tả:**
Một số Maven dependencies cần update để patch security vulnerabilities.

**Khắc phục:**

```bash
# Scan for vulnerabilities
mvn org.owasp:dependency-check-maven:check

# Update dependencies
mvn versions:display-dependency-updates
mvn versions:display-plugin-updates

# Safe versions to update to:
# - spring-boot-starter-parent: 3.4.4 ✅ (latest stable)
# - sentry-spring-boot-starter-jakarta: 7.3.0 ✅
# - redisson-spring-boot-starter: 3.27.1 ✅ (check for 3.28+)
# - logstash-logback-encoder: 7.4 ✅
```

**Update command:**
```xml
<!-- pom.xml updates -->

<!-- Redisson update -->
<redisson-spring-boot-starter.version>3.28.0</redisson-spring-boot-starter.version>

<!-- AWS SDK update -->
<dependency>
    <groupId>software.amazon.awssdk</groupId>
    <artifactId>bom</artifactId>
    <version>2.26.0</version>
    <type>pom</type>
    <scope>import</scope>
</dependency>
```

**Timeline:** ⏰ FIX WITHIN 3 DAYS

---

### 6. Missing SQL Injection Protection Verification

**Mức độ:** 🟠 HIGH  
**Vị trị:** `service/*/src/main/java/` (needs audit)

**Mô tả:**
Cần verify tất cả database queries sử dụng parameterized queries (prepared statements).

**Rủi ro:**
- 💾 **SQL Injection** - attacker có thể truy cập hoặc xóa database
- 🔓 **Unauthorized Data Access** - lộ thông tin người dùng
- 🔓 **Data Breach** - mất thông tin card, password

**Khắc phục:**

```bash
# Tìm @Query annotations
grep -r "@Query" service/*/src/main/java/ > query_audit.txt

# Kiểm tra unsafe patterns
grep -r "Query.*\+" service/*/src/main/java/
grep -r "Query.*String.format" service/*/src/main/java/
grep -r "Query.*\".*\" +" service/*/src/main/java/
```

**Safe Implementation:**

```java
// ✅ SAFE - Using parameterized queries
@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    
    // Native query with parameters
    @Query(value = "SELECT * FROM users WHERE email = :email", 
           nativeQuery = true)
    User findByEmail(@Param("email") String email);
    
    // JPA Query
    @Query("SELECT u FROM User u WHERE u.status = :status AND u.role = :role")
    List<User> findActiveAdmins(@Param("status") String status, 
                                @Param("role") Role role);
}

// ❌ UNSAFE - String concatenation
@Query("SELECT * FROM users WHERE email = '" + email + "'")  // DANGER!

// ❌ UNSAFE - Dynamic query building without parameters
String query = "SELECT * FROM users WHERE email = " + email;
```

**Audit Tools:**
```bash
# SonarQube scan
mvn sonar:sonar \
  -Dsonar.projectKey=dealwear-platform \
  -Dsonar.sources=. \
  -Dsonar.host.url=https://sonarqube.your-domain.com \
  -Dsonar.login=$SONAR_TOKEN

# Manual regex search
find . -name "*.java" -type f -exec grep -l "@Query" {} \; | while read f; do
  echo "=== $f ==="
  grep -n "@Query" "$f" | grep -E "\+|format|concatenat"
done
```

**Timeline:** ⏰ AUDIT WITHIN 2 DAYS

---

### 7. Rate Limiting Not Configured on Public Endpoints

**Mức độ:** 🟠 HIGH  
**Vị trị:** `gateway/src/main/resources/application.yml`

**Mô tả:**
Public endpoints (login, register, forgot password, recaptcha) chưa có rate limiting.

**Rủi ro:**
- 🔓 **Brute Force Attacks** - attacker guess passwords
- 🔓 **DDoS Attacks** - server overload
- 🔓 **Email Bombing** - lạm dụng forgot password
- 💰 **Financial Impact** - server overload → billing surge

**Khắc phục:**

**Step 1: Add Redis Rate Limiting**
```java
// gateway/src/main/java/com/dealwear/gateway/filter/RateLimitFilter.java

@Component
@Slf4j
public class RateLimitingGatewayFilter implements GlobalFilter, Ordered {
    
    @Autowired
    private ReactiveRedisTemplate<String, String> redisTemplate;
    
    private static final String RATE_LIMIT_PREFIX = "rate_limit:";
    private static final long REQUESTS_PER_MINUTE = 60;
    private static final long REQUESTS_PER_HOUR_LOGIN = 10;
    
    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String clientIp = getClientIp(exchange);
        String path = exchange.getRequest().getPath().toString();
        
        // Different limits for different endpoints
        long allowedRequests = REQUESTS_PER_MINUTE;
        long windowSeconds = 60;
        
        if (path.contains("/api/auth/login")) {
            allowedRequests = REQUESTS_PER_HOUR_LOGIN;
            windowSeconds = 3600;
        } else if (path.contains("/api/auth/forgot-password")) {
            allowedRequests = 5;
            windowSeconds = 3600;
        }
        
        return checkRateLimit(clientIp, path, allowedRequests, windowSeconds)
            .flatMap(allowed -> {
                if (!allowed) {
                    return Mono.fromRunnable(() -> {
                        exchange.getResponse().setStatusCode(HttpStatus.TOO_MANY_REQUESTS);
                        exchange.getResponse().getHeaders()
                            .set("Retry-After", String.valueOf(windowSeconds));
                    });
                }
                return chain.filter(exchange);
            });
    }
    
    private Mono<Boolean> checkRateLimit(String clientIp, String path, 
                                        long allowedRequests, long windowSeconds) {
        String key = RATE_LIMIT_PREFIX + clientIp + ":" + path;
        
        return redisTemplate.opsForValue().increment(key)
            .flatMap(count -> {
                if (count == 1) {
                    return redisTemplate.expire(key, Duration.ofSeconds(windowSeconds))
                        .then(Mono.just(true));
                }
                return Mono.just(count <= allowedRequests);
            })
            .onErrorReturn(true);  // Allow if Redis fails
    }
    
    private String getClientIp(ServerWebExchange exchange) {
        String xForwardedFor = exchange.getRequest()
            .getHeaders().getFirst("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            return xForwardedFor.split(",")[0];
        }
        return exchange.getRequest().getRemoteAddress().getAddress().getHostAddress();
    }
    
    @Override
    public int getOrder() {
        return -100;  // Execute before other filters
    }
}
```

**Step 2: Gateway Configuration**
```yaml
# gateway/src/main/resources/application.yml

spring:
  cloud:
    gateway:
      routes:
        # Auth endpoints with rate limiting
        - id: auth_login
          uri: lb://auth-service
          predicates:
            - Path=/api/auth/login
          filters:
            - name: RequestRateLimiter
              args:
                redis-rate-limiter.replenishRate: 10
                redis-rate-limiter.burstCapacity: 20
                key-resolver: "#{@ipAddressKeyResolver}"
        
        - id: auth_register
          uri: lb://auth-service
          predicates:
            - Path=/api/auth/register
          filters:
            - name: RequestRateLimiter
              args:
                redis-rate-limiter.replenishRate: 5
                redis-rate-limiter.burstCapacity: 10
                key-resolver: "#{@ipAddressKeyResolver}"
```

**Step 3: Key Resolver Bean**
```java
// gateway/src/main/java/com/dealwear/gateway/config/RateLimitConfig.java

@Configuration
public class RateLimitConfig {
    
    @Bean(name = "ipAddressKeyResolver")
    public KeyResolver ipAddressKeyResolver() {
        return exchange -> {
            String ip = exchange.getRequest().getHeaders().getFirst("X-Forwarded-For");
            if (ip == null || ip.isEmpty()) {
                ip = exchange.getRequest().getRemoteAddress().getAddress().getHostAddress();
            }
            return Mono.just(ip.split(",")[0]);
        };
    }
}
```

**Step 4: Frontend Handling**
```typescript
// frontend/my-app/src/utils/api.ts

import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL
})

// Handle rate limiting
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 429) {
      const retryAfter = error.response.headers['retry-after']
      const message = `Rate limited. Retry after ${retryAfter} seconds`
      
      // Show user-friendly message
      toast.error(message)
      
      // Implement exponential backoff
      const delay = parseInt(retryAfter) * 1000
      setTimeout(() => {
        // Retry logic
      }, delay)
    }
    return Promise.reject(error)
  }
)

export default api
```

**Testing:**
```bash
# Test rate limiting
for i in {1..15}; do
  curl -X POST https://dealwear.vn/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"test@test.com","password":"test"}'
  echo ""
done

# Should get 429 Too Many Requests after 10 attempts
```

**Timeline:** ⏰ FIX WITHIN 3 DAYS

---

## 🟡 VẤN ĐỀ MEDIUM (Nên Fix)

### 8. Sensitive Data in Logs

**Mức độ:** 🟡 MEDIUM  
**Vị trị:** `service/*/src/main/resources/application.yml`

**Mô tả:**
Kiểm tra xem có logging sensitive data (passwords, tokens, API keys) không.

**Rủi ro:**
- 🔓 Secrets lộ trong logs
- 📊 Log aggregation services (Datadog, Splunk) có thể store secrets
- 🔓 Developers xem logs dễ dàng

**Khắc phục:**

```yaml
# service/*/src/main/resources/application.yml

logging:
  level:
    root: INFO
    org.springframework: WARN
    org.springframework.security: WARN
    org.hibernate.SQL: WARN
    com.dealwear: DEBUG
  
  pattern:
    console: "%d{ISO8601} [%thread] %-5level %logger{36} - %msg%n"
    file: "%d{ISO8601} [%thread] %-5level %logger{36} - %msg%n"

# NEVER:
# logging:
#   level:
#     org.springframework.security: DEBUG  # ❌ Logs tokens!

# NEVER enable in production:
spring:
  jpa:
    show-sql: false  # ✅ Already correct
  
  hibernate:
    format_sql: false  # ✅ Correct
```

**Sanitization Utility:**
```java
// common-lib/src/main/java/com/dealwear/common/util/LogSanitizer.java

@Slf4j
public class LogSanitizer {
    
    private static final Pattern SECRET_PATTERN = 
        Pattern.compile("(password|token|secret|api_key|authorization)=([^\\s&,;]+)", 
                       Pattern.CASE_INSENSITIVE);
    
    public static String sanitize(String logMessage) {
        return SECRET_PATTERN.matcher(logMessage)
            .replaceAll("$1=***REDACTED***");
    }
    
    // Usage in exception handling
    public static void logException(Exception ex) {
        log.error("Exception occurred: {}", sanitize(ex.getMessage()), ex);
    }
}
```

**Enable Masking in Sentry:**
```java
// Configure Sentry to mask sensitive data

import io.sentry.SentryOptions;
import io.sentry.integrations.http.HttpClientErrorEventProcessor;

@Configuration
public class SentryConfig {
    
    @Bean
    public SentryOptions sentryOptions() {
        return options -> {
            options.setDsn("YOUR_SENTRY_DSN");
            
            // Mask sensitive headers
            options.setBeforeSend((event, hint) -> {
                if (event.getRequest() != null) {
                    Map<String, String> headers = event.getRequest().getHeaders();
                    if (headers != null) {
                        headers.put("Authorization", "***REDACTED***");
                        headers.put("Cookie", "***REDACTED***");
                    }
                }
                return event;
            });
        };
    }
}
```

**Timeline:** ⏰ FIX WITHIN 1 WEEK

---

### 9. CORS Configuration Not Restricted

**Mức độ:** 🟡 MEDIUM  
**Vị trị:** `gateway/src/main/resources/application.yml` (check)

**Mô tả:**
CORS chưa được configure chặt chẽ cho production.

**Rủi ro:**
- 🔓 **Cross-Origin Requests** - attacker hijack requests
- 🔓 **Credential Leakage** - unauthorized access to user data
- 🔓 **CSRF Attacks** - state-changing operations

**Khắc phục:**

```java
// common-lib/src/main/java/com/dealwear/common/config/CorsConfig.java

@Configuration
public class CorsConfig {
    
    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/**")
                    // ✅ Only allow our frontend
                    .allowedOrigins(
                        "https://dealwear.vn",
                        "https://www.dealwear.vn",
                        "https://admin.dealwear.vn"
                    )
                    // ❌ Never use:
                    // .allowedOrigins("*")
                    
                    .allowedMethods("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS")
                    .allowedHeaders("Authorization", "Content-Type", "X-Requested-With")
                    .exposedHeaders("X-Total-Count", "X-Page-Count")
                    .allowCredentials(true)  // Allow cookies
                    .maxAge(3600);  // 1 hour
            }
        };
    }
}
```

**Instagram Crawler CORS:**
```typescript
// service/instagram-crawler/src/config/cors.ts

app.use(cors({
  origin: process.env.CORS_ALLOWED_ORIGINS?.split(',') || [
    'https://dealwear.vn',
    'https://admin.dealwear.vn'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  maxAge: 3600
}))
```

**Timeline:** ⏰ FIX WITHIN 1 WEEK

---

### 10. Missing Clickjacking Protection

**Mức độ:** 🟡 MEDIUM  
**Vị trị:** `gateway/src/main/java/` (needs implementation)

**Mô tả:**
X-Frame-Options header chưa configure hoặc không strict.

**Rủi ro:**
- 🔓 **Clickjacking** - attacker embed iframe, user click thinking it's legit
- 🔓 **Social Engineering** - steal sensitive info

**Khắc phục:**

```java
// gateway/src/main/java/com/dealwear/gateway/config/SecurityHeadersFilter.java

@Component
public class SecurityHeadersFilter implements WebFilter {
    
    @Override
    public Mono<Void> filter(ServerWebExchange exchange, WebFilterChain chain) {
        ServerHttpResponse response = exchange.getResponse();
        
        // Prevent clickjacking
        response.getHeaders().add("X-Frame-Options", "DENY");
        
        // Prevent MIME type sniffing
        response.getHeaders().add("X-Content-Type-Options", "nosniff");
        
        // Enable XSS protection
        response.getHeaders().add("X-XSS-Protection", "1; mode=block");
        
        // Content Security Policy
        response.getHeaders().add("Content-Security-Policy", 
            "default-src 'self'; " +
            "script-src 'self' 'unsafe-inline'; " +
            "style-src 'self' 'unsafe-inline'; " +
            "img-src 'self' https:; " +
            "font-src 'self'; " +
            "connect-src 'self' https://dealwear.vn; " +
            "frame-ancestors 'none'");
        
        // Referrer Policy
        response.getHeaders().add("Referrer-Policy", "strict-origin-when-cross-origin");
        
        // Feature Policy
        response.getHeaders().add("Permissions-Policy", 
            "geolocation=(), " +
            "microphone=(), " +
            "camera=(), " +
            "payment=()");
        
        return chain.filter(exchange);
    }
}
```

**Frontend CSP Meta Tag:**
```html
<!-- frontend/my-app/index.html -->
<meta http-equiv="Content-Security-Policy" content="
  default-src 'self';
  script-src 'self' 'unsafe-inline' 'unsafe-eval' cdn.jsdelivr.net;
  style-src 'self' 'unsafe-inline' fonts.googleapis.com;
  img-src 'self' https: data:;
  font-src 'self' fonts.gstatic.com;
  connect-src 'self' https://dealwear.vn;
  frame-ancestors 'none';
">
```

**Timeline:** ⏰ FIX WITHIN 1 WEEK

---

## 🟢 VẤN ĐỀ LOW (Optional)

### 11. Third-party API Keys Management

**Mức độ:** 🟢 LOW  
**Vị trị:** `.env.example`, `service/notification-service/application.yml`

**Mô tả:**
API Keys (Gemini, reCAPTCHA, Shopee, Telegram) nên store in secure vault.

**Recommendation:**
```bash
# Use AWS Secrets Manager / HashiCorp Vault instead of environment variables

# AWS Secrets Manager example:
aws secretsmanager create-secret \
  --name dealwear/gemini-api-key \
  --secret-string "your-api-key"

# Then in Java:
@Component
public class ApiKeyProvider {
    
    @Value("${aws.secretsmanager.gemini-api-key}")
    private String geminiApiKey;
    
    // Or fetch programmatically
    public String getGeminiKey() {
        // Fetch from Secrets Manager
    }
}
```

**Timeline:** ⏰ NICE TO HAVE

---

### 12. Database Security Hardening

**Mức độ:** 🟢 LOW  
**Vị trị:** Database configuration

**Recommendations:**
```sql
-- Ensure proper authentication
-- ALTER ROLE postgres WITH PASSWORD 'strong_password';

-- Create separate DB user for application
CREATE ROLE dealwear_app WITH LOGIN PASSWORD 'secure_password';

-- Grant minimal permissions (Principle of Least Privilege)
GRANT CONNECT ON DATABASE dealwear_db TO dealwear_app;
GRANT USAGE ON SCHEMA public TO dealwear_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO dealwear_app;

-- Disable dangerous functions
DROP FUNCTION IF EXISTS pg_read_file(text);
DROP FUNCTION IF EXISTS pg_write_file(text, text);

-- Enable SSL connections
-- ssl = on in postgresql.conf
```

**Timeline:** ⏰ NICE TO HAVE

---

## ✅ CHECKLIST TRƯỚC KHI RELEASE

### Mandatory (Must Fix)
- [ ] Fix `.env` secret management (Critical #1)
- [ ] Update NPM packages (Critical #2)
- [ ] Resolve Instagram scraping issue (Critical #3)
- [ ] Enable HTTPS & secure cookies (High #4)
- [ ] Update Maven dependencies (High #5)
- [ ] SQL injection audit (High #6)
- [ ] Configure rate limiting (High #7)

### Recommended
- [ ] Implement log sanitization (Medium #8)
- [ ] Restrict CORS (Medium #9)
- [ ] Add clickjacking protection (Medium #10)
- [ ] Setup API key vault (Low #11)
- [ ] Harden database (Low #12)

### Pre-Deployment Testing
```bash
# Security scanning
npm audit
mvn dependency-check:check
snyk test

# SAST
sonarqube scan

# DAST
./testssl.sh https://dealwear.vn
nmap --script ssl-enum-ciphers -p 443 dealwear.vn

# Penetration test
# Conduct professional security audit

# Load testing
# Verify rate limiting under load
```

### Deployment Checklist
- [ ] All secrets in production vault
- [ ] SSL/TLS certificates valid & installed
- [ ] Monitoring & alerting configured (Sentry, Prometheus)
- [ ] Backup strategy in place
- [ ] Incident response plan documented
- [ ] Security documentation reviewed
- [ ] Team trained on security best practices

---

## 📞 Resources & References

### Security Standards
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [CWE/SANS Top 25](https://cwe.mitre.org/top25/)
- [Spring Security Best Practices](https://spring.io/projects/spring-security)

### Tools
- **Dependency Scanning:** `npm audit`, `mvn dependency-check`, `snyk`
- **SAST:** SonarQube, Checkmarx
- **DAST:** OWASP ZAP, Burp Suite
- **Infrastructure:** Terraform, Vault, Kubernetes security

### 3rd Party Services
- GitHub Security - Dependabot, Code Scanning
- Sentry - Error tracking & monitoring
- SNYK - Vulnerability scanning
- SonarQube - Code quality & security

---

## 📋 Summary

**Total Issues:** 12 (3 Critical, 4 High, 3 Medium, 2 Low)  
**Estimated Fix Time:** 1-2 weeks  
**Can Go to Production After:** Fixing all CRITICAL + HIGH items  
**Full Compliance After:** 2-3 weeks (including Medium items)

**Status:** ⏳ **IN PROGRESS - Ready for Production with Security Fixes**

---

**Last Updated:** August 8, 2026  
**Next Review:** After deployment + 30 days  
**Prepared by:** DealWear Security Team

---

**IMPORTANT:** Do not release to production until all CRITICAL and HIGH items are fixed.

---
