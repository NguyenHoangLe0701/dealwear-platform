# DealWear — API & Load Testing Suite (Postman, Newman & k6)

Automated API, Security, Data-Driven, E2E, and Load Testing suite for the **DealWear Platform** microservices architecture.

## Test Suite Overview (89 Automated API Test Cases)

| Collection | Scope | Test Cases |
| :--- | :--- | :---: |
| `01-auth-service.json` | Auth & User APIs (Login, Register, JWT, RBAC, Captcha, Rate Limiting) | **16** |
| `02-product-service.json` | Partner Shops, Search, AI Endpoints (Recommend/Chat/Copywriter), Admin Moderation | **32** |
| `03-affiliate-service.json` | Affiliate Products, Tracking Links, Shopee Webhook Logging & Reconciliation | **16** |
| `04-notification-service.json` | User Notifications & Event Triggers | **15** |
| `05-e2e-workflows.json` | End-to-End Business Flow (Register → Login → Shop → Product → Moderation → Affiliate) | **10** |
| **Total** | **4 Microservices + E2E Suite** | **89** |

## Additional Test Assets
- **Environment:** `00-environment/DealWear_Environment.postman_environment.json`
- **Data-Driven CSV:** `test-data/users_invalid.csv` (invalid credential datasets for negative testing)
- **Load Test (k6):** `load-testing/k6-load-test.js` (50 concurrent users, target SLA: `p(95) < 500ms`, error rate `< 1%`)

## Coverage Highlights
- **Automated JavaScript Assertions:** HTTP status validation (`200`, `201`, `400`, `401`, `403`, `429`), JSON structure checks, response time `< 500ms`, and dynamic JWT/ID variable chaining.
- **Test Design Techniques:** Boundary Value Analysis (BVA), Equivalence Partitioning, Negative Testing, and Data-Driven CSV execution.
- **Security Checks (OWASP):** SQL Injection (SQLi), Cross-Site Scripting (XSS), RBAC enforcement, and Redis Rate Limiting (`429 Too Many Requests`).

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

