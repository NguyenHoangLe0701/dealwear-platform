# 📕 CHI TIẾT LỖI DESERIALIZATION & LỘ TRÌNH CHUẨN HÓA REDIS

Tài liệu này phân tích nguyên nhân gây ra lỗi `MismatchedInputException` và đánh giá sự khác biệt giữa hệ thống Redis hiện tại so với tiêu chuẩn Production.

---

## 1. Phân tích lỗi Deserialization (Lỗi vừa gặp)

### 🔴 Hiện tượng
Lỗi `Unexpected token (START_OBJECT), expected VALUE_STRING` xảy ra khi Spring Data Redis cố gắng đọc dữ liệu từ Redis nhưng không hiểu định dạng.

### 🔴 Nguyên nhân kỹ thuật
*   **Polymorphic Type Handling:** `GenericJackson2JsonRedisSerializer` lưu kèm thông tin Class Java (ví dụ: `["com.dealwear.User", {...}]`).
*   **Xung đột phiên bản/Cấu hình:** Nếu Service A lưu dữ liệu có Type ID, nhưng Service B (hoặc Gateway) cấu hình ObjectMapper không mong đợi Type ID ở vị trí đó, Jackson sẽ bị "khớp" và crash.
*   **Dùng chung Key:** Nhiều service cùng ghi vào một Key nhưng định dạng Object khác nhau.

---

## 2. Rà soát Redis: Hiện tại vs. Production

| Tiêu chí | Trạng thái hiện tại (Local) | Tiêu chuẩn Production (Chuẩn 5 sao) | Mức độ cách biệt |
| :--- | :--- | :--- | :--- |
| **Cấu trúc** | Single Instance (Một thực thể duy nhất) | **Redis Cluster** (3 Master - 3 Slave) | 🔴 Cao |
| **Độ tin cậy** | Mất điện là mất dữ liệu (nếu không RDB) | **High Availability (HA)** - Tự động Failover | 🔴 Cao |
| **Phân vùng** | Dùng chung một "ao" dữ liệu | **Key Namespacing** (Phân vùng theo tiền tố) | 🟡 Trung bình |
| **Bảo mật** | Password mặc định/Yếu | **ACL (Access Control List)**, TLS Encryption | 🔴 Cao |
| **Serialization** | Tùy biến theo từng Service | **Standardized JSON** (Dùng chung cấu hình) | 🟡 Trung bình |

---

## 3. Lộ trình Triển khai (Roadmap)

### Giai đoạn 1: Khắc phục tức thời (Hiện tại)
- [x] **Flush Redis:** Xóa sạch dữ liệu rác để hệ thống chạy lại.
- [ ] **Standardize RedisConfig:** Tạo một thư viện chung (`common-lib`) định nghĩa `RedisTemplate` với một `ObjectMapper` duy nhất để tất cả service dùng chung.

### Giai đoạn 2: Cách ly dữ liệu (Sắp tới)
- [ ] **Implementing Namespacing:** Quy định mỗi service chỉ được ghi key có tiền tố của mình.
    *   Auth: `auth:session:{id}`
    *   Product: `prod:cache:{id}`
    *   Gateway: `gw:rate-limit:{ip}`

### Giai đoạn 3: Hardening (Chuẩn Production)
- [ ] **Redis Sentinel/Cluster:** Triển khai cụm Redis có khả năng tự phục hồi khi 1 node sập.
- [ ] **Monitoring:** Tích hợp Redis Exporter để đẩy thông số lên Grafana (theo dõi số lượng kết nối, tỷ lệ Cache Hit/Miss).
- [ ] **Persistence Tuning:** Cấu hình AOF (Append Only File) mỗi giây để đảm bảo không mất dữ liệu giao dịch.

---

## 4. Giải pháp đề xuất cho DealWear

Để không bao giờ gặp lại lỗi "giựt load" do Redis:

1.  **Sử dụng StringRedisTemplate:** Đối với các giá trị đơn giản, hãy dùng String để tránh lỗi Mapping của Jackson.
2.  **Explicit Type Mapping:** Thay vì để Jackson tự đoán Class, hãy cấu hình cụ thể các lớp được phép Deserialize (Whitelist).
3.  **Graceful Recovery:** Viết code xử lý ngoại lệ khi đọc Redis lỗi thì sẽ xóa Key đó đi và đọc lại từ Database (Cache Aside Pattern).

> [!IMPORTANT]
> Lỗi bạn vừa gặp là "tín hiệu" cho thấy hệ thống cần một thư viện chung quản lý cấu hình Redis để đảm bảo tính đồng nhất giữa các Microservices.
