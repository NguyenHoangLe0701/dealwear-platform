# DealWear — API & Load Testing Suite (Postman, Newman & k6)

Automated API, Security, Data-Driven, E2E, and Load Testing suite for the **DealWear Platform** microservices architecture.

## Test Suite Overview (89 Automated API Test Cases)

| Collection | Scope | Test Cases |
| :--- | :--- | :---: |
| `01-auth-service.json` | Auth & User APIs (Login, Register, JWT, RBAC, Captcha, Rate Limiting, Brute-Force Lockout, Blacklist) | **16** |
| `02-product-service.json` | Partner Shops, Search, AI Endpoints (Recommend/Chat/Copywriter), Admin Moderation | **32** |
| `03-affiliate-service.json` | Affiliate Products, Tracking Links, Shopee Webhook Logging & Reconciliation | **16** |
| `04-notification-service.json` | User Notifications & Event Triggers | **15** |
| `05-e2e-workflows.json` | End-to-End Business Flow (Register → Login → Shop → Product → Moderation → Affiliate → Notification) | **10** |
| **Total** | **4 Microservices + E2E Suite** | **89** |

## Execution Evidence & Quality Gates

### 1. Postman Collection Runner — E2E & Security Suite (`10/10 Passed`)
- **Suite:** `05 - E2E Workflows (Production Ready)` | **Environment:** `DealWear - Local Development`
- **Result:** **10/10 Passed (100%)**, **0 Failed**, **0 Errors** | **Duration:** `7.73s` | **Avg. Response Time:** `664ms`
- **Auth Security Coverage (sidebar):** Weak Password (BVA), SQL Injection, Missing Token, Rate Limit (`429`), Missing CSRF Token, Account Lockout (Brute Force), Tampered JWT Signature, Access After Logout (Redis Blacklist).

![Postman E2E & Security Test Results](../docs/assets/postman-security-tests.jpg)

### 2. Centralized API Documentation (Swagger / OpenAPI)
All microservice endpoints are aggregated centrally via the API Gateway for contract verification and API testing.

![Centralized Swagger UI](../docs/assets/swagger-ui.png)

### 3. DevSecOps CI/CD Pipeline & Static Quality Gate (SonarQube Cloud)
- **6-Stage GitHub Actions Pipeline:** Secret Scanning (**Gitleaks**), Backend Build & JUnit 5 Tests (**Maven/H2**), Frontend Lint & Build (**ESLint + Vite**), Static Analysis (**SonarCloud**), Container Vulnerability Scan (**Trivy**), and GitOps Deployment (**ArgoCD** + Telegram alerts).
- **SonarQube Cloud (`main` branch):** **Quality Gate Passed** — **0 Vulnerabilities**, **Security Rating: A** (both New Code and Overall Code).

![CI/CD Pipeline Flow](../docs/assets/CICD.png)

![SonarCloud Security Rating A](../docs/assets/SonarCloud.png)

## Additional Test Assets
- **Environment:** `00-environment/DealWear_Environment.postman_environment.json`
- **Data-Driven CSV:** `test-data/users_invalid.csv` (invalid credential datasets for negative testing)
- **Load Test (k6):** `load-testing/k6-load-test.js` (50 concurrent users, target SLA: `p(95) < 500ms`, error rate `< 1%`)

## Quick Start

### Run with Newman (CLI)
```bash
npm install -g newman

# Run individual service suite
newman run postman/01-auth-service.json -e postman/00-environment/DealWear_Environment.postman_environment.json

# Run full E2E workflow
newman run postman/05-e2e-workflows.json -e postman/00-environment/DealWear_Environment.postman_environment.json
```

### Run Load Test with k6
```bash
k6 run postman/load-testing/k6-load-test.js
```

## Related Reports
- [API Testing Report](../docs/testing/API_TESTING_REPORT_PRODUCTION.md)
- [Security Audit Report](../docs/security/SECURITY_AUDIT_REPORT.md)
