# 🛍️ DealWear Platform

<div align="center">

<img src="frontend/my-app/src/assets/logo DW-03.png" alt="DealWear Logo" width="160" />

**A next-generation fashion shopping platform integrated with a powerful Affiliate Marketing system, built on modern Microservices architecture.**

---

[![CI/CD Pipeline](https://img.shields.io/github/actions/workflow/status/NguyenHoangLe0701/dealwear-platform/ci-cd-pipeline.yml?branch=main&style=for-the-badge&logo=githubactions&logoColor=white&label=CI/CD)](https://github.com/NguyenHoangLe0701/dealwear-platform/actions)
[![Last Commit](https://img.shields.io/github/last-commit/NguyenHoangLe0701/dealwear-platform?style=for-the-badge&logo=github)](https://github.com/NguyenHoangLe0701/dealwear-platform/commits/main)
[![Quality Gate](https://img.shields.io/sonar/quality_gate/NguyenHoangLe0701_dealwear-platform?server=https%3A%2F%2Fsonarcloud.io&style=for-the-badge&logo=sonarcloud&logoColor=white)](https://sonarcloud.io/summary/overall?id=NguyenHoangLe0701_dealwear-platform)

![Java 21](https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.4-6DB33F?style=for-the-badge&logo=spring-boot&logoColor=white)
![React 18](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-Stack-DC382D?style=for-the-badge&logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Kubernetes](https://img.shields.io/badge/Kubernetes-ArgoCD-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white)
![Grafana](https://img.shields.io/badge/Grafana-Prometheus-F46800?style=for-the-badge&logo=grafana&logoColor=white)

### 🏗️ High-Level System Architecture

[![DealWear Architecture](docs/assets/architecture.png)](ARCHITECTURE.md)

> 💡 *Click the image above or read the **[System Architecture & Tech Stack Deep-Dive](ARCHITECTURE.md)** to explore the full technical details!*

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

## 🏗️ Tech Stack & Architecture

### Core Technologies:
- **Backend:** Java 21, Spring Boot 3.4, Spring Cloud Gateway
- **Frontend:** React 18, Vite, TailwindCSS
- **Database & Cache:** PostgreSQL, Redis Stack
- **Message Broker:** RabbitMQ (Replaced Kafka for Version 1.0 to optimize VPS resources)
- **DevOps & Observability:** Docker, GitHub Actions, Prometheus, Grafana, SonarQube

> 👉 **[View Detailed System Architecture, Infrastructure Flow & Tech Stack Deep-Dive](ARCHITECTURE.md)**

---

## 📖 API Documentation

The system provides a rich RESTful API ecosystem, automatically documented using **OpenAPI (Swagger)**. All APIs from Microservices are aggregated centrally through the API Gateway, making it easy for Frontend and third-party partners to integrate.

> 📸 **Centralized Swagger UI**
>
> ![Swagger UI](docs/assets/swagger-ui.png)


## ⚙️ DevSecOps Continuous Integration / Deployment (CI/CD)

All source code changes undergo a rigorous **6-stage DevSecOps pipeline** powered by **GitHub Actions**. The pipeline automatically performs **Secret Scanning (Gitleaks)**, compiles and tests both **Backend (Maven)** and **Frontend (ESLint + Vite)** in parallel, builds Docker container images with **Vulnerability Scanning (Trivy)**, deploys to Kubernetes via **GitOps (ArgoCD)**, and sends real-time status notifications to the Dev Team via **Telegram**.

> 📸 **CI/CD Pipeline Flow**
> 
> ![CI/CD Pipeline](docs/assets/CICD.png)

---

## 📊 Monitoring & Observability

The system integrates Cloud-Native Observability through **Prometheus** and **Grafana**, automatically collecting and visualizing health metrics of all Microservices (CPU, RAM, HTTP Requests, JVM Metrics, Rate Limiting) in real-time. It also supports Distributed Tracing via **Zipkin**.

> 📸 **Grafana Monitoring Dashboards**
> 
> *System Infrastructure & API Gateway Monitoring:*
> ![Grafana Dashboard](docs/assets/monitoring-dashboard.png)
>
> *Spring Boot Application Performance Monitoring (APM):*
> ![SpringBoot APM Dashboard](docs/assets/APMDashboard.png)
>
> 📸 **Automated Telegram Alerting**
>
> *Real-time notifications sent directly to the Development Team for:*
>
> - 🔴 **System Outages (InstanceDown):** Immediate alert if any microservice crashes.
> - ⚠️ **Resource Warnings:** Alerts for High CPU (>80%) or High RAM (>85%) usage.
> - 🛒 **Business Events:** New customer contact leads or Affiliate sync errors.
> 
> ![Telegram Alerts](docs/assets/telegram-alerts.png)
>
> 👉 **[View Local Monitoring Configuration Guide](infrastructure/prometheus/LOCAL_MONITORING_GUIDE.md)**
> 👉 **[View Automated Alerting Setup Guide](infrastructure/prometheus/ALERTING_GUIDE.md)**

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
