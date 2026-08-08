# 🛡️ DealWear Platform - Security Overview & Policy

At DealWear, we adopt a **"Security-First"** approach. Our microservices architecture incorporates multiple layers of defense to ensure robust protection against common vulnerabilities and cyber threats.

## 🔐 Built-in Security Mechanisms

Our platform is engineered with production-grade security patterns at both the API Gateway and individual Microservice levels.

| # | Security Feature | Status | Implementation Details |
| :--- | :--- | :--- | :--- |
| **1** | **API Gateway Filtering & Rate Limiting** | ✅ 100% Active | Redis + Nginx + Gateway (`RateLimitFilter.java`, `RateLimiterConfig.java`). |
| **2** | **Role-Based Access Control (RBAC)** | ✅ 100% Active | Strict edge-level access control via `JwtRoleForwardingFilter` & `RbacFilter.java`. |
| **3** | **JWT Token Rotation & Anti-Replay** | ✅ 100% Active | Generates token families and marks tokens as revoked. Mitigates replay attacks. |
| **4** | **SQL Injection Protection** | ✅ 100% Secure | Parameterized Query everywhere (Spring Data JPA / Hibernate). |
| **5** | **Network Isolation & Firewall** | ✅ 100% Active | Docker Bridge Network + Gateway. Enterprise-grade port hardening. |
| **6** | **CORS & CSRF Protection** | ✅ 100% Active | `OriginCheckFilter.java` enforces strict origins. Stateless architecture prevents CSRF. |
| **7** | **XSS & Security Headers** | ✅ 100% Active | CSP + React escape. HSTS, X-Frame-Options injected via `SecurityHeadersFilter.java`. |
| **8** | **Input Validation** | ✅ 100% Active | 2-Layer: Frontend (`validators.js`) + Backend (`@Valid`, `@NotNull`). |
| **9** | **Audit Logging** | ✅ 100% Active | Centralized logging via `AuditLogAspect.java`. |
| **10** | **Password Hashing** | ✅ 100% Active | BCrypt Hashing Algorithm with Work Factor = 10. |
| **11** | **Database Schema Isolation** | ✅ 100% Active | 5 Schemas: `auth`, `product`, `affiliate`, `notification`, `instagram`. |
| **12** | **Continuous Code Quality Audits** | ✅ 100% Active | Automated SAST testing via **SonarQube / SonarCloud**. |
| **13** | **Global Exception Sanitization** | ✅ 100% Active | Custom `@Order(-2)` `GlobalErrorWebExceptionHandler.java` prevents stack trace leaks. |
| **14** | **Maintenance Mode Locking** | ✅ 100% Active | Redis-backed `MaintenanceModeFilter.java` with admin IP whitelist. |
| **15** | **Edge-Level Actuator Protection** | ✅ 100% Active | Nginx strictly blocks `/actuator/**` probes from the internet, ensuring only internal metrics scraping is allowed. |
| **16** | **Anti-User Enumeration** | ✅ 100% Active | Generic responses on OTP/Forgot-password flows prevent account harvesting. |
| **17** | **Brute-Force Lockout** | ✅ 100% Active | 5 failed login attempts trigger 15-minute Redis account lockout. |
| **18** | **Circuit Breaker & Bulkhead** | ✅ 100% Active | Resilience4j protections (`@CircuitBreaker`, `@Bulkhead`) on third-party APIs. |
| **19** | **Anti-IP Spoofing (Header Stripping)** | ✅ 100% Active | Strict `forward-headers-strategy` enforcement drops forged `CF-Connecting-IP`/`X-Forwarded-For` headers, preventing Rate Limit bypasses. |
| **20** | **Data Encryption at Rest** | ✅ 100% Active | **AES-256-GCM** encryption secures highly sensitive PII and authentication data (e.g., MFA secrets) before storing in DB. |

---

## 🚪 Enterprise API Gateway Security (Edge Layer)

Our **Spring Cloud Gateway** acts as the single entry point and is fortified with enterprise-grade resilience and security patterns:

1. **Global Rate Limiting (Anti-DDoS):** 
   - Powered by Redis, all incoming traffic is strictly limited (e.g., 20 requests/sec with a burst capacity of 40). Specific sensitive routes (like `/login`, `/register`, or `/support/tickets`) have even stricter thresholds (1 request/sec) to prevent brute-force and spam attacks. Utilizes Spring's strict Forwarded Headers extraction to prevent Rate Limit bypass via IP Spoofing (e.g., dropping fake `CF-Connecting-IP` headers).
2. **Circuit Breaker (Resilience4j):**
   - Implemented across all routes. If a downstream microservice is unresponsive or slow, the Circuit Breaker trips and returns a fast fallback response, preventing cascading failures and thread pool exhaustion.
3. **Zero-Trust Inter-Service Communication:**
   - All internal requests routed from the Gateway to downstream services are injected with a highly secure `INTERNAL_TOKEN`. Downstream services reject any request lacking this token, preventing bypassing the Gateway. The Gateway explicitly overwrites any incoming `X-Internal-Token` from external clients, effectively preventing token forgery attacks from the public internet.
