# 🛡️ DealWear Platform - Security Overview & Policy

At DealWear, we adopt a **"Security-First"** approach. Our microservices architecture incorporates multiple layers of defense to ensure robust protection against common vulnerabilities and cyber threats.

## 🔐 Built-in Security Mechanisms

Our platform is engineered with production-grade security patterns at both the API Gateway and individual Microservice levels.

| Security Feature | Layer | Description | Status |
| :--- | :--- | :--- | :--- |
| **API Gateway Filtering** | Gateway | Centralized traffic inspection blocking malicious requests before they reach backend services. | ✅ Active |
| **Role-Based Access Control (RBAC)** | Gateway & Services | Strict edge-level access control via `JwtRoleForwardingFilter` & `RbacFilter`. | ✅ Active |
| **JWT Token Rotation & Anti-Replay** | Auth Service | Generates token families and marks tokens as revoked. Detects and mitigates replay attacks. | ✅ Active |
| **Inter-Service Security** | Internal Network | `InternalTokenForwardingFilter` ensures services only accept internal authorized traffic. | ✅ Active |
| **CORS & CSRF Protection** | Gateway | `OriginCheckFilter` enforces strict cross-origin resource sharing policies. | ✅ Active |
| **Security Headers (HSTS, CSP)** | Gateway | `SecurityHeadersFilter` injects HTTP strict transport security and XSS protection headers. | ✅ Active |
| **Maintenance Mode Guard** | Gateway | Safely locks down the system during upgrades via `MaintenanceModeFilter`. | ✅ Active |
| **Data Encryption at Rest & Transit** | Infrastructure | SSL/TLS for all external communications. Passwords hashed via BCrypt. | ✅ Active |
| **Continuous Code Quality Audits** | CI/CD | Automated SAST (Static Application Security Testing) via **SonarQube / SonarCloud**. | ✅ Active |

> 📸 **SonarQube Security Rating Report**
> 
> ![SonarQube Security Rating](docs/assets/SonarCloud.png)

---

## 🧪 End-to-End Security Testing

We continuously validate our security posture using automated API testing tools (Postman & K6). The following reports demonstrate the successful execution of our E2E Security Test Suites.

> 📸 **Postman E2E Security Test Results**
> 
> *(Please insert your Postman test result screenshots here)*
> 
> ![Postman Security Tests](docs/assets/postman-security-tests.png)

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
