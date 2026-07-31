# 🛍️ DealWear Platform: Comprehensive E-Commerce & Affiliate System

<div align="center">

[![CI/CD Pipeline](https://img.shields.io/github/actions/workflow/status/NguyenHoangLe0701/dealwear-platform/ci-cd-pipeline.yml?branch=main&style=for-the-badge&logo=github)](https://github.com/NguyenHoangLe0701/dealwear-platform/actions)
[![Last Commit](https://img.shields.io/github/last-commit/NguyenHoangLe0701/dealwear-platform?style=for-the-badge&logo=github)](https://github.com/NguyenHoangLe0701/dealwear-platform/commits/main)

![Java 21](https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=java&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.4-6DB33F?style=for-the-badge&logo=spring-boot&logoColor=white)
![React 18](https://img.shields.io/badge/React-18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Microservices](https://img.shields.io/badge/Architecture-Microservices-0052CC?style=for-the-badge)

*A next-generation fashion shopping platform integrated with a powerful Affiliate Marketing system, built on a modern Microservices architecture, optimizing scalability, performance, and user experience.*

</div>

---

## 📑 Table of Contents
- [🌟 About The Project](#-about-the-project)
- [✨ Key Features](#-key-features)
- [🤝 Partner Shops](#-partner-shops)
- [🏗️ Tech Stack](#️-tech-stack)
- [📖 API Documentation](#-api-documentation)
- [⚙️ Continuous Integration / Deployment (CI/CD)](#️-continuous-integration--deployment-cicd)
- [📊 Monitoring & Observability](#-monitoring--observability)
- [🤖 n8n Automation](#-n8n-automation)
- [📂 Project Structure](#-project-structure)
- [🚀 Quick Start](#-quick-start)

---

## 🌟 About The Project

DealWear is not just an ordinary E-Commerce platform, but a comprehensive ecosystem connecting sellers, buyers, and Affiliate Marketers.

> 📸 **Current Affiliate Product UI**
> 
> ![Affiliate Product Interface](docs/assets/shopaffilate.png)

## ✨ Key Features

- **Multi-channel Authentication:** Secure login integration via Google/Facebook (OAuth2) and internal accounts (2-Layer Security JWT + RBAC).
- **Affiliate Ecosystem:** Automatic generation of Affiliate Links (Tracking links), order tracking, and automated commission calculation for Publishers.
- **Products & Promotions:** Specialized fashion inventory management (Vintage, Archive), supporting Flash Sales and exclusive Vouchers.
- **Real-time Notifications:** Low-latency notification system via Email (SMTP) and Webhooks (Asynchronous via Kafka/Redis).
- **Data Ingestion:** Automated n8n bots scrape fashion trends from Instagram to synchronize with our big data warehouse.

## 🤝 Partner Shops

The DealWear ecosystem is constantly expanding with high-quality partners. One of our current strategic partner stores:

- **Shop Name:** aphiau_garments (Aphiau gallery)
- **Address:** 313 Hoang Sa, Tan Dinh, District 1, Ho Chi Minh City
- **Category:** Archive Fashion, Vintage, Buy - Sell - Rent - Trading

![Aphiau Garments - DealWear Partner](docs/assets/shopdoitac.png)

## 🏗️ Tech Stack

The project utilizes an advanced **Microservices** architecture, decoupling business domains, ensuring the system is highly durable, easy to upgrade, and maintainable.

> 📸 **System Architecture Diagram (High-level)**
>
> ![DealWear Architecture](docs/assets/architecture.png)
>
> 📸 **Microservices & Infrastructure Flow (Detailed)**
>
> ![DealWear Infrastructure](docs/assets/infrastructure.png)
>
> > [!NOTE]
> > **🔥 Version 1.0 Production Optimization (VPS Friendly):**
> > Although **Apache Kafka** is depicted in the initial architectural designs above, it has been **removed** in the current Production deployment (Version 1.0). 
> > 
> > *Why?* To drastically optimize RAM usage on standard VPS environments (saving ~1GB+ RAM). We have successfully migrated all asynchronous event streaming and retry mechanisms to **RabbitMQ** and **Redis Pub/Sub**, ensuring a lightweight yet highly reliable MVP launch!

### 🚀 Backend (Java Ecosystem)
- ![Java](https://img.shields.io/badge/java-%23ED8B00.svg?style=flat-square&logo=openjdk&logoColor=white) ![Spring Boot](https://img.shields.io/badge/spring_boot-%236DB33F.svg?style=flat-square&logo=springboot&logoColor=white): Core foundation, robust, secure, and high-performance.
- ![Spring Cloud](https://img.shields.io/badge/Spring_Cloud-6DB33F?style=flat-square&logo=spring&logoColor=white): Acts as the API Gateway, managing routing, authentication, and load balancing.
- ![PostgreSQL](https://img.shields.io/badge/postgresql-4169e1?style=flat-square&logo=postgresql&logoColor=white) ![MySQL](https://img.shields.io/badge/mysql-%2300f.svg?style=flat-square&logo=mysql&logoColor=white): Secure relational database management, ensuring ACID compliance.
- ![Redis](https://img.shields.io/badge/redis-%23DD0031.svg?style=flat-square&logo=redis&logoColor=white): High-speed data caching (Hot Deals, User Sessions).
- ![Apache Kafka](https://img.shields.io/badge/Apache%20Kafka-(Removed_in_v1.0)-000?style=flat-square&logo=apachekafka) ![RabbitMQ](https://img.shields.io/badge/Rabbitmq-FF6600?style=flat-square&logo=rabbitmq&logoColor=white): RabbitMQ is used as the primary Message Broker for asynchronous event-driven processing (Kafka was removed to optimize VPS resources).

### 🎨 Frontend (Modern Web)
- ![React](https://img.shields.io/badge/react-%2320232a.svg?style=flat-square&logo=react&logoColor=%2361DAFB) ![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=flat-square&logo=vite&logoColor=white): Optimizes development speed and delivers a smooth User Experience (UX).
- ![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=flat-square&logo=tailwind-css&logoColor=white): Utility-first CSS framework for building flexible and modern UI.

### ☁️ DevOps & Infrastructure
- ![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=flat-square&logo=docker&logoColor=white) ![Kubernetes](https://img.shields.io/badge/kubernetes-%23326ce5.svg?style=flat-square&logo=kubernetes&logoColor=white): Container packaging and orchestration in a Cloud environment, ensuring High Availability.
- ![GitHub Actions](https://img.shields.io/badge/github%20actions-%232671E5.svg?style=flat-square&logo=githubactions&logoColor=white): Automated CI/CD pipelines (Build, Test, Push Image).
- ![SonarQube](https://img.shields.io/badge/SonarQube-black?style=flat-square&logo=sonarqube&logoColor=4E9BCD): Source code quality inspection (SAST) and security vulnerability scanning.

---

## 📖 API Documentation

The system provides a rich RESTful API ecosystem, automatically documented using **OpenAPI (Swagger)**. All APIs from Microservices are aggregated centrally through the API Gateway, making it easy for Frontend and third-party partners to integrate.

> 📸 **Centralized Swagger UI**
>
> ![Swagger UI](docs/assets/swagger-ui.png)


## ⚙️ Continuous Integration / Deployment (CI/CD)

All source code changes undergo rigorous checks via automated pipelines using **GitHub Actions**. The system automatically Builds, Tests, generates SonarQube analysis reports, and deploys to staging/production environments.

> 📸 **CI/CD Pipeline Flow**
> 
> ![CI/CD Pipeline](docs/assets/CICD.png)

---

## 📊 Monitoring & Observability

The system integrates Cloud-Native Observability through **Prometheus** and **Grafana**, automatically collecting and visualizing health metrics of all Microservices (CPU, RAM, HTTP Requests, JVM Metrics, Rate Limiting) in real-time. It also supports Distributed Tracing via **Zipkin**.

> 📸 **Grafana Monitoring Dashboard**
> 
> ![Grafana Dashboard](docs/assets/monitoring-dashboard.png)
>
> 👉 **[View Local Monitoring Configuration Guide](infrastructure/prometheus/LOCAL_MONITORING_GUIDE.md)**

---

## 🤖 n8n Automation

The project integrates a Workflow Automation system via **n8n** to automatically scrape data, images, and fashion trends from **Instagram**, process/clean it, and ingest it into the Database periodically.

> 📸 **n8n Workflow**
> 
> ![n8n Workflow](docs/assets/n8n.png)
>
> 👉 **[View n8n Architecture Details](docs/N8N_AUTOMATION.md)**

---

## 📂 Project Structure

The project is organized using a **Monorepo** pattern to easily manage the entire software lifecycle:

```text
dealwear-platform/
├── common-lib/             # Shared libraries (DTOs, Utils, Exceptions, Kafka Events)
├── gateway/                # API Gateway (Single entry point for Clients)
├── service/                # Independent Microservices:
│   ├── auth-service/       # Authentication & Authorization Management
│   ├── product-service/    # Products, Categories & Promotions Management
│   ├── affiliate-service/  # Affiliate Marketing Business Logic
│   ├── notification-service/ # Notifications (Email, In-app)
│   └── admin-server/       # Spring Boot Admin for monitoring service health
├── frontend/my-app/        # User interface source code (React/Vite)
├── infrastructure/         # DevOps Infrastructure (Docker, Kubernetes manifests)
├── docs/                   # System Design, Security, and Architecture Documentation
├── .github/workflows/      # CI/CD Pipeline configurations (GitHub Actions)
└── pom.xml                 # Root Maven POM for centralized dependency management
```

---

## 🚀 Quick Start

### 1. Build The Project (Backend)
Requires Maven and Java 21 to be installed. From the root directory, run:
```bash
mvn clean install -DskipTests
```

### 2. Run with Docker Compose (Local Environment)
Ensure Docker Desktop is installed. Start all Databases, Kafka, Redis, and Services:
```bash
docker-compose up --build -d
```

### 3. Run Frontend
```bash
cd frontend/my-app
npm install
npm run dev
```

### 4. Deploy to Kubernetes (K8s)
Ensure you have a K8s Cluster (Minikube / Docker Desktop / EKS). Run the following commands to deploy the entire system:
```bash
kubectl apply -f infrastructure/k8s/config/
kubectl apply -f infrastructure/k8s/infra/
kubectl apply -f infrastructure/k8s/gateway/
kubectl apply -f infrastructure/k8s/affiliate-service/
```

> 📸 **Microservices running on Kubernetes**
> 
> ![Kubernetes Pods](docs/assets/k8s-pods.png)

---
*Developed by the DealWear Team - Architecting the next-generation shopping platform!* 💎
