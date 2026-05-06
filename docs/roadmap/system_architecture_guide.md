# Hướng dẫn Kiến trúc Hệ thống Microservices - DealWear Platform

Tài liệu này giúp bạn hiểu rõ "bức tranh tổng thể" của dự án, cách các thành phần nói chuyện với nhau và tại sao chúng ta lại thực hiện các thay đổi chuẩn Production.

---

## 1. Phân tích hiện trạng dự án (Current Snapshot)

Dự án của bạn đang đi đúng hướng theo mô hình **Spring Cloud Microservices**. Cấu trúc hiện tại bao gồm:

*   **API Gateway:** Điểm đầu vào duy nhất (Bouncer).
*   **Infrastructure:** 
    *   **Config Server:** Quản lý cấu hình tập trung.
    *   **Discovery Server (Eureka):** Danh bạ điện thoại của hệ thống.
*   **Business Services:** Các dịch vụ xử lý nghiệp vụ (Auth, User, Product...).
*   **Message Broker (Kafka):** Giao tiếp bất đồng bộ (Event-driven).
*   **Monitoring:** Prometheus & Grafana để theo dõi sức khỏe hệ thống.

---

## 2. Luồng vận hành hệ thống (Internal Flow)

Hãy tưởng tượng hệ thống như một nhà hàng lớn:

### Giai đoạn 1: Khởi động (Startup) - "Điểm danh"
1.  **Config Server** khởi động, đọc file cấu hình từ `config-repo`.
2.  **Discovery Server (Eureka)** khởi động, tạo ra một bảng danh bạ trống.
3.  **Các Microservices (Auth, User...)** khởi động:
    *   Chúng gọi lên **Config Server** để lấy mật khẩu DB, cấu hình Kafka.
    *   Sau đó, chúng gọi lên **Eureka** để thông báo: *"Tôi là Auth-Service, IP của tôi là 172.18.0.5, port 8081"*.

### Giai đoạn 2: Tiếp nhận yêu cầu (Request Flow)
Khi một User muốn xem sản phẩm:
1.  **Browser** gửi request đến **API Gateway** (Cổng 80).
2.  **Gateway** nhìn vào URL (ví dụ: `/api/products/...`).
3.  **Gateway** hỏi **Eureka**: *"Sếp ơi, ai đang giữ mảng Product?"*.
4.  **Eureka** trả lời: *"Thằng `product-service` ở địa chỉ nội bộ `172.18.0.7` nhé"*.
5.  **Gateway** chuyển tiếp request vào bên trong mạng Docker cho `product-service`.

---

## 3. Tại sao chúng ta cần "Chuẩn Production"?

Việc bạn chỉ code chạy được ở máy cá nhân (Local) và việc chạy trên Server thực tế là hai thế giới khác nhau.

### A. Port Isolation (Cô lập cổng)
*   **Tại sao:** Nếu bạn mở cổng 5432 của Database ra ngoài, hacker có thể dùng các tool tự động để dò mật khẩu (Brute-force).
*   **Giải pháp:** Đóng hết tất cả, chỉ mở cổng 80 (Gateway). Mọi thứ khác giao tiếp "ngầm" bên trong server.

### B. Data Persistence (Bảo toàn dữ liệu)
*   **Vấn đề:** Mặc định, nếu container Docker bị xóa, toàn bộ dữ liệu bên trong nó sẽ biến mất.
*   **Giải pháp:** Dùng **Volumes**. Chúng ta "gắn" một thư mục trên ổ cứng thật của server vào trong container. Dù container có chết, dữ liệu vẫn nằm an toàn trên ổ cứng.

### C. Health Checks (Kiểm tra sức khỏe)
*   **Vấn đề:** Đôi khi container vẫn đang chạy nhưng code bên trong bị "treo" (Deadlock).
*   **Giải pháp:** Docker sẽ định kỳ gửi lệnh "Ping" vào service. Nếu service không trả lời, Docker sẽ tự động khởi động lại nó.

---

## 4. Những "Hố tử thần" cần tránh (Common Pitfalls)

| Vấn đề | Tình trạng của bạn | Cách giải quyết |
| :--- | :--- | :--- |
| **Hardcoded URL** | Bạn đang dùng `localhost:8761` | Phải dùng tên Service `discovery-server:8761`. Trong Docker, `localhost` là chính nó, không phải server khác. |
| **Log bừa bãi** | Log ghi ra file hoặc console vô hạn | Phải giới hạn dung lượng log (`max-size`) để tránh làm sập server vì đầy ổ cứng. |
| **Secret Leak** | Để mật khẩu trong code | Luôn dùng biến môi trường `${DB_PASSWORD}` và nạp từ file `.env`. |

---

## 5. Lộ trình nâng cấp (Roadmap)

Để hệ thống thực sự "Pro", bạn nên nghiên cứu thêm:
1.  **Distributed Tracing (Zipkin/Sleuth):** Xem một request đi qua bao nhiêu service và chậm ở đâu. (Bạn đã bắt đầu có Zipkin - rất tốt!).
2.  **Circuit Breaker (Resilience4j):** Nếu `auth-service` sập, làm sao để cả hệ thống không sập theo?
3.  **CI/CD (GitHub Actions):** Tự động build Docker image và đẩy lên server mỗi khi bạn commit code.

---
> **Lời khuyên:** Đừng cố làm hoàn hảo mọi thứ ngay lập tức. Hãy tập trung vào việc **Cô lập mạng (Port)** và **Bảo toàn dữ liệu (Volumes)** trước, vì đó là nền móng của sự an toàn.
