# 🛍️ DealWear Platform: Hệ Thống E-Commerce & Affiliate Toàn Diện

<div align="center">

[![Build Status](https://github.com/NguyenHoangLe0701/dealwear-platform/actions/workflows/maven.yml/badge.svg)](https://github.com/NguyenHoangLe0701/dealwear-platform/actions)
[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=NguyenHoangLe0701_dealwear-platform&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=NguyenHoangLe0701_dealwear-platform)
[![Vulnerabilities](https://sonarcloud.io/api/project_badges/measure?project=NguyenHoangLe0701_dealwear-platform&metric=vulnerabilities)](https://sonarcloud.io/summary/new_code?id=NguyenHoangLe0701_dealwear-platform)
[![Bugs](https://sonarcloud.io/api/project_badges/measure?project=NguyenHoangLe0701_dealwear-platform&metric=bugs)](https://sonarcloud.io/summary/new_code?id=NguyenHoangLe0701_dealwear-platform)

*Nền tảng mua sắm thời trang thế hệ mới tích hợp hệ thống Affiliate Marketing mạnh mẽ, được xây dựng trên kiến trúc Microservices hiện đại, tối ưu khả năng mở rộng, hiệu năng và trải nghiệm người dùng.*

</div>

---

## 🌟 Giới Thiệu (About The Project)

DealWear không chỉ là một nền tảng E-Commerce thông thường mà còn là một hệ sinh thái kết nối người bán, người mua và các nhà tiếp thị liên kết (Affiliate Marketers).

> 📸 **Giao diện Sản phẩm Affiliate hiện tại (Product UI)**
> 
> ![Giao diện Sản phẩm Affiliate](docs/assets/shopaffilate.png)

## 🤝 Đối Tác Hợp Tác (Partner Shops)

Hệ sinh thái DealWear không ngừng mở rộng với các đối tác chất lượng. Một trong những cửa hàng đối tác chiến lược hiện tại:

- **Tên Shop:** aphiau_garments (Aphiau gallery)
- **Địa chỉ:** 313 Hoàng Sa, Tân Định, Quận 1, TP. Hồ Chí Minh
- **Ngành hàng:** Thời trang Archive, Vintage, Buy - Sell - Rent - Trading

![Aphiau Garments - Đối tác DealWear](docs/assets/shopdoitac.png)

## 🏗️ Kiến trúc & Công nghệ (Tech Stack)

Dự án sử dụng kiến trúc **Microservices** tiên tiến, chia tách các domain nghiệp vụ độc lập, giúp hệ thống bền bỉ, dễ dàng nâng cấp và bảo trì.

### 🚀 Backend (Java Ecosystem)
- **Java 21 & Spring Boot 3.4.x**: Nền tảng cốt lõi, mạnh mẽ, bảo mật và hiệu suất cao.
- **Spring Cloud Gateway**: Đóng vai trò API Gateway, quản lý định tuyến, xác thực và cân bằng tải.
- **Spring Data JPA & PostgreSQL/MySQL**: Quản lý dữ liệu quan hệ an toàn, đảm bảo ACID.
- **Redis**: Caching dữ liệu tốc độ cao (danh sách Hot Deals, User Session).
- **Apache Kafka & RabbitMQ**: Hệ thống Message Broker xử lý sự kiện bất đồng bộ.

### 🎨 Frontend (Modern Web)
- **React 18 & Vite**: Tối ưu tốc độ phát triển và mang lại trải nghiệm người dùng (UX) mượt mà.
- **Tailwind CSS**: Utility-first CSS framework giúp xây dựng UI linh hoạt, giao diện hiện đại.

---

## 🛡️ Chất Lượng Mã Nguồn & Bảo Mật (Quality & Security)

Dự án đặt tiêu chuẩn rất cao về Code Quality và Security. Mã nguồn liên tục được phân tích tự động bằng **SonarQube / SonarCloud** để đảm bảo không có lỗ hổng bảo mật hay mã rác (Code Smells).

> 📸 **Báo cáo Security Rating (SonarQube)**
> 
> ![SonarQube Security Rating](docs/assets/SonarCloud.png)

---

## ⚙️ Quy Trình CI/CD (Continuous Integration / Deployment)

Mọi thay đổi mã nguồn đều được kiểm tra khắt khe qua Pipeline tự động hóa bằng **GitHub Actions**. Hệ thống tự động Build, Test, gửi báo cáo phân tích SonarQube và triển khai (Deploy) lên môi trường staging/production.

> 📸 **Sơ đồ / Hình ảnh luồng CI/CD Pipeline**
> 
> ![CI/CD Pipeline](docs/assets/CICD.png)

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
```bash
kubectl apply -f infrastructure/k8s/config/
kubectl apply -f infrastructure/k8s/infra/
kubectl apply -f infrastructure/k8s/gateway/
kubectl apply -f infrastructure/k8s/affiliate-service/
```

---

## 📖 Tài Liệu (Documentation)

- [Hướng dẫn triển khai chi tiết (Vercel & Render)](docs/Tiến%20độ%20công%20việc/DETAILED_DEPLOYMENT_GUIDE.md)
- [Hướng dẫn triển khai cơ bản](docs/Tiến%20độ%20công%20việc/DEPLOYMENT_GUIDE.md)

---
*Phát triển bởi đội ngũ DealWear - Kiến tạo nền tảng mua sắm thời đại mới!* 💎
