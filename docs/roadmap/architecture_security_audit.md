# Microservices Network Security & Port Management Analysis

## 1. Triết lý "Zero-Trust" trong Docker
Trong kiến trúc Microservices hiện đại, chúng ta áp dụng nguyên tắc: **Cái gì không cần lộ ra internet thì phải giấu đi.**

### Tại sao phải giấu Port?
*   **Giảm diện tích tấn công (Attack Surface):** Hacker không thể tấn công vào lỗ hổng của Postgres hay Kafka nếu chúng không "nghe" (listen) trên bất kỳ port vật lý nào của server.
*   **Bảo mật dữ liệu:** Discovery Server (Eureka) và Config Server chứa toàn bộ "bản đồ" và "bí mật" của hệ thống. Nếu lộ ra, hacker có thể biết toàn bộ cấu trúc mạng của bạn.

---

## 2. Mô hình Giao tiếp Chuẩn Production

### Luồng Traffic Ngoại (External)
1. User gọi `https://api.dealwear.com` (Port 443/80).
2. Request đi vào **API Gateway**.
3. Gateway là thực thể duy nhất có quyền "nói chuyện" với thế giới bên ngoài.

### Luồng Traffic Nội (Internal)
1. Gateway hỏi **Eureka Server** để lấy IP của Service (ví dụ: `auth-service`).
2. Gateway chuyển tiếp request đến `auth-service` qua mạng nội bộ của Docker (ví dụ: `172.18.0.x`).
3. Toàn bộ quá trình này không bao giờ rời khỏi server vật lý.

---

## 3. Cách triển khai: Phân tách Dev & Production

Đây là phương pháp chuyên nghiệp nhất để bạn vừa có tính bảo mật cao ở Production, vừa giữ được sự tiện lợi khi lập trình ở máy Local.

### A. File Gốc: `docker-compose.yml` (Dùng cho Production)
File này định nghĩa khung xương của hệ thống. Ở đây, bạn **LOẠI BỎ** tất cả các port không cần thiết.

```yaml
services:
  postgres:
    image: postgres:15-alpine
    # Không có ports ở đây

  discovery-server:
    build: ./infrastructure/discovery-server
    # Không có ports ở đây

  gateway:
    build: ./gateway
    ports:
      - "80:8080" # Chỉ mở duy nhất cổng này
```

### B. File Ghi đè: `docker-compose.override.yml` (Dùng cho Development)
Docker sẽ tự động tìm file này và "đắp" thêm cấu hình vào file gốc. Bạn dùng nó để mở lại các cổng phục vụ Debug.

```yaml
services:
  postgres:
    ports:
      - "5432:5432" # Mở lại cổng để dùng DBeaver ở máy Dev

  discovery-server:
    ports:
      - "8761:8761" # Mở lại cổng để xem Eureka UI

  redis:
    ports:
      - "6379:6379"
```

---

## 4. Cách vận hành (Workflow)

### Khi code ở máy cá nhân (Dev):
Bạn chỉ cần chạy lệnh bình thường:
```bash
docker-compose up -d
```
*Docker sẽ tự động merge `docker-compose.yml` + `docker-compose.override.yml`*. Kết quả là bạn có đầy đủ các cổng để làm việc.

### Khi triển khai lên Server (Production):
Bạn chỉ copy file `docker-compose.yml` (và bỏ qua file override). Hoặc nếu có cả hai, bạn ép Docker chỉ dùng file gốc:
```bash
docker-compose -f docker-compose.yml up -d
```
*Kết quả là server của bạn "kín cổng cao tường", hacker không thể quét thấy port nào ngoài port 80.*

---

## 5. Làm sao để quản trị khi đã giấu Port? (The "Pro" Way)

Khi bạn xóa port của Postgres (`5432:5432`) ở bản Prod, bạn dùng **SSH Tunneling** để kết nối:

**Câu lệnh:**
```bash
ssh -L 5432:postgres-db:5432 user@your-server-ip
```
*   **Kết quả:** Bạn mở DBeaver trên máy mình, kết nối tới `localhost:5432`, dữ liệu sẽ được truyền an toàn qua SSH vào thẳng container trong server.
