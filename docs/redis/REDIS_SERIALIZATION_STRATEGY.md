# 🛡️ Chiến lược Quản lý Redis & Serialization - Chuẩn Production

## 1. Phân tích sự cố (Post-Mortem)

### 🚨 Lỗi: `MismatchedInputException: Unexpected token (START_OBJECT)...`
Lỗi này xảy ra khi Jackson (thư viện JSON) cố gắng giải mã dữ liệu từ Redis nhưng cấu hình hiện tại của code không khớp với định dạng dữ liệu đang lưu trong Redis.

**Nguyên nhân gốc rễ:**
*   **Default Typing:** Hệ thống đang sử dụng `GenericJackson2JsonRedisSerializer` với cơ chế lưu tên Class vào JSON (ví dụ: `["com.dealwear.UserDto", {...}]`).
*   **Sự không đồng nhất:** Khi bạn thay đổi code (đổi tên DTO, đổi package) hoặc thay đổi cấu hình Jackson giữa các Microservices, dữ liệu cũ trong Redis trở thành "độc" (poisoned data). Service mới không hiểu định dạng của Service cũ viết ra.

---

## 2. Hướng giải quyết chuẩn Production (Roadmap)

Để hệ thống đạt độ ổn định cao (Production-Ready), chúng ta cần thay đổi tư duy từ "tiện lợi" sang "bền bỉ".

### Bước 1: Triển khai "Lá chắn" lỗi (Resilience)
Không bao giờ để lỗi Redis làm sập luồng xử lý chính của ứng dụng.
*   **Hành động:** Triển khai `CacheErrorHandler`. Khi Redis lỗi, ứng dụng phải log lại và tự động truy vấn xuống Database (Fallback to DB).
*   **Lợi ích:** UI không bao giờ bị trống hoặc quay vòng tròn vô tận khi Redis gặp sự cố.

### Bước 2: Chuẩn hóa DTO và Package (Structure)
Trong Microservices, việc nhiều service cùng đọc/ghi một vùng cache là rất phổ biến.
*   **Hành động:** Di chuyển toàn bộ các DTO dùng chung cho Cache vào `common-lib`. Đảm bảo tất cả các service dùng chung một "ngôn ngữ" DTO (cùng package name).
*   **Lợi ích:** Tránh lỗi "Class Not Found" khi Service A đọc dữ liệu của Service B.

### Bước 3: Chiến lược Gắn phiên bản Cache (Versioning)
Đây là kỹ thuật quan trọng nhất để deploy mà không gây lỗi.
*   **Hành động:** Luôn đặt hậu tố phiên bản cho tên Cache.
    *   *Kém:* `@Cacheable(value = "products")`
    *   *Chuẩn:* `@Cacheable(value = "products_v1")`
*   **Khi nào đổi version?** Khi bạn thay đổi cấu trúc DTO hoặc thay đổi logic nghiệp vụ của dữ liệu đó. Việc đổi lên `_v2` sẽ tạo ra một vùng nhớ mới, dữ liệu cũ `v1` sẽ tự hết hạn và không gây lỗi cho code mới.

---

## 3. Đề xuất tối ưu hơn (Architectural Proposal)

Nếu bạn muốn một hệ thống thực sự "bất tử" trước các thay đổi, tôi đề xuất chuyển dịch theo hướng sau:

### 🏆 Đề xuất: Manual JSON Serialization (The "String" Strategy)
Thay vì dùng `@Cacheable` tự động cho mọi thứ, hãy ưu tiên dùng `StringRedisTemplate` cho các dữ liệu quan trọng giữa các Microservices.

1.  **Lưu trữ:** Luôn lưu dưới dạng **String JSON thuần túy** (không kèm tên Class).
2.  **Xử lý:** Mỗi service tự dùng `ObjectMapper` của mình để chuyển đổi JSON đó thành DTO tương ứng.
3.  **Tại sao tối ưu hơn?**
    *   **Decoupling:** Service A có thể đổi tên class thoải mái, miễn là các trường dữ liệu JSON vẫn giống nhau, Service B vẫn đọc được bình thường.
    *   **Performance:** Tránh việc Jackson phải quét và kiểm tra Type ID phức tạp.
    *   **Security:** Tránh các lỗ hổng bảo mật liên quan đến việc thực thi code từ xa thông qua `@class` trong JSON.

## 4. Danh sách việc cần làm ngay (Action Items)

- [ ] **Sửa `RedisConfig`**: Thêm `CacheErrorHandler` (Đã có mẫu code).
- [ ] **Quy hoạch Cache Name**: Cập nhật các hằng số Cache trong `common-lib` kèm theo version (v1, v2).
- [ ] **Dọn dẹp**: Thực hiện `FLUSHALL` trên môi trường Dev sau khi áp dụng cấu hình mới.

---
*Tài liệu này thuộc hệ thống tài liệu kỹ thuật DealWear Platform.*
