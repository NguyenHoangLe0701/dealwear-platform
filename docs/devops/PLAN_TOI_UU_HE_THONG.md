# 🛠️ Chiến lược Ổn định Hệ thống & Tối ưu Tài nguyên DealWear

Dựa trên phản hồi về tình trạng UI bị "giựt" (lag) và tài nguyên database bị chồng chéo, tôi đã phân tích và xác định các nguyên nhân chính cùng giải pháp xử lý triệt để.

## 1. Nguyên nhân Gây Lag & Chồng chéo (Root Causes)

### ⚠️ Quá tải Kết nối Database (Supabase Free Tier)
*   **Vấn đề:** Tổng số kết nối tối đa (`maximum-pool-size`) của tất cả các service (Auth, User, Product, Notification, Affiliate) cộng lại đang vượt quá **30-40 kết nối**. Trong khi đó, gói Free của Supabase chỉ cho phép tối đa **20 kết nối**.
*   **Hậu quả:** Các service tranh giành kết nối, dẫn đến lỗi "Connection Timeout", làm cho UI không nhận được dữ liệu kịp thời và gây hiện tượng giật lag do cơ chế retry của Axios.

### ⚠️ Cạn kiệt Tài nguyên Local (RAM/CPU)
*   **Vấn đề:** Đang chạy cùng lúc ~8-9 tiến trình Java (Microservices + Discovery Server + Gateway) và Node.js. Mỗi tiến trình Java chiếm trung bình 400-600MB RAM.
*   **Hậu quả:** Hệ thống bị tràn RAM (Swap), làm giảm tốc độ xử lý của CPU và gây lag toàn bộ máy tính.

### ⚠️ Công nghệ Chồng chéo (Infrastructure Overhead)
*   **Vấn đề:** Đang chạy **Eureka (Discovery Server)** và **Config Server** trên máy local. 
*   **Hậu quả:** Hai service này tiêu tốn khoảng **800MB RAM** nhưng không mang lại lợi ích lớn khi chạy development trên 1 máy duy nhất.

---

## 2. Các Bước Triển khai Tối ưu

### Bước 1: Thu hẹp Connection Pool cho Database
Giảm số lượng kết nối tối đa của mỗi service xuống mức tối thiểu (2 kết nối) để đảm bảo tổng số luôn < 20.

| Service | Pool cũ | Pool mới |
| :--- | :--- | :--- |
| Auth Service | 5 | **2** |
| User Service | 5 | **2** |
| Product Service | 5 | **2** |
| Notification Service | 5 | **2** |
| Affiliate Service | 10 | **3** |
| **Tổng cộng** | **30** | **11** (An toàn < 20) |

### Bước 2: Loại bỏ Eureka & Config Server (Local Dev Mode)
*   Cấu hình các Service gọi trực tiếp qua URL cố định hoặc Gateway thay vì tra cứu qua Eureka.
*   Chuyển cấu hình từ Config Server về file `application.yml` nội bộ của từng service.

### Bước 3: Tối ưu Frontend Request
*   Kiểm tra và giảm tần suất polling (nếu có) trong `ShopContext` và `ProductContext`.
*   Sử dụng Cache (React Query hoặc Local Storage) để tránh gọi API lặp lại quá nhiều lần.

---

## 3. Danh sách Công việc Cụ thể (Task List)

- [ ] **Tối ưu Database Config:** Cập nhật file `.env` hoặc `application.properties` của tất cả các service.
- [ ] **Tối ưu RAM:** Dừng Eureka Server và cập nhật các service để không đăng ký vào Eureka.
- [ ] **Kiểm tra Logs:** Theo dõi log của Gateway để phát hiện các request bị treo.

> [!IMPORTANT]
> Việc giảm Pool size là ưu tiên số 1 để giải quyết lỗi kết nối Database ngay lập tức.
