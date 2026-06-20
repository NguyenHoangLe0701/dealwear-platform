# DealWear Platform Architecture & Technology Stack

Dựa trên việc quét mã nguồn hiện tại của dự án `dealwear-platform`, dưới đây là sơ đồ luồng hoạt động tổng thể và các công nghệ đang được triển khai (được thiết kế tương tự phong cách sơ đồ hệ thống mà bạn đã gửi).

## 1. Sơ đồ Kiến trúc Hệ thống (Architecture Diagram)

```mermaid
flowchart TD
    %% Định nghĩa các Style
    classDef user fill:#3b82f6,stroke:#1e3a8a,stroke-width:2px,color:#fff;
    classDef proxy fill:#f59e0b,stroke:#b45309,stroke-width:2px,color:#fff;
    classDef frontend fill:#0ea5e9,stroke:#0369a1,stroke-width:2px,color:#fff;
    classDef gateway fill:#10b981,stroke:#047857,stroke-width:2px,color:#fff;
    classDef service fill:#8b5cf6,stroke:#5b21b6,stroke-width:2px,color:#fff;
    classDef database fill:#ef4444,stroke:#b91c1c,stroke-width:2px,color:#fff;
    classDef cache fill:#ec4899,stroke:#be185d,stroke-width:2px,color:#fff;
    classDef queue fill:#f97316,stroke:#c2410c,stroke-width:2px,color:#fff;
    classDef infra fill:#64748b,stroke:#334155,stroke-width:2px,color:#fff;
    classDef monitor fill:#14b8a6,stroke:#0f766e,stroke-width:2px,color:#fff;

    %% Client Layer
    User(("🧑‍💻 User")):::user

    %% Proxy Layer
    Nginx[("🌐 Nginx\n(Reverse Proxy/Load Balancer)")]:::proxy

    %% Frontend & Gateway Layer
    subgraph frontend_tier ["Frontend Tier"]
        React["⚛️ Frontend App\n(React 19 + Vite + Tailwind 4)"]:::frontend
    end

    subgraph api_gateway ["API Gateway"]
        Gateway["🚪 Spring Cloud Gateway\n(API Gateway)"]:::gateway
    end

    %% Business Microservices Layer
    subgraph business_services ["Business Services (Spring Boot 3.4)"]
        AuthService["🔐 Auth Service\n(Authentication)"]:::service
        UserService["👤 User Service\n(Profile & Users)"]:::service
        ProductService["🛍️ Product Service\n(Catalog)"]:::service
        AffiliateService["🤝 Affiliate Service\n(Marketing)"]:::service
        NotificationService["✉️ Notification Service\n(Emails/Alerts)"]:::service
    end

    %% Infrastructure & Platform Layer
    subgraph platform_infra ["Platform Infrastructure"]
        Eureka["🔭 Eureka Discovery\n(Service Registry)"]:::infra
        Config["⚙️ Config Server\n(Centralized Config)"]:::infra
    end

    %% Data & Messaging Layer
    subgraph data_streaming ["Data & Event Streaming"]
        Postgres[("🐘 PostgreSQL\n(Relational DB)")]:::database
        Redis[("⚡ Redis\n(Caching/Sessions)")]:::cache
        Kafka[["📨 Apache Kafka\n(Message Broker)"]]:::queue
    end

    %% Observability Layer
    subgraph monitoring ["Monitoring & Observability"]
        Zipkin["🔍 Zipkin\n(Tracing)"]:::monitor
        Grafana["📈 Grafana & Prometheus\n(Metrics)"]:::monitor
        Loki["🪵 Loki / ElasticSearch\n(Logs)"]:::monitor
    end

    %% Luồng giao tiếp (Flows)
    User -- "1. HTTP/HTTPS Requests" --> Nginx
    Nginx -- "2a. Serve UI" --> React
    React -- "2b. REST API Calls" --> Nginx
    Nginx -- "3. Forward API" --> Gateway

    Gateway -- "4. Route & Filter" --> AuthService
    Gateway -- "4. Route & Filter" --> UserService
    Gateway -- "4. Route & Filter" --> ProductService
    Gateway -- "4. Route & Filter" --> AffiliateService

    %% Service to Data
    AuthService -. "5. Read/Write" .-> Postgres
    UserService -. "5. Read/Write" .-> Postgres
    ProductService -. "5. Read/Write" .-> Postgres
    AffiliateService -. "5. Read/Write" .-> Postgres
    
    Gateway -. "Cache Routing" .-> Redis
    AuthService -. "Cache Sessions" .-> Redis
    UserService -. "Cache Users" .-> Redis

    %% Messaging Flow
    ProductService -- "6. Publish Events" --> Kafka
    UserService -- "6. Publish Events" --> Kafka
    Kafka -- "7. Consume Events" --> NotificationService
    
    %% Platform & Monitoring Flows
    AuthService -. "Register" .- Eureka
    UserService -. "Register" .- Eureka
    ProductService -. "Register" .- Eureka
    Gateway -. "Discover" .- Eureka

    Gateway -. "Metrics/Logs/Traces" .-> Zipkin
    ProductService -. "Metrics/Logs/Traces" .-> Zipkin
    UserService -. "Metrics/Logs/Traces" .-> Zipkin
```

