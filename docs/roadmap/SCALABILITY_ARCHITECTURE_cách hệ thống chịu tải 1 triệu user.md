# 🚀 DealWear Platform: Scalability Architecture (1 Million Users Ready)

Tài liệu này giải thích cách kiến trúc Microservices của DealWear có thể mở rộng để phục vụ **1 triệu người dùng** và xử lý traffic cực lớn.

---

## 1. 🏗️ Sơ đồ Kiến trúc Mở rộng (Scalability Diagram)

### 🖼️ Sơ đồ trực quan (Visual Diagram)
![Kiến trúc DealWear 1M Users](./architecture_1m.png)

> [!TIP]
> Sơ đồ trên mô hình hóa luồng traffic từ người dùng qua các lớp bảo mật, điều phối (Gateway) đến các dịch vụ xử lý và tầng dữ liệu hiệu năng cao.

### 💻 Sơ đồ kỹ thuật (Technical Mermaid - Backup)
```mermaid
graph TD
    User((1,000,000+ Users)) --> LB[Load Balancer]
    LB --> GW[Gateway Cluster]
    
    subgraph Services
        GW --> Auth[Auth Service]
        GW --> UserSvc[User Service]
        GW --> ProdSvc[Product Service]
        GW --> SearchSvc[Search Service]
    end

    subgraph Data_Layer
        ProdSvc --> Redis[(Redis Cache)]
        SearchSvc --> ES[(Elasticsearch)]
        Auth & UserSvc & ProdSvc --> DB[(Supabase DB)]
        ProdSvc --> Kafka{Kafka}
    end

    subgraph Monitoring
        Services --> Prometheus
        Prometheus --> Grafana
    end
```

---

## 2. ⚡ 5 Chìa khóa để chịu tải 1 Triệu Users

### 1. Mở rộng chiều ngang (Horizontal Scaling)
*   **Chiến lược:** Vì các service được đóng gói trong **Docker**, ta có thể chạy không giới hạn số lượng "Instance" (bản sao) của mỗi service.
*   **Gateway:** Đóng vai trò điều phối. Nếu `Product Service` bị nghẽn, ta chỉ việc bật thêm 10 bản sao nữa, Eureka sẽ tự động đăng ký và Gateway sẽ chia tải (Load Balance) đều cho chúng.

### 2. Stateless Architecture (Kiến trúc không trạng thái)
*   **JWT Authentication:** DealWear dùng **JWT** thay vì Session, giúp các instance không cần chia sẻ bộ nhớ, mở rộng vô hạn.

### 3. Caching đa lớp (Redis & Local Cache)
*   **Redis Cluster:** Lưu trữ Hot Products, Session thông tin giúp giảm 80% tải cho Database.
*   **CDN:** Sử dụng Cloudflare để cache các file ảnh sản phẩm ở các máy chủ gần người dùng nhất.

### 4. Event-Driven Architecture (Kafka)
*   **Asynchronous:** Các tác vụ nặng như gửi thông báo, thống kê, hoặc đồng bộ dữ liệu sang Elasticsearch sẽ được đẩy qua **Kafka**.
*   **Resilience:** Nếu một service bị sập, tin nhắn vẫn nằm trong Kafka và sẽ được xử lý lại khi service sống lại.

### 5. Search Engine chuyên dụng (Elasticsearch)
*   **Vấn đề:** SQL `LIKE` sẽ cực chậm khi bảng có hàng triệu sản phẩm.
*   **Giải pháp:** Sử dụng **Elasticsearch** để tìm kiếm toàn văn (Full-text search) với tốc độ mili giây.

---

## 3. 🚩 Lộ trình nâng cấp công nghệ (Tech Stack Expansion)

| Thành phần | Công nghệ hiện tại | Nâng cấp cho 1M Users | Vai trò |
| :--- | :--- | :--- | :--- |
| **Search** | PostgreSQL `LIKE` | **Elasticsearch** | Tìm kiếm sản phẩm cực nhanh |
| **Monitoring** | Log file | **Prometheus + Grafana** | Giám sát hiệu năng hệ thống Real-time |
| **Tracing** | Không có | **Zipkin / Jaeger** | Theo dõi luồng đi của Request giữa các Service |
| **Logging** | Console Log | **ELK Stack** | Quản lý log tập trung cho hàng trăm Instance |
| **Storage** | Supabase | **Read Replicas** | Chia tải đọc/ghi cho Database |

---
## 🏁 Kết luận
Với việc bổ sung **Elasticsearch** cho tìm kiếm và **Prometheus/Grafana** cho giám sát, DealWear không chỉ mạnh về tốc độ mà còn có khả năng tự phục hồi và quan sát (Observability) tốt - đây là điều kiện tiên quyết để phục vụ 1 triệu khách hàng.
