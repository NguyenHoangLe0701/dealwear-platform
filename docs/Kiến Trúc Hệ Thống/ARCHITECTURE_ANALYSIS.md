# 🏛️ PHÂN TÍCH KIẾN TRÚC VÀ CÔNG NGHỆ - DEALWEAR PLATFORM

Tài liệu này phân tích chi tiết cấu trúc hệ thống, các lớp công nghệ và lộ trình phát triển nghiệp vụ từ hiện tại đến khi hoàn thiện.

---

## 1. Sơ đồ kiến trúc hệ thống (Architecture Diagram)

Dưới đây là mô hình kiến trúc Microservices chuẩn mà hệ thống đang hướng tới:

```mermaid
graph TD
    subgraph Client_Layer [Client Layer]
        Web[React Frontend]
    end

    subgraph Security_Layer [Security & CDN]
        CF[Cloudflare WAF/DDoS]
    end

    subgraph Gateway_Layer [API Gateway Layer]
        GW[Spring Cloud Gateway]
        CB[Resilience4j Circuit Breaker]
    end

    subgraph Infrastructure_Layer [Infrastructure Services]
        EU[Netflix Eureka - Discovery]
        CS[Spring Cloud Config - Centralized Config]
    end

    subgraph Business_Services [Business Microservices]
        Auth[Auth Service]
        User[User Service]
        Prod[Product Service]
        Notif[Notification Service]
        Aff[Affiliate Service]
    end

    subgraph Data_Layer [Data & Messaging Layer]
        DB_SQL[(MySQL/Postgres)]
        Redis[(Redis Cache)]
        MQ[RabbitMQ/Kafka]
    end

    subgraph Observability_Layer [Observability & Monitoring]
        Prom[Prometheus]
        Graf[Grafana]
        Zip[Zipkin Tracing]
    end

    %% Connections
    Web --> CF
    CF --> GW
    GW --> EU
    GW --> CS
    GW --> Auth
    GW --> Prod
    GW --> Notif
    GW --> Aff

    Auth <--> DB_SQL
    Prod <--> Redis
    Prod <--> DB_SQL
    
    Prod -- Async Events --> MQ
    MQ -- Consuming --> Notif
    
    Business_Services -. Tracing .-> Zip
    Business_Services -. Metrics .-> Prom
    Prom --> Graf
```

---

## 2. So sánh Công nghệ: Hiện tại vs Hoàn chỉnh

| Thành phần | Công nghệ hiện tại | Trạng thái hoàn chỉnh (Target) |
| :--- | :--- | :--- |
| **Giao tiếp** | REST API (Sync) | REST (Sync) + **Event-Driven (Async via Kafka)** |
| **Phát hiện dịch vụ** | Netflix Eureka (Vừa tích hợp) | **Eureka Cluster** (High Availability) |
| **Điều phối** | Docker Compose | **Kubernetes (K8s)** (Tự động scale) |
| **Bảo mật** | JWT cơ bản + Gateway Auth | **OAuth2/OIDC + mTLS** (Bảo mật nội bộ) |
| **Giám sát** | Prometheus cơ bản | **Loki + Grafana Dashboard + Alertmanager** |
| **Chống lỗi** | Resilience4j (Vừa tích hợp 1 phần) | **Circuit Breaker cho 100% các route** |
| **Truy vết** | Manual Logs | **Distributed Tracing (Zipkin)** |

---

## 3. Phân tích nghiệp vụ (Business Analysis)

### 🔴 Hiện tại (Current State)
*   **Giao tiếp:** Các dịch vụ gọi nhau trực tiếp qua REST, nếu một cái sập thì cái kia có thể bị ảnh hưởng (dù đã có Circuit Breaker 1 phần).
*   **Xử lý dữ liệu:** Chủ yếu là CRUD (Thêm, sửa, xóa) vào Database.
*   **Thông báo:** Có thể vẫn đang gửi trực tiếp, dễ bị mất tin nhắn nếu server bận.
*   **Debug:** Phải xem log từng container rất thủ công.

### 🟢 Khi hoàn thiện (Full-scale Production)
*   **Loose Coupling:** Các dịch vụ hoàn toàn độc lập. Ví dụ: Khi có đơn hàng mới, `Product Service` chỉ cần đẩy 1 tin nhắn vào Kafka, `Notification Service` sẽ tự động nhặt tin đó để gửi mail mà không cần gọi nhau trực tiếp.
*   **High Performance:** Dữ liệu hot được cache 90% trên Redis, giảm tải cho Database Supabase.
*   **Tự phục hồi (Self-healing):** Nếu một service bị treo, Gateway tự ngắt và trả về Fallback, đồng thời hệ thống giám sát gửi tin nhắn cảnh báo về Telegram cho lập trình viên.
*   **Phân tích hành vi:** Có thể theo dõi hành trình người dùng xuyên suốt các service nhờ Tracing ID.

---
*Tài liệu này được cập nhật vào 29/04/2026 bởi Antigravity AI.*
