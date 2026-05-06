# 🏭 DealWear Platform — Production Optimization Roadmap

> **Audit Date**: 2026-05-03  
> **Scope**: Full-stack analysis (Backend + Frontend + DevOps + Security + Observability)  
> **Methodology**: Code-level inspection across all modules

---

## 📊 Executive Summary — Current State

```mermaid
pie title System Completion by Layer
    "Infrastructure (85%)" : 85
    "Auth & Security (75%)" : 75
    "Business Services (40%)" : 40
    "Observability (15%)" : 15
    "CI/CD (25%)" : 25
    "Frontend (65%)" : 65
```

| Layer | Hoàn thành | Đánh giá |
|-------|-----------|----------|
| **Infrastructure** (Gateway, Eureka, Config Server) | 🟢 85% | Solid foundation — multi-stage Docker, Eureka discovery, Config repo |
| **Auth & Security** | 🟡 75% | JWT + OAuth2 done, thiếu rate limiting, JWT secret rotation |
| **Business Services** | 🟠 40% | auth/user/affiliate mature, **product-service gần rỗng**, notification basic |
| **Observability** (Logs/Metrics/Traces) | 🔴 15% | Prometheus config có nhưng chưa deploy, 0 traces, log chưa structured |
| **CI/CD Pipeline** | 🔴 25% | Chỉ build, chưa test/deploy/quality gate |
| **Frontend** | 🟡 65% | React + Vite, Axios interceptor tốt, thiếu error boundary + PWA |

> [!IMPORTANT]
> **Overall Production Readiness: ~50%** — Kiến trúc nền tảng rất tốt nhưng còn nhiều gap quan trọng cần lấp trước khi release.

---

## 🔬 Chi Tiết Phân Tích Từng Module

### 1. 🛡️ Security & Authentication

| Item | Status | Chi tiết |
|------|--------|----------|
| JWT Authentication | ✅ Done | HMAC-SHA, HttpOnly Cookie, 15min access / 7 ngày refresh |
| OAuth2 (Google, Facebook) | ✅ Done | SecurityConfig + CustomOAuth2UserService |
| Password Hashing | ✅ Done | BCrypt |
| CORS Single-Source | ✅ Done | Gateway only, service-level disabled |
| JWT Role Forwarding | ✅ Done | Gateway → X-User-Id, X-User-Email, X-User-Role headers |
| **JWT Secret Hardcoded** | ❌ Critical | `jwt.secret` nằm trực tiếp trong application.properties |
| **Rate Limiting** | ❌ Missing | Không có rate limiter ở Gateway → dễ bị brute-force |
| **HTTPS/SSL** | ❌ Missing | Chưa có SSL termination config |
| **Security Headers** | ❌ Missing | Thiếu CSP, X-Frame-Options, HSTS headers |
| **Input Sanitization** | ⚠️ Partial | Có `@Valid` nhưng chưa có XSS filter |

> [!CAUTION]
> **`.env` chứa credentials thực (DB password, Google Client Secret, Gemini API Key) và đang trong git.** Cần rotate ngay lập tức nếu repo public.

### 2. 🗄️ Database & Data Layer

| Item | Status | Chi tiết |
|------|--------|----------|
| Flyway Migrations | ✅ Done | Mỗi service có schema riêng (V1, V2) |
| HikariCP Tuning | ✅ Done | 5 connections/service, leak detection 60s |
| `ddl-auto=none` | ✅ Done | Hibernate không tự sửa schema |
| `open-in-view=false` | ✅ Done | Tránh lazy loading anti-pattern |
| **Connection Pool Monitoring** | ❌ Missing | Không expose HikariCP metrics |
| **Database Index Audit** | ⚠️ Partial | user-service có V2 index, product/auth chưa có |
| **Read Replica Strategy** | ❌ Missing | Single DB endpoint cho cả read/write |
| **Supabase RLS** | ⚠️ Unknown | Cần audit Row Level Security policies |

