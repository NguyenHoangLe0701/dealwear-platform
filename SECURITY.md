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

## 🛡️ End-to-End Affiliate Security & Link Masking Architecture

The **DealWear Platform** implements a multi-layered security and link obfuscation strategy spanning from the **Frontend (React Client)** across the **Spring Cloud Gateway**, downstream **Affiliate Microservices**, to external **E-Commerce Affiliate Networks (Shopee / Lazada)**.

> 📸 **End-to-End Affiliate Security & Link Masking Architecture**
> 
> ![Affiliate Link Security Architecture](docs/assets/Affiliate%20link%20security%20architecture.png)

> 📸 **Sequence Flow: 4-Layer Link Masking & Redirect Sequence**
> 
> ![Affiliate Security Sequence Flow](docs/assets/Affiliate%20Security%20Sequence%20Flow.png)

### 📋 Key Security Architecture Principles:

1. **DOM & Transition Animation Link Masking (Frontend)**: Raw affiliate tracking URLs are never rendered directly inside HTML DOM `<a href>` tags. The 3D Glassmorphic `BuyTransitionOverlay` (1.8s) acts as a visual shield while short-lived HMAC links are requested asynchronously.
2. **DevTools F12 Protection Shield**: Configured with `sourcemap: false` and `esbuild: { drop: ['console', 'debugger'] }` to completely remove `src/` source code trees and debug logs from browser F12 DevTools.
3. **HMAC-SHA256 Signed Short-Lived Links (Backend)**: Generates short-lived 5-minute single-use redirection URLs signed with HMAC-SHA256 based on `productId + exp + clientIp + secret`, eliminating tampering and replay attacks.
4. **Anti-Bot Filtering & Dynamic SubID Injection**: Restricts automated crawler bots via User-Agent inspection, enforces Redis Rate Limiting (15 clicks/min per IP), and injects 64-bit TSID tokens into `sub_id_1` to prevent commission hijacking.

👉 **Read Full Detailed Security Audit & Technical Breakdown**:  
🔗 **[Full Affiliate Security & Source Code Obfuscation Audit (AFFILIATE_SECURITY_AND_SOURCE_MASKING_AUDIT.md)](file:///d:/Workspace/dealwear-platform/docs/AFFILIATE_SECURITY_AND_SOURCE_MASKING_AUDIT.md)**  
🎨 **[Eraser.io Visual Architecture Diagram Syntax (ERASER_IO_SECURITY_ARCHITECTURE_PROMPT.md)](file:///d:/Workspace/dealwear-platform/docs/ERASER_IO_SECURITY_ARCHITECTURE_PROMPT.md)**

---

## 🧪 End-to-End Security Testing

We continuously validate our security posture using automated API testing tools (Postman & K6). The following reports demonstrate the successful execution of our E2E Security Test Suites.

> 📸 **Postman E2E Security Test Results**
> 
> ![Postman Security Tests](docs/assets/postman-security-tests.jpg)

---

## 🔍 Continuous Code Quality & Security Audit (SonarCloud)

We enforce strict **SonarWay Clean Code** and **Security Rating A** standards across all microservices using **SonarCloud** (SAST). Every push and Pull Request undergoes automated static analysis to detect potential security vulnerabilities, bugs, and code smells, ensuring 100% Quality Gate compliance before deployment.

> 📸 **SonarCloud Security Audit & Quality Gate Passed**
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