4. **Graceful Shutdown (Zero-Downtime):**
   - Configured with a 30-second timeout (`server.shutdown=graceful`). This ensures no active transactions or API requests are abruptly dropped during server restarts or Kubernetes rolling updates.
5. **CORS & Response Deduplication:**
   - Enforces strict Allowed Origins (`dealwear.vn`) and uses `DedupeResponseHeader` to prevent multiple headers from downstream services that could confuse the browser.

---

## 🔍 Continuous Code Quality & Security Audit (SonarCloud)

We enforce strict **SonarWay Clean Code** and **Security Rating A** standards across all microservices using **SonarCloud** (SAST). Every push and Pull Request undergoes automated static analysis to detect potential security vulnerabilities, bugs, and code smells, ensuring 100% Quality Gate compliance before deployment.

> 📸 **SonarCloud Security Audit & Quality Gate Passed**
> 
> ![SonarCloud Analysis](docs/assets/SonarCloud.png)

---

## 🧪 End-to-End Security Testing

We continuously validate our security posture using automated API testing tools (Postman & K6). The following reports demonstrate the successful execution of our E2E Security Test Suites.

> 📸 **Postman E2E Security Test Results**
> 
> ![Postman Security Tests](docs/assets/postman-security-tests.jpg)

---

## 🛡️ End-to-End Affiliate Security & Link Masking Architecture

The **DealWear Platform** implements a multi-layered security and link obfuscation strategy spanning from the **Frontend (React Client)** across the **Spring Cloud Gateway**, downstream **Affiliate Microservices**, to external **E-Commerce Affiliate Networks (Shopee / Lazada)**.

> 📸 **End-to-End Affiliate Security & Link Masking Architecture**
> 
> ![Affiliate Link Security Architecture](docs/assets/Affiliate%20link%20security%20architecture.png)

### 📋 Key Security Architecture Principles

| # | Layer | Security Mechanism | Protection & Implementation Details |
| :--- | :--- | :--- | :--- |
| **1** | **Frontend (FE)** | **DOM & Transition Animation Masking** | Prevents raw tracking URLs inside HTML `<a href>`. Uses 3D Glassmorphic overlay as a visual shield during async link generation. |
| **2** | **Frontend (FE)** | **DevTools F12 Obfuscation Shield** | Removes source maps (`sourcemap: false`) and strips debug logs to conceal frontend logic from browser F12 DevTools. |
| **3** | **Backend (BE)** | **HMAC-SHA256 Signed Links** | Generates 5-minute single-use redirection URLs signed with HMAC-SHA256 (`productId + exp + clientIp + secret`), stopping link tampering. |
| **4** | **Backend (BE)** | **Dynamic SubID Injection via TSID** | Injects 64-bit Time-Sorted Unique Identifiers into `sub_id_1` for 100% accurate commission tracking and hijacking prevention. |
| **5** | **Backend (BE)** | **Anti-Bot & Anti-Crawler Engine** | Detects and blocks automated web crawlers (Python/Scrapy/Wget/Curl), protecting server resources and preventing fake clicks. |
| **6** | **Backend (BE)** | **Redis Rate-Limiting Protection** | Restricts traffic to a maximum of 15 clicks/min per IP on affiliate routes, preventing DDoS and click fraud. |
| **7** | **Backend (BE)** | **Referer & Origin Anti-Hijacking** | Strictly validates incoming `Referer` headers, ensuring redirection originates exclusively from authorized domains (`dealwear.vn`). |
| **8** | **Backend (BE)** | **Async Security Audit Logging** | Asynchronously records click events (`logClickAsync`), guaranteeing ultra-fast redirection response (< 10ms) without blocking user UX. |

---

## 🐞 Reporting a Vulnerability

If you discover a security vulnerability within the DealWear platform, please do **NOT** open a public issue on GitHub. Exposing vulnerabilities publicly before they are patched puts our users at risk.

Instead, please report the vulnerability privately by sending an email to:
👉 **[nguyenhoangle070105@gmail.com](mailto:nguyenhoangle070105@gmail.com)**

### What to include in your report:
- A detailed description of the vulnerability.
- Steps to reproduce the issue (including any payload or specific configurations).
- The potential impact (e.g., Data exposure, Remote Code Execution, XSS).

### Our Response Process:
1. **Acknowledgement**: We will acknowledge receipt of your vulnerability report within 48 hours.
2. **Triage**: We will investigate and verify the vulnerability. 
3. **Patching**: If confirmed, we will develop a patch and schedule an update.
4. **Disclosure**: After the patch is deployed and verified, we will publicly acknowledge your responsible disclosure.

### Out of Scope
- Denial of Service (DoS) attacks at the network layer.
- Spam or Social Engineering techniques (e.g., phishing).
- Vulnerabilities that require physical access to a user's device.

Thank you for helping keep the DealWear platform secure!