### 3. 📡 API Gateway

| Item | Status | Chi tiết |
|------|--------|----------|
| Spring Cloud Gateway | ✅ Done | Reactive, Eureka-backed routing |
| Circuit Breaker | ⚠️ Dependency only | `resilience4j` trong pom.xml nhưng **chưa config fallbacks** |
| JWT Role Forwarding Filter | ✅ Done | Global filter inject user context |
| OpenAPI/Swagger | ✅ Done | springdoc-openapi-webflux |
| **Rate Limiting** | ❌ Missing | Cần `RequestRateLimiter` filter + Redis backend |
| **Request/Response Logging** | ❌ Missing | Không trace được request flow |
| **Retry Policies** | ❌ Missing | Không có retry cho downstream failures |
| **Timeout Config** | ❌ Missing | Không có global/per-route timeout |

### 4. 💼 Business Services Deep-Dive

#### auth-service (Port 8082) — 🟢 Mature
- ✅ Full package structure: controller, service, entity, dto, mapper, security, oauth, scheduler
- ✅ TokenCleanupScheduler: tự động dọn expired tokens
- ✅ OAuth2 success handler
- ⚠️ Thiếu: account lockout, login attempt tracking, password policy enforcement

#### user-service (Port 8081) — 🟡 Good
- ✅ Full CRUD: controller, service, entity, dto, mapper, repository
- ✅ AdminRoleInterceptor: gateway-forwarded role check
- ⚠️ Thiếu: profile image upload, email verification, soft delete

#### affiliate-service (Port 8086) — 🟡 Good  
- ✅ Full business logic, webhook logging, Redis integration
- ✅ Shopee affiliate webhook handler
- ⚠️ Thiếu: commission calculation, payout tracking, analytics dashboard API

#### product-service (Port 8085) — 🔴 Skeleton Only
- ❌ Chỉ có `HealthCheckController` + `ProductServiceApplication`
- ❌ Không có entity, service, repository, dto
- ❌ Cần xây dựng: Product CRUD, Category, Brand, Search, Image upload

#### notification-service (Port 8084) — 🟡 Functional
- ✅ Gemini AI integration, Shopee crawler
- ✅ ShopeeEventWatcher, ShopeeDealWatcher schedulers
- ⚠️ Thiếu: WebSocket real-time, email templates, push notification

### 5. 📊 Observability Stack

| Item | Status | Chi tiết |
|------|--------|----------|
| **Actuator Endpoints** | ✅ Done | health, info exposed trên mọi service |
| **Prometheus Config** | ⚠️ File only | `prometheus.yml` tồn tại nhưng chỉ scrape 2/8 services |
| **Micrometer Registry** | ❌ Missing | Không có `micrometer-registry-prometheus` dependency |
| **Grafana Dashboards** | ❌ Missing | Không có dashboard definitions |
| **Distributed Tracing** | ❌ Missing | Không có Zipkin/Jaeger/OpenTelemetry |
| **Structured Logging** | ❌ Missing | Log plain text, không JSON format |
| **Log Aggregation** | ❌ Missing | Không có ELK/Loki stack |
| **Health Check Depth** | ⚠️ Partial | Actuator health có nhưng thiếu custom health indicators |

### 6. 🔄 CI/CD Pipeline

| Item | Status | Chi tiết |
|------|--------|----------|
| GitHub Actions Build | ✅ Done | Backend (Maven) + Frontend (npm) build |
| **Unit Tests in CI** | ❌ Missing | `-DskipTests` trong cả CI lẫn Dockerfile |
| **Integration Tests** | ❌ Missing | Không có test containers |
| **Code Quality Gate** | ❌ Missing | SonarCloud config từng có nhưng không active |
| **Docker Image Push** | ❌ Missing | Build nhưng không push to registry |
| **Staging Deploy** | ❌ Missing | Không có staging environment |
| **Rollback Strategy** | ❌ Missing | Không có versioned deployments |

### 7. 🎨 Frontend Architecture

