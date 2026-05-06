# 🚀 DealWear Platform: Scalability Architecture (1 Million Users Ready)

Tài liệu này giải thích cách kiến trúc Microservices của DealWear có thể mở rộng để phục vụ **1 triệu người dùng** và xử lý traffic cực lớn.

---

## 1. 🏗️ Sơ đồ Kiến trúc Mở rộng (Scalability Diagram)

```mermaid
graph TD
    User((1,000,000+ Users)) -->|Traffic| LB[<b>External Load Balancer</b><br/>Cloudflare / Nginx]
    
    subgraph "Gateway Cluster"
        LB --> GW1[Gateway Instance 1]
        LB --> GW2[Gateway Instance 2]
        LB --> GWn[Gateway Instance n]
    end

    subgraph "Service Mesh"
        GW1 & GW2 & GWn --> Auth[<b>Auth Service</b><br/>x5 instances]
        GW1 & GW2 & GWn --> UserSvc[<b>User Service</b><br/>x3 instances]
        GW1 & GW2 & GWn --> ProdSvc[<b>Product Service</b><br/>x10 instances]
    end

    subgraph "High Performance Data Layer"
        ProdSvc --> Cache[(<b>Redis Cluster</b><br/>Hot Products Cache)]
        Auth & UserSvc & ProdSvc --> DB[(<b>Supabase Cluster</b><br/>Primary + Read Replicas)]
        ProdSvc --> Kafka{<b>Kafka Message Bus</b>}
        Kafka --> Noti[<b>Notification Service</b>]
        Kafka --> Crawler[<b>Shopee Crawler</b>]
    end

    %% Styles
    style DB fill:#bfb,stroke:#333,stroke-width:2px
    style Cache fill:#fbb,stroke:#333,stroke-width:2px
    style Kafka fill:#fff700,stroke:#333,stroke-width:2px
```

---

## 2. ⚡ 5 Chìa khóa để chịu tải 1 Triệu Users

### 1. Mở rộng chiều ngang (Horizontal Scaling)
*   **Chiến lược:** Vì các service được đóng gói trong **Docker**, ta có thể chạy không giới hạn số lượng "Instance" (bản sao) của mỗi service.
*   **Gateway:** Đóng vai trò điều phối. Nếu `Product Service` bị nghẽn, ta chỉ việc bật thêm 10 bản sao nữa, Eureka sẽ tự động đăng ký và Gateway sẽ chia tải (Load Balance) đều cho chúng.

### 2. Stateless Architecture (Kiến trúc không trạng thái)
*   **Tại sao quan trọng?** DealWear dùng **JWT** thay vì Session.
*   **Lợi ích:** Server không cần nhớ user là ai. Request thứ nhất có thể gửi tới Instance A, request thứ hai gửi tới Instance B mà vẫn hợp lệ. Điều này giúp hệ thống mở rộng vô hạn mà không bị bó buộc vào một server vật lý nào.

### 3. Bộ nhớ đệm (Caching với Redis)
*   **Vấn đề:** Truy vấn Database liên tục cho 1 triệu user sẽ làm sập DB.
*   **Giải pháp:** Các thông tin "nóng" như: Danh sách sản phẩm hot, cấu hình hệ thống, hoặc thông tin User Profile sẽ được lưu vào **Redis** (tốc độ truy xuất < 1ms). 
*   **Kết quả:** Giảm 80% tải cho PostgreSQL.

### 4. Xử lý bất đồng bộ (Asynchronous with Kafka)
*   **Chiến lược:** Những việc nặng và không cần kết quả ngay (như gửi Email, Crawler dữ liệu Shopee, ghi Log) sẽ được đẩy vào **Kafka**.
*   **Lợi ích:** Main API sẽ trả về kết quả cho User ngay lập tức (trong ~50ms), còn các công việc nặng sẽ được xử lý ngầm ở phía sau. Điều này ngăn chặn việc User phải chờ đợi và giảm nghẽn cổ chai.

### 5. Tối ưu hóa Database (Supabase / PostgreSQL)
*   **Connection Pooling:** Sử dụng **HikariCP** (đã cấu hình) để quản lý hàng nghìn kết nối tới DB hiệu quả.
*   **Read Replicas:** Supabase cho phép tạo các bản sao "Chỉ đọc". Các request xem sản phẩm (chiếm 90%) sẽ đọc từ Replicas, chỉ request mua hàng/đăng ký mới ghi vào DB chính.
*   **TSID (Time-Sorted ID):** DealWear dùng TSID thay vì UUID/Sequence giúp việc sắp xếp và index dữ liệu cực nhanh ngay cả khi bảng có hàng tỷ dòng.

---

## 3. 🚩 Các giới hạn hiện tại & Giải pháp nâng cấp

| Thành phần | Giới hạn hiện tại | Giải pháp cho 1M Users |
| :--- | :--- | :--- |
| **Gateway** | 1 instance đơn lẻ | Chạy Cluster 3-5 instances sau Nginx/AWS ALB |
| **Database** | 1 Primary DB | Kích hoạt Read Replicas + Database Partitioning |
| **Logging** | Ghi file local | Chuyển sang ELK Stack (Elasticsearch, Logstash, Kibana) |
| **Search** | Query SQL `LIKE %...%` | Tích hợp **Elasticsearch** để tìm kiếm sản phẩm cực nhanh |

---
## 🏁 Kết luận
Với cấu trúc **Microservices + Docker + Kafka + Redis** hiện tại, DealWear đã có bộ khung (Skeleton) sẵn sàng để mở rộng. Khi lượng người dùng tăng lên, chúng ta chỉ cần "bơm" thêm tài nguyên (RAM/CPU) và nhân bản các Instance là hệ thống sẽ tự động đáp ứng được.
