# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-07-31

### Added
- **Microservices Architecture**: Auth Service, Product Service, Affiliate Service, Notification Service, API Gateway.
- **Frontend**: React 18 + Vite SPA with TailwindCSS.
- **Authentication**: Google OAuth2 login with JWT + RBAC (2-layer security).
- **Affiliate Ecosystem**: Automatic affiliate link generation, order tracking, and commission calculation.
- **Real-time Notifications**: Email (SMTP) and Webhook notifications via RabbitMQ.
- **Data Ingestion**: n8n bot for scraping Instagram fashion trends.
- **Observability**: Prometheus + Grafana monitoring dashboards with JVM, HTTP, and Rate Limiting metrics.
- **CI/CD**: GitHub Actions pipeline with automated build, test, SonarQube analysis, and Docker deployment.
- **Security**: Non-root Docker containers, Nginx reverse proxy with rate limiting, security headers, and SSL termination.
- **Infrastructure**: Docker Compose production setup, Kubernetes manifests, Redis caching.

### Security
- Implemented `SECURITY.md` with responsible disclosure policy.
- All Docker images run as non-root user `dealwear`.
- Nginx hardened with XSS, Clickjacking, and MIME sniffing protection headers.