| Item | Status | Chi tiết |
|------|--------|----------|
| React 18 + Vite | ✅ Done | Modern stack |
| Axios + Token Refresh | ✅ Done | Robust interceptor với queue mechanism |
| Context API State | ✅ Done | Auth, Campaign, Product, Theme contexts |
| Routing | ✅ Done | Admin, Auth, Product, Public, User pages |
| **Error Boundaries** | ❌ Missing | App crash = white screen |
| **Loading States** | ⚠️ Partial | Không consistent across pages |
| **PWA Support** | ❌ Missing | Không có service worker |
| **Bundle Analysis** | ❌ Missing | Không biết bundle size |
| **E2E Tests** | ❌ Missing | Không có Cypress/Playwright |

---

## 🚀 Lộ Trình Tối Ưu — 4 Phases

### Phase 1: 🔒 Security Hardening (Làm ngay — 1-2 ngày)

> [!WARNING]
> Đây là những thứ **PHẢI fix trước khi deploy production**, không bàn cãi.

#### 1.1 JWT Secret → Environment Variable
```diff
# auth-service/application.properties
- jwt.secret=bXktc2VjcmV0LWtleS13aGljaC1zaG91bGQtYmUtYXQtbGVhc3QtMzItYnl0ZXM=
+ jwt.secret=${JWT_SECRET}
```
```diff
# gateway application.properties (cùng pattern)
- jwt.secret=...
+ jwt.secret=${JWT_SECRET}
```

#### 1.2 Rate Limiting tại Gateway
```xml
<!-- gateway/pom.xml — thêm dependency -->
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-redis-reactive</artifactId>
</dependency>
```
```yaml
# gateway application.yml — thêm rate limiter filter
spring:
  cloud:
    gateway:
      default-filters:
        - name: RequestRateLimiter
          args:
            redis-rate-limiter.replenishRate: 10
            redis-rate-limiter.burstCapacity: 20
            redis-rate-limiter.requestedTokens: 1
```

#### 1.3 Security Headers tại Gateway
```java
// gateway/filter/SecurityHeadersFilter.java
@Component
public class SecurityHeadersFilter implements GlobalFilter, Ordered {
    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        exchange.getResponse().getHeaders().add("X-Content-Type-Options", "nosniff");
        exchange.getResponse().getHeaders().add("X-Frame-Options", "DENY");
        exchange.getResponse().getHeaders().add("X-XSS-Protection", "1; mode=block");
        exchange.getResponse().getHeaders().add("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
        return chain.filter(exchange);
    }
    @Override public int getOrder() { return 0; }
}
```

#### 1.4 `.env` Security Audit
- [ ] Rotate tất cả credentials hiện tại (DB password, Google Client Secret)
- [ ] Đảm bảo `.env` có trong `.gitignore`
- [ ] Setup environment variables trên hosting platform (Render/Vercel)

---

### Phase 2: 🔭 Observability Stack (3-5 ngày)

#### 2.1 Micrometer + Prometheus Metrics

Thêm dependency vào **tất cả services** (qua parent POM hoặc common-lib):

```xml
<!-- Root pom.xml dependencyManagement -->
<dependency>
    <groupId>io.micrometer</groupId>
    <artifactId>micrometer-registry-prometheus</artifactId>
</dependency>
```

Expose prometheus endpoint trong mỗi service:
```properties
# Thêm vào mỗi service application.properties
management.endpoints.web.exposure.include=health,info,prometheus,metrics
management.metrics.export.prometheus.enabled=true
management.metrics.tags.application=${spring.application.name}
```

