# DealWear Platform: Integrated E-commerce & Affiliate Management Platform

[![Build Status](https://github.com/NguyenHoangLe0701/dealwear-platform/actions/workflows/maven.yml/badge.svg)](https://github.com/NguyenHoangLe0701/dealwear-platform/actions)
[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=NguyenHoangLe0701_dealwear-platform&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=NguyenHoangLe0701_dealwear-platform)
[![Vulnerabilities](https://sonarcloud.io/api/project_badges/measure?project=NguyenHoangLe0701_dealwear-platform&metric=vulnerabilities)](https://sonarcloud.io/summary/new_code?id=NguyenHoangLe0701_dealwear-platform)
[![Bugs](https://sonarcloud.io/api/project_badges/measure?project=NguyenHoangLe0701_dealwear-platform&metric=bugs)](https://sonarcloud.io/summary/new_code?id=NguyenHoangLe0701_dealwear-platform)

DealWear là một nền tảng mua sắm thời trang hiện đại được xây dựng trên kiến trúc **Microservices**, tích hợp hệ thống Affiliate Marketing mạnh mẽ. Dự án sử dụng kết hợp giữa **Spring Boot (Backend)** và **React (Frontend)** để tối ưu khả năng mở rộng và hiệu năng.

---

## 🏗️ Kiến trúc & Công nghệ (Tech Stack)

### 🚀 Backend (Java Ecosystem)
- **Java 21 & Spring Boot 3.4.x**: Sử dụng các phiên bản mới nhất để tận dụng hiệu năng vượt trội và các tính năng bảo mật hiện đại.
- **Spring Cloud Gateway**: Đóng vai trò là cửa ngõ duy nhất (API Gateway), quản lý định tuyến, bảo mật và cân bằng tải.
- **Spring Data JPA & MySQL**: Quản lý dữ liệu quan hệ một cách tin cậy và hiệu quả.
- **Apache Kafka & RabbitMQ**: Hệ thống hàng đợi tin nhắn (Message Broker) giúp các dịch vụ giao tiếp bất đồng bộ, đảm bảo tính nhất quán dữ liệu và giảm độ trễ.
- **Lombok**: Giúp mã nguồn gọn gàng, giảm thiểu mã thừa (boilerplate).

### 🎨 Frontend (Modern Web)
- **React 18 & Vite**: Đảm bảo tốc độ phát triển nhanh và trải nghiệm người dùng mượt mà.
- **Tailwind CSS**: Framework CSS hiện đại giúp thiết kế giao diện tùy chỉnh nhanh chóng và đẹp mắt.

### 🛠️ DevOps & Infrastructure
- **Docker & Docker Compose**: Đóng gói ứng dụng thành các container, giúp chạy dự án đồng nhất trên mọi môi trường.
- **Kubernetes (K8s)**: Hệ thống điều phối container chuyên nghiệp, giúp tự động mở rộng (scaling) và quản lý dịch vụ linh hoạt.
- **GitHub Actions**: Tự động hóa quy trình xây dựng (Build), kiểm thử (Test) và triển khai (CI/CD).

---

## 📂 Cấu trúc Thư mục (Project Structure)

Dự án được tổ chức theo mô hình **Monorepo** để dễ dàng quản lý mã nguồn và thư viện dùng chung:

- `common-lib/`: Chứa các lớp dùng chung (DTOs, Utils, Kafka Events). Giúp các service không phải viết lại code giống nhau.
- `gateway/`: API Gateway (Port 8080) - Tiếp nhận mọi yêu cầu từ Client và điều hướng đến các service tương ứng.
- `service/`:
    - `affiliate-service/`: (Port 8081) Xử lý logic nghiệp vụ về Marketing và Affiliate.
    - (Các service khác như `auth-service`, `user-service`, `product-service` sẽ được bổ sung sau).
- `frontend/my-app/`: Toàn bộ mã nguồn giao diện người dùng (React).
- `infrastructure/`:
    - `Docker/`: Chứa các tệp cấu hình cho RabbitMQ, MySQL,...
    - `k8s/`: Các tệp YAML triển khai ứng dụng lên cụm Kubernetes (Deployments, Services, ConfigMaps).
- `.github/workflows/`: Quy trình CI/CD tự động hóa trên GitHub.
- `docker-compose.yml`: Tệp điều phối nhanh toàn bộ hạ tầng và dịch vụ ở môi trường local.
- `pom.xml` (Root): Tệp quản lý Maven cha, đồng bộ phiên bản thư viện cho toàn hệ thống.

---

## 🛠️ Hướng dẫn Khởi chạy (Quick Start)

### 1. Build dự án bằng Maven
Từ thư mục gốc, chạy lệnh:
```bash
mvn clean install -DskipTests
```

### 2. Chạy ứng dụng bằng Docker Compose
Dùng lệnh này để chạy cả hạ tầng (Database, Kafka, RabbitMQ) và các dịch vụ:
```bash
docker-compose up --build -d
```

### 3. Triển khai lên Kubernetes
Sử dụng các tệp cấu hình trong thư mục `k8s`:
```bash
kubectl apply -f infrastructure/k8s/config/
kubectl apply -f infrastructure/k8s/infra/
kubectl apply -f infrastructure/k8s/gateway/
kubectl apply -f infrastructure/k8s/affiliate-service/
```

---

## 📖 Tài liệu triển khai (Deployment Docs)

- [Hướng dẫn triển khai chi tiết (Vercel & Render)](docs/Tiến%20độ%20công%20việc/DETAILED_DEPLOYMENT_GUIDE.md)
- [Hướng dẫn cơ bản](docs/Tiến%20độ%20công%20việc/DEPLOYMENT_GUIDE.md)

---

## ✨ Tại sao chọn Microservices?

1. **Khả năng mở rộng (Scalability)**: Bạn có thể nâng cấp riêng rẽ service nào đang bị quá tải mà không cần động vào toàn bộ hệ thống.
2. **Độc lập triển khai**: Mỗi nhóm có thể làm việc và deploy dịch vụ của mình mà không ảnh hưởng đến người khác.
3. **Tính bền bỉ (Resilience)**: Nếu một service bị lỗi, các service còn lại vẫn có thể hoạt động bình thường.

---
*Chúc bạn có trải nghiệm tuyệt vời khi phát triển DealWear!*
