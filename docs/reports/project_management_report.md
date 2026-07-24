# BÁO CÁO CHUYÊN ĐỀ: QUẢN LÝ DỰ ÁN VÀ TIẾN TRÌNH CI/CD (PROJECT MANAGEMENT & CI/CD PIPELINE)
**Dự Án**: DealWear Platform — Microservices & Distributed Architecture
**Đơn vị**: Báo cáo Đồ án / Khóa luận Tốt nghiệp Ngành Công nghệ Thông tin

---

## CHƯƠNG 1: TỔNG QUAN VỀ QUẢN LÝ DỰ ÁN PHẦN MỀM (AGILE / SCRUM)

Trong kỹ nghệ phần mềm hiện đại, **Quản lý dự án (Project Management)** là phương pháp luận quy định cách thức tổ chức, phân công công việc, kiểm soát tiến độ và đảm bảo chất lượng sản phẩm từ giai đoạn khởi tạo đến khi phát hành (Production).

Dự án **DealWear Platform** áp dụng mô hình **Agile / Scrum Framework** phối hợp cùng hệ sinh thái công cụ **GitHub (GitHub Projects, GitHub Actions, GitHub Packages)** để quản lý toàn bộ vòng đời phát triển phần mềm (SDLC).

```mermaid
graph TD
    Sub[📊 QUY TRÌNH QUẢN LÝ DỰ ÁN DEALWEAR PLATFORM]
    
    Sub --> P1[1. Quản lý Task - GitHub Projects]
    Sub --> P2[2. Quản lý Mã nguồn - GitFlow Strategy]
    Sub --> P3[3. Tự động hóa CI/CD - GitHub Actions]
    Sub --> P4[4. Quản lý Chất lượng - SonarQube & K6]
    
    P1 -->|Backlog & Sprints| F1[Phân công Issues & Pull Requests]
    P2 -->|Branching Rules| F2[main / develop / feature/*]
    P3 -->|Automated Pipeline| F3[Build -> Test -> Docker -> K8s]
    P4 -->|Static & Load Audit| F4[Quét Code Smells & K6 Performance]
```

---

## CHƯƠNG 2: MÔ HÌNH QUẢN LÝ MÃ NGUỒN VÀ PHÂN CÔNG CÔNG VIỆC (GITFLOW & GITHUB PROJECTS)

### 2.1. Chiến Lược Phân Nhánh Mã Nguồn (Git Branching Strategy)
Dự án áp dụng mô hình **GitFlow / Trunk-Based Development**:
- **`main` (Production Branch)**: Nhánh mã nguồn chính thức đã qua kiểm thử CI/CD, sẵn sàng deploy lên môi trường Production.
- **`develop` (Staging Branch)**: Nhánh tích hợp các tính năng mới nhất để kiểm thử hệ thống (Staging Environment).
- **`feature/*` (Feature Branches)**: Mỗi tính năng/task được phát triển trên nhánh riêng (VD: `feature/maintenance-mode`, `feature/support-ticket`), sau đó gửi **Pull Request (PR)** để Review Code trước khi Merge vào `develop`/`main`.

---

### 2.2. Quy Trình Quản Lý Task Bằng GitHub Projects & Issues
- **Product Backlog**: Lưu trữ toàn bộ các yêu cầu tính năng (User Stories) của ứng dụng.
- **Sprint Backlog**: Chia nhỏ công việc theo các chu kỳ Sprint (2 tuần/Sprint).
- **Issue Tracking**: Mỗi lỗi hoặc yêu cầu tính năng được tạo dưới dạng **GitHub Issue**, gắn thẻ Label (`bug`, `enhancement`, `security`) và gán người phụ trách (Assignee).

---

## CHƯƠNG 3: CHI TIẾT LUỒNG HOẠT ĐỘNG CI/CD (CONTINUOUS INTEGRATION & CONTINUOUS DEPLOYMENT)