## 2. Chi tiết Công nghệ (Technology Stack)

Qua việc phân tích `docker-compose.yml`, `pom.xml`, và `package.json`, hệ thống của bạn đang sử dụng những công nghệ hiện đại và mạnh mẽ nhất cho kiến trúc Microservices:

### 🌐 Tầng Frontend (Client Layer)
- **Framework:** React 19 (mới nhất) với Vite (Build tool siêu tốc độ).
- **Styling & UI:** Tailwind CSS v4, Framer Motion & GSAP (cho Animation mượt mà).
- **Font/Icon:** Inter, JetBrains Mono, Lucide React.
- **Routing & State:** React Router DOM v7.
- **Khác:** Axios (Gọi API), Supabase JS, SockJS (Websocket).

### 🚀 Tầng Proxy & Entry Point
- **Nginx:** Đóng vai trò là Reverse Proxy và Load Balancer (Layer 7), xử lý chứng chỉ SSL (tích hợp Certbot) và định tuyến traffic vào Frontend hoặc API Gateway.

### 🛡️ Tầng API Gateway & Platform (Spring Cloud 2024.0.0)
- **Spring Cloud Gateway:** Điểm vào duy nhất cho mọi request API từ Frontend, làm nhiệm vụ định tuyến (Routing), xác thực (Authentication), và giới hạn tốc độ (Rate Limiting).
- **Spring Cloud Netflix Eureka:** Discovery Server giúp các Microservices tự động đăng ký và tìm kiếm lẫn nhau.
- **Spring Cloud Config:** Quản lý cấu hình tập trung cho toàn bộ hệ thống.

### ⚙️ Tầng Business Microservices (Java 21 & Spring Boot 3.4.4)
Kiến trúc chia nhỏ thành các dịch vụ độc lập:
- **Auth Service:** Xử lý xác thực người dùng.
- **User Service:** Quản lý thông tin và hồ sơ người dùng.
- **Product Service:** Quản lý danh mục và sản phẩm.
- **Affiliate Service:** Quản lý tính năng tiếp thị liên kết (Marketing).
- **Notification Service:** Xử lý gửi thông báo (Email, App,...), hoạt động dưới dạng consumer qua Kafka.
- *(Ngoài ra có module Search Service & AI Service đang được setup trong POM).*

### 💾 Tầng Data & Messaging (Cơ sở dữ liệu & Message Broker)
- **PostgreSQL (v15):** Relational Database chính, lưu trữ dữ liệu nghiệp vụ của hệ thống.
- **Redis (v7):** Caching server, lưu trữ Session, Token và tăng tốc độ truy vấn. Tích hợp sẵn RedisInsight để quản lý qua UI.
- **Apache Kafka (v7.4) & Zookeeper:** Hệ thống Message Broker dùng để xử lý sự kiện bất đồng bộ (Ví dụ: Đặt hàng thành công -> Kafka -> Notification Service).

### 📊 Tầng Monitoring & Observability (Giám sát hệ thống)
Hệ thống giám sát cực kỳ bài bản và toàn diện:
- **Tracing (Theo dõi luồng):** Zipkin & Micrometer Tracing.
- **Metrics (Chỉ số):** Prometheus + Grafana (Có tích hợp cảnh báo qua Telegram Bot).
- **Logging (Quản lý Log):** ElasticSearch + Kibana (ELK Stack) kết hợp với Loki + Promtail để thu thập log từ Docker containers siêu nhẹ.
