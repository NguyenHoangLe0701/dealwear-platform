# 🏗️ DealWear System Architecture

This document provides a deep dive into the architectural decisions, infrastructure flow, and technology stack powering the DealWear E-Commerce & Affiliate platform. 

For a quick overview of the project, please refer to the [README.md](README.md). For security policies, refer to [SECURITY.md](SECURITY.md).

---

## 1. High-Level Architecture Overview

DealWear is built using a modern, loosely-coupled **Microservices Architecture**. This design ensures fault isolation, independent scaling of business domains, and high availability.

> 📸 **System Architecture Diagram**
>
> ![DealWear Architecture](docs/assets/architecture.png)

The system is logically divided into several layers:
1. **Client Layer:** React/Vite Single Page Application (SPA) communicating over HTTPS.
2. **Edge / API Gateway Layer:** Nginx acts as a reverse proxy, SSL terminator, and static asset server. Requests are then routed to **Spring Cloud Gateway**, which handles JWT verification, rate limiting, and dynamic routing to downstream microservices.
3. **Microservices Layer:** Independent Spring Boot applications (Auth, Product, Affiliate, Notification) handling specific bounded contexts.
4. **Data & Cache Layer:** PostgreSQL (with isolated schemas per service) for persistent storage and Redis Stack for distributed caching.
5. **Event Streaming Layer:** RabbitMQ handles asynchronous communication between services (e.g., triggering notifications upon affiliate order completion).

---

## 2. Infrastructure Flow (Detailed)

> 📸 **Microservices & Infrastructure Flow**
>
> ![DealWear Infrastructure](docs/assets/infrastructure.png)

### 🚀 Production Optimization (Version 1.0)
> [!NOTE]
> **🔥 Why RabbitMQ instead of Kafka?**
>
> Although **Apache Kafka** is depicted in the initial architectural designs above, it has been **removed** in the current Production deployment (Version 1.0). 
> 
> *Why?* To drastically optimize RAM usage on standard VPS environments (saving ~1GB+ RAM). We have successfully migrated all asynchronous event streaming, webhooks, and retry mechanisms to **RabbitMQ** and **Redis Pub/Sub**. This aligns with our Minimum Viable Product (MVP) strategy, ensuring a lightweight yet highly reliable production launch without sacrificing message durability.

---

## 3. Technology Stack Deep-Dive

### ☕ Backend (Java Ecosystem)
- **Java 21 & Spring Boot 3.4**: The core foundation providing a robust, secure, and high-performance environment. Features like Virtual Threads (Project Loom) are heavily utilized to handle high concurrency with minimal RAM overhead.
- **Spring Cloud Gateway**: Acts as the single entry point. Centralizes cross-cutting concerns like pre-authentication and API routing.
- **PostgreSQL**: Chosen for strict ACID compliance and relational integrity. Each microservice connects to its own isolated logical schema (Database-per-service pattern) to prevent tight coupling.
- **Redis Stack**: Used for high-speed data caching (e.g., Hot Deals, JWT Token Blacklisting, Rate Limit counters).
- **RabbitMQ**: The backbone for Event-Driven Architecture, enabling decoupled microservices to react to domain events asynchronously.

### 🎨 Frontend (Modern Web)
- **React 18 & Vite**: Optimizes development speed (HMR) and delivers a smooth, native-like User Experience (UX).
- **TailwindCSS**: Utility-first CSS framework allowing rapid UI iteration without bloating stylesheets.

### ☁️ DevOps, Observability & Infrastructure
- **Docker & Docker Compose**: Used for packaging applications into standardized units and deploying them effortlessly across environments. (Kubernetes manifests are available in `/infrastructure/k8s` for future enterprise scaling).
- **GitHub Actions**: Automated CI/CD pipelines (Build, Test, Push Image) ensuring only passing code reaches production.
- **Prometheus & Grafana**: Cloud-Native Observability stack. Automatically collects and visualizes health metrics (CPU, RAM, HTTP Requests, JVM Metrics) in real-time.
- **SonarQube**: Integrated Static Application Security Testing (SAST) to maintain high code quality standards.

---

## 4. Third-Party Integrations

- **n8n Automation Engine**: A workflow automation tool used to automatically scrape data, images, and fashion trends from Instagram, process/clean it, and ingest it into the Database periodically.
- **Shopee Open API / Webhooks**: Real-time integration to receive affiliate order status updates (secured via HMAC-SHA256 signature verification).