### 3.1. Vị Trí Tập Tin Cấu Hình CI/CD
Toàn bộ luồng hoạt động tự động hóa CI/CD được lưu trữ tại đường dẫn repository:
👉 [`.github/workflows/ci-cd-pipeline.yml`](file:///d:/Workspace/dealwear-platform/.github/workflows/ci-cd-pipeline.yml)

Ngoài ra còn có các workflow kiểm thử hiệu năng và kiểm tra mã nguồn khác:
- [`.github/workflows/k6-load-test.yml`](file:///d:/Workspace/dealwear-platform/.github/workflows/k6-load-test.yml): Tác vụ kiểm thử tải tự động bằng K6.
- [`.github/workflows/react-doctor.yml`](file:///d:/Workspace/dealwear-platform/.github/workflows/react-doctor.yml): Tác vụ kiểm tra mã nguồn React Frontend.

---

### 3.2. Sơ Đồ Luồng Hoạt Động CI/CD (Pipeline Sequence)

```mermaid
sequenceDiagram
    autonumber
    participant Dev as Lập trình viên (Developer)
    participant GH as GitHub Repository
    participant CI as GitHub Actions (CI Engine)
    participant GHCR as Docker Registry (ghcr.io)
    participant K8s as Kubernetes Cluster (ArgoCD)

    Dev->>GH: Git Push / Merged PR to 'main'
    GH->>CI: Trigger Workflow: ci-cd-pipeline.yml
    
    rect rgb(20, 40, 60)
        note over CI: Stage 1: Backend Build & Test
        CI->>CI: Setup JDK 21 & Maven Cache
        CI->>CI: Execute 'mvn clean verify' (Unit Tests)
    end

    rect rgb(40, 20, 60)
        note over CI: Stage 2: Frontend Build & Lint
        CI->>CI: Setup Node.js 24 & npm ci
        CI->>CI: Execute ESLint & 'npm run build'
    end

    rect rgb(20, 60, 40)
        note over CI: Stage 3: Docker Build & Push
        CI->>GHCR: Login to GHCR (ghcr.io)
        CI->>GHCR: Build Multi-stage Docker Images
        CI->>GHCR: Push Images with Commit SHA & latest tag
    end

    rect rgb(60, 40, 20)
        note over CI: Stage 4: Deploy to Kubernetes (GitOps)
        CI->>GH: Update Helm values.yaml (Image SHA Tag)
        GH->>K8s: ArgoCD Syncs & Deploys to K8s Cluster
    end
```

---

### 3.3. Bóc Tách Chi Tiết 4 Giai Đoạn Trong Pipeline YAML

#### 🔹 Stage 1: Backend Build & Unit Testing
* **Tác vụ**: Khởi tạo môi trường JDK 21, chạy lệnh `mvn clean verify` để biên dịch toàn bộ các dịch vụ microservices Java (`auth-service`, `product-service`, `affiliate-service`, `notification-service`, `gateway`) và thực thi các bài Test tự động.

#### 🔹 Stage 2: Frontend Build & Linting
* **Tác vụ**: Khởi tạo Node.js 24, cài đặt gói phụ thuộc `npm ci`, chạy linter `eslint src/` để đảm bảo chuẩn Clean Code và đóng gói bản phát hành `npm run build`.

#### 🔹 Stage 3: Docker Build & Container Registry Push
* **Tác vụ**: Khi mã nguồn được merge vào nhánh `main`, Pipeline tự động đóng gói Docker Image cho cả 6 dịch vụ và đẩy (Push) lên **GitHub Container Registry (`ghcr.io`)** kèm theo mã định danh Commit SHA.

#### 🔹 Stage 4: Continuous Deployment (GitOps via ArgoCD & Helm)
* **Tác vụ**: Tự động cập nhật tag phiên bản Docker trong tệp `infrastructure/helm/dealwear/values.yaml` và đẩy thay đổi lên Git. Công cụ **ArgoCD** phát hiện thay đổi trên Git và tự động đồng bộ (Sync) lên cụm **Kubernetes Cluster**.

---

## CHƯƠNG 4: MINH CHỨNG VÀ HÌNH ẢNH THỰC NGHỆM QUẢN LÝ DỰ ÁN

*(Học viên chụp các tấm hình thực tế trên GitHub Actions / GitHub Projects và dán vào các khung hình dưới đây)*

### 4.1. Minh Chứng Luồng GitHub Actions CI/CD Pipeline Chạy Thành Công

> *(Chèn hình chụp giao diện GitHub Actions báo màu xanh tích hợp thành công 4 Stages tại đây)*
> 
> **Hình 4.1**: *Luồng CI/CD Pipeline thực thi tự động Build, Test và Dockerize trên GitHub Actions.*

---

### 4.2. Minh Chứng Quản Lý Task Bằng GitHub Projects & Issues

> *(Chèn hình chụp Bảng Kanban / Issues trên GitHub Projects tại đây)*
> 
> **Hình 4.2**: *Bảng quản lý công việc GitHub Projects theo mô hình Agile/Scrum.*

---

### 4.3. Minh Chứng Quét Chất Lượng Mã Nguồn SonarQube

> *(Chèn hình chụp báo cáo SonarQube Clean Code tại đây)*
> 
> **Hình 4.3**: *Kiểm soát chất lượng mã nguồn và khắc phục Code Smells trên SonarQube.*

---

## CHƯƠNG 5: KẾT LUẬN

Quy trình **Quản lý dự án (Project Management)** kết hợp với luồng **CI/CD Tự Động Hóa (Continuous Integration & Continuous Deployment)** trên GitHub giúp hệ thống DealWear Platform duy trì tốc độ phát triển nhanh chóng, kiểm soát chất lượng mã nguồn nghiêm ngặt và sẵn sàng cho việc triển khai liên tục lên môi trường Production.