#### 2.2 Cập nhật Prometheus Config
```yaml
# infrastructure/monitoring/prometheus/prometheus.yml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'gateway'
    metrics_path: '/actuator/prometheus'
    static_configs:
      - targets: ['gateway:8080']
  - job_name: 'auth-service'
    metrics_path: '/api/actuator/prometheus'
    static_configs:
      - targets: ['auth-service:8082']
  - job_name: 'user-service'
    metrics_path: '/api/actuator/prometheus'
    static_configs:
      - targets: ['user-service:8081']
  - job_name: 'product-service'
    metrics_path: '/api/actuator/prometheus'
    static_configs:
      - targets: ['product-service:8085']
  - job_name: 'affiliate-service'
    metrics_path: '/api/actuator/prometheus'
    static_configs:
      - targets: ['affiliate-service:8086']
  - job_name: 'notification-service'
    metrics_path: '/actuator/prometheus'
    static_configs:
      - targets: ['notification-service:8084']
```

#### 2.3 Structured Logging (JSON format)

```xml
<!-- Root pom.xml — thêm Logstash encoder -->
<dependency>
    <groupId>net.logstash.logback</groupId>
    <artifactId>logstash-logback-encoder</artifactId>
    <version>7.4</version>
</dependency>
```

```xml
<!-- logback-spring.xml cho mỗi service -->
<configuration>
    <springProfile name="prod">
        <appender name="JSON" class="ch.qos.logback.core.ConsoleAppender">
            <encoder class="net.logstash.logback.encoder.LogstashEncoder">
                <customFields>{"service":"${SERVICE_NAME}"}</customFields>
            </encoder>
        </appender>
        <root level="INFO"><appender-ref ref="JSON"/></root>
    </springProfile>
    <springProfile name="!prod">
        <appender name="CONSOLE" class="ch.qos.logback.core.ConsoleAppender">
            <encoder><pattern>%d{HH:mm:ss.SSS} [%thread] %-5level %logger{36} - %msg%n</pattern></encoder>
        </appender>
        <root level="DEBUG"><appender-ref ref="CONSOLE"/></root>
    </springProfile>
</configuration>
```

#### 2.4 Distributed Tracing (Micrometer Tracing + Zipkin)
```xml
<!-- Root pom.xml dependencyManagement -->
<dependency>
    <groupId>io.micrometer</groupId>
    <artifactId>micrometer-tracing-bridge-brave</artifactId>
</dependency>
<dependency>
    <groupId>io.zipkin.reporter2</groupId>
    <artifactId>zipkin-reporter-brave</artifactId>
</dependency>
```
```properties
management.tracing.sampling.probability=1.0
management.zipkin.tracing.endpoint=http://zipkin:9411/api/v2/spans
```

#### 2.5 Docker Compose — Monitoring Stack
```yaml
# Thêm vào docker-compose.yml
  prometheus:
    image: prom/prometheus:latest
    container_name: dealwear-prometheus
    ports: ["9090:9090"]
    volumes:
      - ./infrastructure/monitoring/prometheus/prometheus.yml:/etc/prometheus/prometheus.yml
    deploy:
      resources:
        limits:
          memory: 256M

  grafana:
    image: grafana/grafana:latest
    container_name: dealwear-grafana
    ports: ["3000:3000"]
    environment:
      GF_SECURITY_ADMIN_PASSWORD: admin
    deploy:
      resources:
        limits:
          memory: 256M

  zipkin:
    image: openzipkin/zipkin:latest
    container_name: dealwear-zipkin
    ports: ["9411:9411"]
    deploy:
      resources:
        limits:
          memory: 256M
```

---

### Phase 3: 🏗️ Resilience & Performance (1 tuần)

#### 3.1 Circuit Breaker Configuration
```yaml
# gateway application.yml
resilience4j:
  circuitbreaker:
    configs:
      default:
        slidingWindowSize: 10
        failureRateThreshold: 50
        waitDurationInOpenState: 10000
        permittedNumberOfCallsInHalfOpenState: 3
    instances:
      auth-service:
        baseConfig: default
      user-service:
        baseConfig: default
      product-service:
        baseConfig: default
  timelimiter:
    configs:
      default:
        timeoutDuration: 5s
```

