# 🛍️ DealWear Platform: Hệ Thống E-Commerce & Affiliate Toàn Diện

<div align="center">

[![CI/CD Pipeline](https://img.shields.io/github/actions/workflow/status/NguyenHoangLe0701/dealwear-platform/ci-cd-pipeline.yml?branch=main&style=for-the-badge&logo=github)](https://github.com/NguyenHoangLe0701/dealwear-platform/actions)
[![Last Commit](https://img.shields.io/github/last-commit/NguyenHoangLe0701/dealwear-platform?style=for-the-badge&logo=github)](https://github.com/NguyenHoangLe0701/dealwear-platform/commits/main)

![Java 21](https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=java&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.4-6DB33F?style=for-the-badge&logo=spring-boot&logoColor=white)
![React 18](https://img.shields.io/badge/React-18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Microservices](https://img.shields.io/badge/Architecture-Microservices-0052CC?style=for-the-badge)

*Nền tảng mua sắm thời trang thế hệ mới tích hợp hệ thống Affiliate Marketing mạnh mẽ, được xây dựng trên kiến trúc Microservices hiện đại, tối ưu khả năng mở rộng, hiệu năng và trải nghiệm người dùng.*

</div>

---

## 📑 Mục Lục (Table of Contents)
- [🌟 Giới Thiệu (About The Project)](#-giới-thiệu-about-the-project)
- [✨ Tính Năng Nổi Bật (Key Features)](#-tính-năng-nổi-bật-key-features)
- [🤝 Đối Tác Hợp Tác (Partner Shops)](#-đối-tác-hợp-tác-partner-shops)
- [🏗️ Kiến trúc & Công nghệ (Tech Stack)](#️-kiến-trúc--công-nghệ-tech-stack)
- [📖 Tài liệu API (API Documentation)](#-tài-liệu-api-api-documentation)
- [⚙️ Quy Trình CI/CD (Continuous Integration / Deployment)](#️-quy-trình-cicd-continuous-integration--deployment)
- [📊 Giám Sát Hệ Thống (Monitoring & Observability)](#-giám-sát-hệ-thống-monitoring--observability)
- [🤖 Tự Động Hóa Thu Thập Dữ Liệu (n8n Automation)](#-tự-động-hóa-thu-thập-dữ-liệu-n8n-automation)
- [📂 Cấu Trúc Dự Án (Project Structure)](#-cấu-trúc-dự-án-project-structure)
- [🚀 Hướng Dẫn Cài Đặt (Quick Start)](#-hướng-dẫn-cài-đặt-quick-start)

---

## 🌟 Giới Thiệu (About The Project)

DealWear không chỉ là một nền tảng E-Commerce thông thường mà còn là một hệ sinh thái kết nối người bán, người mua và các nhà tiếp thị liên kết (Affiliate Marketers).

> 📸 **Giao diện Sản phẩm Affiliate hiện tại (Product UI)**
> 
> ![Giao diện Sản phẩm Affiliate](docs/assets/shopaffilate.png)

## ✨ Tính Năng Nổi Bật (Key Features)

- **Xác Thực Đa Kênh:** Tích hợp đăng nhập an toàn qua Google/Facebook (OAuth2) và tài khoản nội bộ (Bảo mật 2 lớp JWT + RBAC).
- **Hệ Sinh Thái Affiliate:** Tự động sinh Link Tiếp thị liên kết (Tracking link), theo dõi đơn hàng và tính toán hoa hồng tự động cho Publisher.
- **Sản Phẩm & Khuyến Mãi:** Quản lý kho hàng thời trang chuyên sâu (Vintage, Archive), hỗ trợ Flash Sale và Voucher độc quyền.
- **Thông Báo Tức Thì:** Hệ thống bắn thông báo qua Email (SMTP) và Webhook với độ trễ thấp (Asynchronous qua Kafka/Redis).
- **Thu Thập Dữ Liệu:** Hệ thống Bot n8n tự động cào (scrape) xu hướng thời trang từ Instagram để đồng bộ kho dữ liệu lớn.

## 🤝 Đối Tác Hợp Tác (Partner Shops)

Hệ sinh thái DealWear không ngừng mở rộng với các đối tác chất lượng. Một trong những cửa hàng đối tác chiến lược hiện tại:

- **Tên Shop:** aphiau_garments (Aphiau gallery)
- **Địa chỉ:** 313 Hoàng Sa, Tân Định, Quận 1, TP. Hồ Chí Minh
- **Ngành hàng:** Thời trang Archive, Vintage, Buy - Sell - Rent - Trading

![Aphiau Garments - Đối tác DealWear](docs/assets/shopdoitac.png)

## 🏗️ Kiến trúc & Công nghệ (Tech Stack)

Dự án sử dụng kiến trúc **Microservices** tiên tiến, chia tách các domain nghiệp vụ độc lập, giúp hệ thống bền bỉ, dễ dàng nâng cấp và bảo trì.

> 📸 **Sơ đồ Kiến trúc Hệ thống (System Architecture Diagram)**
>
> ![DealWear Architecture](docs/assets/architecture.png)

### 🚀 Backend (Java Ecosystem)
- ![Java](https://img.shields.io/badge/java-%23ED8B00.svg?style=flat-square&logo=openjdk&logoColor=white) ![Spring Boot](https://img.shields.io/badge/spring_boot-%236DB33F.svg?style=flat-square&logo=springboot&logoColor=white): Nền tảng cốt lõi, mạnh mẽ, bảo mật và hiệu suất cao.
- ![Spring Cloud](https://img.shields.io/badge/Spring_Cloud-6DB33F?style=flat-square&logo=spring&logoColor=white): Đóng vai trò API Gateway, quản lý định tuyến, xác thực và cân bằng tải.
- ![PostgreSQL](https://img.shields.io/badge/postgresql-4169e1?style=flat-square&logo=postgresql&logoColor=white) ![MySQL](https://img.shields.io/badge/mysql-%2300f.svg?style=flat-square&logo=mysql&logoColor=white): Quản lý dữ liệu quan hệ an toàn, đảm bảo ACID.
- ![Redis](https://img.shields.io/badge/redis-%23DD0031.svg?style=flat-square&logo=redis&logoColor=white): Caching dữ liệu tốc độ cao (danh sách Hot Deals, User Session).
- ![Apache Kafka](https://img.shields.io/badge/Apache%20Kafka-000?style=flat-square&logo=apachekafka) ![RabbitMQ](https://img.shields.io/badge/Rabbitmq-FF6600?style=flat-square&logo=rabbitmq&logoColor=white): Hệ thống Message Broker xử lý sự kiện bất đồng bộ.

### 🎨 Frontend (Modern Web)
- ![React](https://img.shields.io/badge/react-%2320232a.svg?style=flat-square&logo=react&logoColor=%2361DAFB) ![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=flat-square&logo=vite&logoColor=white): Tối ưu tốc độ phát triển và mang lại trải nghiệm người dùng (UX) mượt mà.
- ![TailwindCSS](https://img.shields.io/badge/tailwindcss-%2338B2AC.svg?style=flat-square&logo=tailwind-css&logoColor=white): Utility-first CSS framework giúp xây dựng UI linh hoạt, giao diện hiện đại.

### ☁️ DevOps & Infrastructure
- ![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=flat-square&logo=docker&logoColor=white) ![Kubernetes](https://img.shields.io/badge/kubernetes-%23326ce5.svg?style=flat-square&logo=kubernetes&logoColor=white): Đóng gói và điều phối container trên Môi trường Cloud, đảm bảo tính sẵn sàng cao (High Availability).
- ![GitHub Actions](https://img.shields.io/badge/github%20actions-%232671E5.svg?style=flat-square&logo=githubactions&logoColor=white): Triển khai luồng CI/CD (Build, Test, Push Image) tự động hóa.
- ![SonarQube](https://img.shields.io/badge/SonarQube-black?style=flat-square&logo=sonarqube&logoColor=4E9BCD): Kiểm định chất lượng mã nguồn (SAST) và rà soát lỗi bảo mật.

---

## 📖 Tài liệu API (API Documentation)

Hệ thống cung cấp hệ sinh thái API RESTful phong phú, được tài liệu hóa tự động bằng **OpenAPI (Swagger)**. Tất cả API của các Microservices được tổng hợp tập trung qua API Gateway giúp Frontend và các đối tác bên thứ ba dễ dàng tích hợp.

> 📸 **Giao diện Swagger UI tập trung**
>
> ![Swagger UI](docs/assets/swagger-ui.png)


## ⚙️ Quy Trình CI/CD (Continuous Integration / Deployment)

Mọi thay đổi mã nguồn đều được kiểm tra khắt khe qua Pipeline tự động hóa bằng **GitHub Actions**. Hệ thống tự động Build, Test, gửi báo cáo phân tích SonarQube và triển khai (Deploy) lên môi trường staging/production.

> 📸 **Sơ đồ / Hình ảnh luồng CI/CD Pipeline**
> 
> ![CI/CD Pipeline](docs/assets/CICD.png)

---

## 📊 Giám Sát Hệ Thống (Monitoring & Observability)

Hệ thống được tích hợp cơ chế giám sát (Cloud-Native Observability) thông qua **Prometheus** và **Grafana**, tự động thu thập và trực quan hóa các chỉ số sức khỏe của toàn bộ Microservices (CPU, RAM, HTTP Requests, JVM Metrics, Rate Limiting) theo thời gian thực. Hệ thống cũng hỗ trợ theo dõi dấu vết API (Distributed Tracing) qua **Zipkin**.

> 📸 **Dashboard Giám sát Hệ thống (Grafana/Prometheus)**
> 
> ![Grafana Dashboard](docs/assets/monitoring-dashboard.png)
>
> 👉 **[Xem Hướng dẫn Cấu hình Giám sát tại Local (Local Monitoring Guide)](infrastructure/prometheus/LOCAL_MONITORING_GUIDE.md)**

---

## 🤖 Tự Động Hóa Thu Thập Dữ Liệu (n8n Automation)

Dự án tích hợp hệ thống luồng tự động (Workflow Automation) thông qua **n8n** để tự động cào (scrape) dữ liệu, hình ảnh và xu hướng thời trang từ **Instagram**, xử lý làm sạch và đẩy (ingest) vào Database định kỳ.

> 📸 **Luồng Tự Động Hóa (n8n Workflow)**
> 
> ![n8n Workflow](docs/assets/n8n-workflow.png)
>
> 👉 **[Chi tiết Kiến trúc n8n](docs/N8N_AUTOMATION.md)**

---

## 📂 Cấu Trúc Dự Án (Project Structure)

Dự án được tổ chức theo mô hình **Monorepo** để dễ dàng quản lý toàn bộ vòng đời phần mềm:

```text
dealwear-platform/
├── common-lib/             # Thư viện dùng chung (DTOs, Utils, Exceptions, Kafka Events)
├── gateway/                # API Gateway (Cổng giao tiếp duy nhất cho Client)
├── service/                # Các Microservices độc lập:
│   ├── auth-service/       # Quản lý Xác thực & Phân quyền
│   ├── product-service/    # Quản lý Sản phẩm, Danh mục, Khuyến mãi
│   ├── affiliate-service/  # Xử lý nghiệp vụ Tiếp thị liên kết (Affiliate)
│   ├── notification-service/ # Gửi thông báo (Email, In-app)
│   └── admin-server/       # Spring Boot Admin để giám sát tình trạng các service
├── frontend/my-app/        # Source code giao diện người dùng (React/Vite)
├── infrastructure/         # Hạ tầng DevOps (Docker, Kubernetes manifests)
├── docs/                   # Tài liệu thiết kế hệ thống, Security, Architecture
├── .github/workflows/      # Cấu hình CI/CD Pipeline (GitHub Actions)
└── pom.xml                 # Maven Root POM quản lý thư viện tập trung
```

---

## 🚀 Hướng Dẫn Cài Đặt (Quick Start)

### 1. Build Dự Án (Backend)
Yêu cầu hệ thống đã cài đặt Maven và Java 21. Từ thư mục gốc, chạy lệnh:
```bash
mvn clean install -DskipTests
```

### 2. Khởi Chạy Bằng Docker Compose (Môi trường Local)
Đảm bảo bạn đã cài Docker Desktop. Khởi động toàn bộ Database, Kafka, Redis và các Services:
```bash
docker-compose up --build -d
```

### 3. Khởi Chạy Frontend
```bash
cd frontend/my-app
npm install
npm run dev
```

### 4. Triển Khai Lên Kubernetes (K8s)
Đảm bảo bạn đã có Cluster K8s (Minikube / Docker Desktop / EKS). Chạy các lệnh sau để triển khai toàn bộ hệ thống:
```bash
kubectl apply -f infrastructure/k8s/config/
kubectl apply -f infrastructure/k8s/infra/
kubectl apply -f infrastructure/k8s/gateway/
kubectl apply -f infrastructure/k8s/affiliate-service/
```

> 📸 **Hệ thống Microservices đang chạy trên Kubernetes**
> 
> ![Kubernetes Pods](docs/assets/k8s-pods.png)

---
*Phát triển bởi đội ngũ DealWear - Kiến tạo nền tảng mua sắm thời đại mới!* 💎
