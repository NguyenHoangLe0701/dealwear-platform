# 🔴 Redis Development Log — DealWear Platform

> **Ngày thực hiện**: 06-07/05/2026  
> **Phạm vi**: Toàn bộ hệ thống Microservices  
> **Tham chiếu**: `REDIS_IMPLEMENTATION_PLAN.md`, `SECURITY_ARCHITECTURE.md`, `SCALABILITY_ARCHITECTURE.md`

---

## 📋 Mục lục

1. [Tổng quan công việc](#1-tổng-quan-công-việc)
2. [Hạ tầng Docker](#2-hạ-tầng-docker)
3. [Common-lib RedisConfig](#3-common-lib-redisconfig)
4. [Tích hợp từng Service](#4-tích-hợp-từng-service)
5. [Gateway Rate Limiting](#5-gateway-rate-limiting)
6. [SonarLint & Code Quality](#6-sonarlint--code-quality)
7. [Bugs đã fix](#7-bugs-đã-fix)
8. [Trạng thái hiện tại](#8-trạng-thái-hiện-tại)
9. [Việc còn lại](#9-việc-còn-lại)

---

## 1. Tổng quan công việc

### Mục tiêu
Triển khai Redis theo chuẩn doanh nghiệp cho toàn bộ DealWear Platform, bao gồm:
- **Caching** (giảm tải DB Supabase)
- **Token Blacklist** (bảo mật JWT logout)
- **Rate Limiting** (chống DDoS, Brute Force)

### Docs tham chiếu đã đọc
| Document | Điểm rút ra |
|---|---|
| `REDIS_IMPLEMENTATION_PLAN.md` | Key naming convention, TTL strategy, Lettuce pool config |
| `SECURITY_ARCHITECTURE.md` | Rate Limiting tại Gateway = ưu tiên cao |
| `SCALABILITY_ARCHITECTURE.md` | Redis cache Hot Products = chìa khóa chịu tải 1M users |
| `production_optimization_roadmap.md` | JWT Secret hardcoded = Critical, cần ENV var |

---

## 2. Hạ tầng Docker

### File: `docker-compose.yml` — Redis container

**Trước:**
```yaml
redis:
  image: redis:7.0-alpine
  # Không có password
  # Không có maxmemory policy
```

**Sau:**
```yaml
redis:
  image: redis:7.0-alpine
  command: >
    redis-server
    --requirepass ${REDIS_PASSWORD:-dealwear2026}
    --maxmemory 200mb
    --maxmemory-policy allkeys-lru
  environment:
    - REDIS_PASSWORD=${REDIS_PASSWORD:-dealwear2026}
  healthcheck:
    test: ["CMD", "redis-cli", "-a", "${REDIS_PASSWORD:-dealwear2026}", "ping"]
```

**Thay đổi:**
- ✅ `requirepass` — bảo mật kết nối Redis
- ✅ `maxmemory 200mb` — giới hạn RAM, tránh OOM
- ✅ `allkeys-lru` — tự động xóa key ít dùng khi đầy (theo docs)
- ✅ Healthcheck có password

### File: `.env`

```diff
+ # Redis
+ REDIS_PASSWORD=dealwear2026
```

---

## 3. Common-lib RedisConfig

### File: `common-lib/src/main/java/com/dealwear/common/config/RedisConfig.java`

Đây là **Single Source of Truth** cho toàn bộ cấu hình Redis. Mọi service kế thừa từ đây.

### RedisTemplate Bean
```java
@Bean
public RedisTemplate<String, Object> redisTemplate(RedisConnectionFactory connectionFactory) {
    // Key: StringRedisSerializer (dễ đọc trong RedisInsight)
    // Value: GenericJackson2JsonRedisSerializer (JSON, cross-service compatible)
}
```

### RedisCacheManager Bean — TTL Strategy

| Cache Name | Constant | TTL | Dùng cho |
|---|---|---|---|
| `user` | `CACHE_USER` | 15 phút | User profile (`user-service`) |
| `product` | `CACHE_PRODUCT` | 1 giờ | Chi tiết sản phẩm |
| `products` | `CACHE_PRODUCTS` | 30 phút | Danh sách sản phẩm |
| `hot-products` | `CACHE_HOT_PRODUCTS` | 10 phút | Homepage hot products |
| `commission-rate` | `CACHE_COMMISSION_RATE` | 6 giờ | Tỉ lệ hoa hồng affiliate |
| `ai-response` | `CACHE_AI_RESPONSE` | 1 giờ | Kết quả trả về từ AI |
| *(default)* | — | 30 phút | Bất kỳ cache name khác |

**Key prefix**: Tất cả key đều có prefix `dealwear:` → trong RedisInsight hiển thị gọn gàng.

### Annotations
- `@Configuration` + `@EnableCaching` — bật Spring Cache
- `@ConditionalOnClass(RedisTemplate.class)` — chỉ kích hoạt khi classpath có Redis

---

## 4. Tích hợp từng Service

### 4.1 auth-service (Port 8082)

**File thay đổi:** `application.properties`

```properties
# REDIS CACHE & TOKEN BLACKLIST
spring.data.redis.host=${SPRING_DATA_REDIS_HOST:localhost}
spring.data.redis.port=${SPRING_DATA_REDIS_PORT:6379}
spring.data.redis.password=${REDIS_PASSWORD:}
spring.data.redis.timeout=5000ms
spring.data.redis.lettuce.pool.max-active=100
spring.data.redis.lettuce.pool.max-idle=50
spring.data.redis.lettuce.pool.min-idle=10
```

**Logic sử dụng:** `TokenBlacklistService.java`
```java
// Key pattern: dealwear:auth-service:blacklist:{token_hash}
// TTL: bằng thời gian hết hạn còn lại của JWT
redisTemplate.opsForValue().set(
    BLACKLIST_PREFIX + token, "blacklisted",
    Duration.ofMillis(expirationTimeInMillis)
);
```

**Docker env:**
```yaml
SPRING_DATA_REDIS_HOST: redis-cache
REDIS_PASSWORD: ${REDIS_PASSWORD:-dealwear2026}
depends_on: redis (service_healthy)
```

---

### 4.2 user-service (Port 8081)

**File thay đổi:** `application.properties` (thêm Redis config tương tự auth-service)

**Logic sử dụng:** `UserService.java`
```java
@Cacheable(value = RedisConfig.CACHE_USER, key = "#id")
public UserDto getUserById(Long id) { ... }

@CacheEvict(value = RedisConfig.CACHE_USER, allEntries = true)
public void deleteUsers(List<Long> ids) { ... }

@CacheEvict(value = RedisConfig.CACHE_USER, key = "#id")
public void deleteUser(Long id) { ... }
```

**Lưu ý:** Dùng `RedisConfig.CACHE_USER` constant thay vì hardcode `"user"` → tránh SonarLint S1192.

---

### 4.3 affiliate-service (Port 8086)

**File thay đổi:** `application.yml`

```yaml
data:
  redis:
    host: ${SPRING_DATA_REDIS_HOST:localhost}
    port: ${SPRING_DATA_REDIS_PORT:6379}
    password: ${REDIS_PASSWORD:}       # MỚI THÊM
    timeout: 5000ms                    # MỚI THÊM
    lettuce:
      pool:
        max-active: 100                # MỚI THÊM
        max-idle: 50
        min-idle: 10
```

**Bug đã fix:** Xóa file `RedisConfig.java` trùng lặp (xem mục 7).

---

### 4.4 ai-service (Port 8087)

**File thay đổi:** `application.yml`

```yaml
data:
  redis:
    host: ${SPRING_DATA_REDIS_HOST:localhost}  # Đổi từ REDIS_HOST
    port: ${SPRING_DATA_REDIS_PORT:6379}       # Đổi từ REDIS_PORT
    password: ${REDIS_PASSWORD:}
    timeout: 5000ms
    lettuce:
      pool:
        max-active: 100
        max-idle: 50
        min-idle: 10
```

**Lưu ý:** Chuẩn hóa env var name từ `REDIS_HOST` → `SPRING_DATA_REDIS_HOST` cho đồng bộ toàn hệ thống.

---

## 5. Gateway Rate Limiting

### Theo yêu cầu từ docs:
- **Security Architecture**: "Cần bổ sung Rate Limiting (Redis) — chặn Brute Force"
- **Scalability Architecture**: "Bảo vệ hệ thống khi 1 triệu users"
- **production_optimization_roadmap**: Phase 1 — Security Hardening

### 5.1 Dependency mới

**File:** `gateway/pom.xml`
```xml
<!-- Redis Reactive — Rate Limiting -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-redis-reactive</artifactId>
</dependency>
```

### 5.2 Redis config trong Gateway

**File:** `gateway/application.properties`
```properties
spring.data.redis.host=${SPRING_DATA_REDIS_HOST:localhost}
spring.data.redis.port=${SPRING_DATA_REDIS_PORT:6379}
spring.data.redis.password=${REDIS_PASSWORD:}
spring.data.redis.timeout=3000ms
```

### 5.3 RequestRateLimiter — Default Filter

```properties
# Áp dụng cho TẤT CẢ routes
spring.cloud.gateway.default-filters[1].name=RequestRateLimiter
spring.cloud.gateway.default-filters[1].args.redis-rate-limiter.replenishRate=10
spring.cloud.gateway.default-filters[1].args.redis-rate-limiter.burstCapacity=20
spring.cloud.gateway.default-filters[1].args.redis-rate-limiter.requestedTokens=1
spring.cloud.gateway.default-filters[1].args.key-resolver=#{@ipKeyResolver}
```

| Tham số | Giá trị | Ý nghĩa |
|---|---|---|
| `replenishRate` | 10 | Mỗi IP được 10 requests/giây (tốc độ nạp lại token) |
| `burstCapacity` | 20 | Cho phép burst ngắn hạn lên 20 requests |
| `requestedTokens` | 1 | Mỗi request tiêu tốn 1 token |

### 5.4 RateLimiterConfig.java — IP Key Resolver

**File:** `gateway/src/main/java/com/dealwear/gateway/config/RateLimiterConfig.java`

```java
@Bean
public KeyResolver ipKeyResolver() {
    // 1. Ưu tiên X-Forwarded-For (khi đi qua proxy/CDN)
    // 2. Fallback về remote address
    // 3. Null-safe với resolveRemoteIp() method
}
```

**Key pattern trong Redis:** `request_rate_limiter.{ip}.tokens` + `request_rate_limiter.{ip}.timestamp`

### 5.5 JWT Secret → Environment Variable

```diff
- jwt.secret=404E635266556A...
+ jwt.secret=${JWT_SECRET:404E635266556A...}
```

---

## 6. SonarLint & Code Quality

### RateLimiterConfig.java

| Rule | Vấn đề | Fix |
|---|---|---|
| **S2259** | `getAddress()` có thể null → NPE | Extract `resolveRemoteIp()` với null check |
| **S1192** | String literal `"X-Forwarded-For"` | Constant `X_FORWARDED_FOR` |
| **S3776** | Lambda complexity cao | Tách logic ra private method |

### RedisConfig.java

| Rule | Vấn đề | Fix |
|---|---|---|
| **S109** | Magic numbers (15, 30, 60...) | Constants `TTL_USER_PROFILE`, `TTL_PRODUCT_DETAIL`... |
| **S1192** | String `"user"`, `"product"` lặp lại | Public constants `CACHE_USER`, `CACHE_PRODUCT`... |
| **S1845** | `new StringRedisSerializer()` tạo 4 lần | Reuse biến `stringSerializer` |
| **S1941** | `HashMap` khi không mutate | `Map.of()` immutable |
| **S1610** | Method quá dài | Extract `buildDefaultCacheConfig()` |

### UserService.java

| Rule | Vấn đề | Fix |
|---|---|---|
| **S1192** | `"user"` hardcode 3 chỗ | `RedisConfig.CACHE_USER` constant |

---

## 7. Bugs đã fix

### Bug 1: Duplicate Bean `redisTemplate`
- **Triệu chứng**: `affiliate-service` crash loop — `BeanDefinitionOverrideException`
- **Nguyên nhân**: Cả `common-lib/RedisConfig.java` và `affiliate-service/RedisConfig.java` đều định nghĩa bean `redisTemplate`
- **Fix**: Xóa `affiliate-service/config/RedisConfig.java`, thêm `@EnableCaching` vào `common-lib`

### Bug 2: Missing import `ConditionalOnClass`
- **Triệu chứng**: Compile error `cannot find symbol: class ConditionalOnClass`
- **Nguyên nhân**: Import bị mất khi edit RedisConfig
- **Fix**: Thêm lại `import org.springframework.boot.autoconfigure.condition.ConditionalOnClass`

### Bug 3: DealHunterService Javadoc syntax
- **Triệu chứng**: `illegal start of type` tại dòng 27
- **Nguyên nhân**: `*/6` trong cron expression đóng Javadoc comment sớm
- **Fix**: Chuyển từ Javadoc (`/** */`) sang line comment (`//`)

---

## 8. Trạng thái hiện tại

```
✅ BUILD SUCCESS — 7/7 modules compile sạch
✅ Docker Compose — 15/15 containers running
```

| Service | Redis Dep | Config | Lettuce Pool | Sử dụng Cache | Docker Env | Status |
|---|:---:|:---:|:---:|---|:---:|:---:|
| **common-lib** | ✅ pom | — | — | `RedisConfig` + `RedisCacheManager` | — | 🟢 |
| **gateway** | ✅ reactive | ✅ props | — | `RequestRateLimiter` | ✅ | 🟢 |
| **auth-service** | ✅ kế thừa | ✅ props | ✅ | `TokenBlacklistService` | ✅ | 🟢 |
| **user-service** | ✅ kế thừa | ✅ props | ✅ | `@Cacheable("user")` | ✅ | 🟢 |
| **affiliate-service** | ✅ pom | ✅ yml | ✅ | Chưa dùng @Cacheable | ✅ | 🟡 |
| **ai-service** | ✅ pom | ✅ yml | ✅ | Placeholder (TODO) | ❌ chưa Docker | 🟡 |
| **product-service** | ✅ kế thừa | ❌ | ❌ | Skeleton — chưa entity | ❌ | 🔴 |
| **notification-service** | ✅ kế thừa | ❌ | ❌ | Chưa dùng | ❌ | 🔴 |

---

## 9. Việc còn lại

### Ưu tiên cao
- [ ] **product-service**: Thêm Redis config khi build entity + `@Cacheable`
- [ ] **notification-service**: Thêm Redis config nếu cần cache
- [ ] **ai-service**: Thêm vào `docker-compose.yml` và build Dockerfile

### Ưu tiên trung bình
- [ ] **affiliate-service**: Thêm `@Cacheable` cho commission rate lookup
- [ ] **RedisInsight**: Thêm container để team monitor Redis keys

### Ưu tiên thấp
- [ ] **Redis Sentinel**: Chuyển sang HA mode khi có doanh thu
- [ ] **Redis Prometheus Exporter**: Đẩy metrics Redis về Grafana
- [ ] **Cache Warming**: Preload hot products khi service khởi động

---

## 📁 Danh sách file đã thay đổi

| # | File | Loại thay đổi |
|---|---|---|
| 1 | `docker-compose.yml` | Sửa — Redis password, maxmemory, env vars cho services |
| 2 | `.env` | Sửa — Thêm `REDIS_PASSWORD` |
| 3 | `common-lib/.../RedisConfig.java` | Viết lại — RedisCacheManager, constants, SonarLint fix |
| 4 | `gateway/pom.xml` | Sửa — Thêm `spring-boot-starter-data-redis-reactive` |
| 5 | `gateway/.../application.properties` | Sửa — Redis config, Rate Limiter, JWT→ENV |
| 6 | `gateway/.../config/RateLimiterConfig.java` | **MỚI** — IP-based KeyResolver |
| 7 | `auth-service/.../application.properties` | Sửa — Redis config + Lettuce pool |
| 8 | `user-service/.../application.properties` | Sửa — Redis config + Lettuce pool |
| 9 | `user-service/.../UserService.java` | Sửa — `RedisConfig.CACHE_USER` constant |
| 10 | `affiliate-service/.../application.yml` | Sửa — Password + Lettuce pool |
| 11 | `affiliate-service/.../RedisConfig.java` | **XÓA** — Duplicate bean |
| 12 | `ai-service/.../application.yml` | Sửa — Chuẩn hóa env var naming |
| 13 | `ai-service/.../DealHunterService.java` | Sửa — Fix Javadoc syntax |
| 14 | `docs/REDIS_IMPLEMENTATION_PLAN.md` | Cập nhật — Trạng thái hoàn thành |

---

> **Commit message gợi ý:**
> ```
> feat(redis): triển khai Redis toàn hệ thống — caching, rate limiting, token blacklist
> 
> - Thêm RedisCacheManager với TTL strategy theo REDIS_IMPLEMENTATION_PLAN
> - Gateway Rate Limiting (RequestRateLimiter + Redis reactive)
> - Bảo mật Redis (requirepass, maxmemory allkeys-lru)
> - Chuẩn hóa Redis config cho auth/user/affiliate/ai services
> - Fix duplicate RedisConfig bean trong affiliate-service
> - SonarLint fixes (S2259, S1192, S109, S1845)
> ```