#### 3.2 Gateway Timeout & Retry
```yaml
spring:
  cloud:
    gateway:
      httpclient:
        connect-timeout: 3000
        response-timeout: 5s
      default-filters:
        - name: Retry
          args:
            retries: 3
            methods: GET
            backoff:
              firstBackoff: 100ms
              maxBackoff: 500ms
              factor: 2
```

#### 3.3 Redis Caching cho Hot Paths
```java
// product-service hoặc user-service
@Configuration
@EnableCaching
public class CacheConfig {
    @Bean
    public RedisCacheManager cacheManager(RedisConnectionFactory factory) {
        RedisCacheConfiguration config = RedisCacheConfiguration.defaultCacheConfig()
            .entryTtl(Duration.ofMinutes(15))
            .serializeValuesWith(
                RedisSerializationContext.SerializationPair.fromSerializer(
                    new GenericJackson2JsonRedisSerializer()));
        return RedisCacheManager.builder(factory).cacheDefaults(config).build();
    }
}
```

#### 3.4 Spring Profiles (dev/staging/prod)
```properties
# application-prod.properties (mỗi service)
logging.level.root=WARN
logging.level.com.dealwear=INFO
spring.jpa.show-sql=false
management.endpoints.web.exposure.include=health,prometheus
```

---

### Phase 4: 🚀 CI/CD & Quality Gate (1-2 tuần)

#### 4.1 Enhanced CI Pipeline
```yaml
# .github/workflows/ci-cd-pipeline.yml
name: DealWear Platform CI/CD

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  backend-test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:15-alpine
        env:
          POSTGRES_DB: test_db
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test
        ports: ['5432:5432']
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          java-version: '21'
          distribution: 'temurin'
          cache: maven
      - name: Run Tests
        run: mvn verify -Dspring.profiles.active=test
        env:
          DB_URL: jdbc:postgresql://localhost:5432/test_db
          DB_USERNAME: test
          DB_PASSWORD: test
          JWT_SECRET: ${{ secrets.JWT_SECRET }}

  frontend-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
          cache-dependency-path: frontend/my-app/package-lock.json
      - run: cd frontend/my-app && npm ci
      - run: cd frontend/my-app && npm run build
      # - run: cd frontend/my-app && npx vitest run  # Khi có tests

  docker-build:
    needs: [backend-test, frontend-test]
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: docker/setup-buildx-action@v3
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - name: Build and Push Gateway
        uses: docker/build-push-action@v5
        with:
          context: .
          file: gateway/Dockerfile
          push: true
          tags: ghcr.io/${{ github.repository }}/gateway:${{ github.sha }}
          cache-from: type=gha
          cache-to: type=gha,mode=max
```

#### 4.2 Frontend Error Boundary
```jsx
// frontend/my-app/src/components/ErrorBoundary.jsx
import { Component } from 'react';

export class ErrorBoundary extends Component {
  state = { hasError: false, error: null };
  
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  
  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info);
    // TODO: Send to error tracking service (Sentry)
  }
  
  render() {
    if (this.state.hasError) {
      return (
        <div className="error-fallback">
          <h2>Đã xảy ra lỗi</h2>
          <button onClick={() => window.location.reload()}>Tải lại trang</button>
        </div>
      );
    }
    return this.props.children;
  }
}
```

---

## 📋 Action Matrix — Ưu Tiên Tổng Hợp

