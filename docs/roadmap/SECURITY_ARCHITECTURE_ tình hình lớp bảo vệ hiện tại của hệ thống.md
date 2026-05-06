# 🛡️ DealWear Platform: Security Architecture Documentation

Tài liệu này mô tả chi tiết các lớp phòng thủ (Defense in Depth) của hệ thống DealWear, tình trạng hiện tại và các hạng mục cần bổ sung để đạt chuẩn Production.

---

## 1. 📊 Sơ đồ Kiến trúc Phòng thủ (Security Layers)

```mermaid
graph TD
    User((Người dùng/Hacker)) -->|Internet| Layer1[<b>Lớp 1: Perimeter</b><br/>Cloudflare / WAF]
    
    subgraph "Public Zone"
        Layer1 -->|HTTP/HTTPS| Layer2[<b>Lớp 2: Entry Gateway</b><br/>Spring Cloud Gateway]
    end

    subgraph "Private Zone (Internal Network)"
        Layer2 -->|Auth Check| Layer3[<b>Lớp 3: Identity</b><br/>Auth Service]
        Layer2 -->|Route| Layer4[<b>Lớp 4: Services</b><br/>User/Product/Notification]
        Layer3 -.->|BCrypt| Layer5
        Layer4 -.->|JDBC/SSL| Layer5[<b>Lớp 5: Data Persistence</b><br/>Supabase PostgreSQL]
    end

    %% Styles
    style Layer1 fill:#f9f,stroke:#333,stroke-width:2px
    style Layer2 fill:#bbf,stroke:#333,stroke-width:2px
    style Layer5 fill:#bfb,stroke:#333,stroke-width:2px
    style User fill:#fff,stroke:#f00,stroke-width:2px
```

---

## 2. 🔍 Chi tiết từng Lớp Phòng thủ

### Lớp 1: Perimeter Defense (Lá chắn vùng biên)
*   **Hiện có:** Chưa có (Trực tiếp mở IP/Domain).
*   **Cần bổ sung:** **Cloudflare**.
    *   **Tác dụng:** Chống DDoS tầng 3/4, ẩn IP thật của server, lọc Bot và cung cấp SSL (HTTPS) miễn phí.
    *   **Mức độ ưu tiên:** Cao (Khi chạy Production).

### Lớp 2: Entry Gateway (Bộ lọc lưu lượng)
Đây là "bộ não" điều phối của hệ thống.
*   **Đã có:** 
    *   **CORS Configuration:** Chỉ cho phép domain của bạn truy cập.
    *   **Circuit Breaker (Resilience4j):** Ngắt mạch khi service quá tải, tránh sập hệ thống dây chuyền.
    *   **Global Logging:** Theo dõi các request bất thường.
*   **Cần bổ sung:** **Rate Limiting (Redis)**.
    *   **Tác dụng:** Giới hạn mỗi IP chỉ được gọi N request/phút. Chặn đứng các cuộc tấn công Brute Force (dò mật khẩu) và Spam API.

### Lớp 3: Identity & Access Management (Xác thực)
*   **Đã có:**
    *   **BCrypt Hashing:** Mật khẩu được mã hóa 1 chiều cực mạnh.
    *   **JWT Stateless:** Sử dụng Token để xác thực, không lưu Session trên server (dễ scale).
    *   **Refresh Token Pattern:** Cơ chế cấp mới token an toàn, hỗ trợ "Revoke" (thu hồi quyền) nếu bị lộ.
*   **Cần bổ sung:** **Two-Factor Authentication (2FA)** cho tài khoản Admin.

### Lớp 4: Service-to-Service Security
*   **Đã có:**
    *   **Internal Routing:** Các service giao tiếp qua Eureka, không lộ cổng ra ngoài (trừ Gateway).
*   **Cần bổ sung:** **Internal Token Validation**. Đảm bảo các service chỉ tin tưởng request đến từ Gateway.

### Lớp 5: Data Persistence (Bảo mật dữ liệu)
*   **Đã có:** 
    *   **JDBC over SSL:** Mã hóa đường truyền từ Backend tới DB.
*   **Cần bổ sung:** **Hardened RLS (Supabase)**.
    *   **Tác dụng:** Khóa chặt quyền truy cập từ Frontend trực tiếp vào Supabase. Chỉ cho phép user `postgres` (Backend) được thực hiện các lệnh SQL.

---

## 3. 🚩 Bảng tổng hợp rủi ro & Giải pháp

| Tấn công | Cách phòng vệ hiện tại | Cần thêm để chuẩn Production |
| :--- | :--- | :--- |
| **DDoS (Layer 7)** | Circuit Breaker (Hạn chế thiệt hại) | Cloudflare WAF + Redis Rate Limiter |
| **Brute Force** | BCrypt (Làm chậm quá trình dò) | Rate Limiting (Chặn IP sau 5 lần sai) |
| **SQL Injection** | Spring Data JPA (Auto-parameterized) | Web Application Firewall (WAF) |
| **Data Leakage** | JWT & Hidden password fields | Hardened RLS (Supabase) |
| **Man-in-the-Middle** | Chưa có (Nếu chạy HTTP) | SSL/TLS (HTTPS) trên toàn bộ hệ thống |

---

## 🚀 Lộ trình triển khai (Roadmap)

1.  **Giai đoạn 1 (Ngay bây giờ):** Áp dụng **RLS** cho Supabase và xóa `SERVICE_ROLE_KEY` khỏi Frontend.
2.  **Giai đoạn 2 (Tuần tới):** Cấu hình **Rate Limiting** tại Gateway sử dụng Redis.
3.  **Giai đoạn 3 (Release):** Trỏ domain về **Cloudflare** và bật chế độ "Under Attack Mode" nếu bị DDoS.

---
*Tài liệu được cập nhật ngày 06/05/2026 bởi Hệ thống Antigravity.*
