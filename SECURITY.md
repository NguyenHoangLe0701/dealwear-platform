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

---

## 🚪 Enterprise API Gateway Security (Edge Layer)

Our **Spring Cloud Gateway** acts as the single entry point and is fortified with enterprise-grade resilience and security patterns:

1. **Global Rate Limiting (Anti-DDoS):** 
   - Powered by Redis, all incoming traffic is strictly limited (e.g., 20 requests/sec with a burst capacity of 40). Specific sensitive routes (like `/login`, `/register`, or `/support/tickets`) have even stricter thresholds (1 request/sec) to prevent brute-force and spam attacks.
2. **Circuit Breaker (Resilience4j):**
   - Implemented across all routes. If a downstream microservice is unresponsive or slow, the Circuit Breaker trips and returns a fast fallback response, preventing cascading failures and thread pool exhaustion.
3. **Zero-Trust Inter-Service Communication:**
   - All internal requests routed from the Gateway to downstream services are injected with a highly secure `INTERNAL_TOKEN`. Downstream services reject any request lacking this token, preventing bypassing the Gateway.
4. **Graceful Shutdown (Zero-Downtime):**
   - Configured with a 30-second timeout (`server.shutdown=graceful`). This ensures no active transactions or API requests are abruptly dropped during server restarts or Kubernetes rolling updates.
5. **CORS & Response Deduplication:**
   - Enforces strict Allowed Origins (`dealwear.vn`) and uses `DedupeResponseHeader` to prevent multiple headers from downstream services that could confuse the browser.

---

## 🧪 End-to-End Security Testing

We continuously validate our security posture using automated API testing tools (Postman & K6). The following reports demonstrate the successful execution of our E2E Security Test Suites.

> 📸 **Postman E2E Security Test Results**
> 
> ![Postman Security Tests](docs/assets/postman-security-tests.jpg)

---

## 🔍 Continuous Code Quality & SAST (SonarCloud)

Our codebase is continuously audited using **SonarCloud** — a cloud-based Static Application Security Testing (SAST) platform. Every commit and Pull Request is automatically scanned as part of our CI/CD pipeline (GitHub Actions) to detect:

| Category | What It Catches |
| :--- | :--- |
| **🐛 Bugs** | Null pointer dereferences, resource leaks, infinite loops, logic errors |
| **🔒 Vulnerabilities** | SQL Injection, XSS, Hardcoded credentials, Insecure deserialization |
| **🧹 Code Smells** | Duplicated code, dead code, overly complex methods, naming violations |
| **📊 Coverage** | Tracks unit test coverage across all microservices |

### Integration Architecture

```text
Developer Push/PR → GitHub Actions CI → Maven Build + Test
                                          ↓
                                   SonarCloud Scanner
                                    (sonar.exclusions configured in root pom.xml)
                                          ↓
                                   Quality Gate Check
                                    ✅ Pass → Merge allowed
                                    ❌ Fail → PR blocked
```

### Configuration

- **Scanner**: Integrated via Maven (`sonar-maven-plugin`) in the root `pom.xml`
- **Exclusions**: Email templates (`.html`, `.mjml`) are excluded from analysis to reduce false positives
- **Scope**: All 7 modules scanned — `common-lib`, `gateway`, `auth-service`, `product-service`, `affiliate-service`, `notification-service`, `admin-server`

> 📸 **SonarCloud Dashboard — Quality Gate Results**
>
> ![SonarCloud Analysis](docs/assets/SonarCloud.png)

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