| # | Task | Effort | Impact | Risk nếu bỏ qua | Phase |
|---|------|--------|--------|------------------|-------|
| 1 | JWT Secret → ENV | 🟢 15min | 🔴 Critical | Bảo mật bị phá vỡ | P1 |
| 2 | Rotate .env credentials | 🟢 30min | 🔴 Critical | Data breach | P1 |
| 3 | Security Headers Filter | 🟢 1h | 🔴 High | XSS, clickjacking | P1 |
| 4 | Rate Limiting (Gateway) | 🟡 4h | 🔴 High | DDoS, brute-force | P1 |
| 5 | Micrometer + Prometheus | 🟡 4h | 🟡 High | Blind ops, no metrics | P2 |
| 6 | Structured JSON Logging | 🟡 3h | 🟡 High | Impossible debugging | P2 |
| 7 | Distributed Tracing | 🟡 4h | 🟡 Medium | Can't trace cross-service | P2 |
| 8 | Circuit Breaker config | 🟡 3h | 🟡 High | Cascading failures | P3 |
| 9 | Gateway Timeout/Retry | 🟢 1h | 🟡 High | Hung requests | P3 |
| 10 | Spring Profiles setup | 🟡 3h | 🟡 Medium | Dev logs in production | P3 |
| 11 | Redis Caching | 🟡 4h | 🟡 Medium | High DB load | P3 |
| 12 | CI Test Pipeline | 🟡 4h | 🟡 High | Bugs reach production | P4 |
| 13 | Docker Push to Registry | 🟡 3h | 🟡 High | Manual deploys | P4 |
| 14 | Frontend Error Boundary | 🟢 1h | 🟡 Medium | White screen crashes | P4 |
| 15 | Product Service Build-out | 🔴 2 weeks | 🔴 Critical | Core feature missing | Ongoing |

---

## 🏛️ Target Architecture

```mermaid
graph TB
    subgraph "Edge Layer"
        CDN["CDN (Vercel)"]
        WAF["WAF & Rate Limit"]
    end

    subgraph "API Gateway"
        GW["Spring Cloud Gateway"]
        JWT_F["JWT Filter"]
        SEC_H["Security Headers"]
        RL["Rate Limiter + Redis"]
        CB["Circuit Breaker"]
    end

    subgraph "Service Mesh"
        EUR["Eureka Discovery"]
        CFG["Config Server"]
    end

    subgraph "Business Services"
        AUTH["Auth Service"]
        USER["User Service"]
        PROD["Product Service"]
        AFF["Affiliate Service"]
        NOTIF["Notification Service"]
    end

    subgraph "Data Layer"
        PG["PostgreSQL (Supabase)"]
        RD["Redis Cache"]
    end

    subgraph "Observability"
        PROM["Prometheus"]
        GRAF["Grafana"]
        ZIP["Zipkin Tracing"]
        LOG["Structured Logs"]
    end

    CDN --> WAF --> GW
    GW --> JWT_F --> SEC_H --> RL --> CB
    CB --> AUTH & USER & PROD & AFF & NOTIF
    AUTH & USER & PROD & AFF --> PG
    AFF --> RD
    GW --> RL
    RL --> RD
    AUTH & USER & PROD & AFF & NOTIF --> EUR
    EUR --> CFG
    AUTH & USER & PROD & AFF & NOTIF --> PROM
    PROM --> GRAF
    AUTH & USER & PROD & AFF & NOTIF --> ZIP
    AUTH & USER & PROD & AFF & NOTIF --> LOG
```

---

## 🎯 Những Gì Có Thể Tích Hợp Ngay (< 1 ngày)

> [!TIP]
> Đây là danh sách **quick wins** — mỗi task có thể hoàn thành trong 1-4 giờ và mang lại giá trị production ngay lập tức.

1. **JWT Secret → Environment Variable** (15 phút)
2. **Security Headers Filter tại Gateway** (1 giờ)
3. **Gateway Timeout Config** (30 phút)  
4. **`logback-spring.xml` cho prod profile** (1 giờ)
5. **Actuator Prometheus endpoint** (1 giờ — chỉ thêm dependency + config)
6. **Frontend Error Boundary** (1 giờ)
7. **`.gitignore` audit cho `.env`** (15 phút)
8. **Spring profiles (dev/prod)** (2 giờ — tạo application-prod.properties cho mỗi service)

**Tổng effort cho quick wins: ~8 giờ = 1 ngày làm việc**

---

> Bạn muốn tôi bắt tay vào implement Phase nào trước? Tôi recommend bắt đầu từ **Phase 1 (Security Hardening)** vì đây là non-negotiable cho production.
