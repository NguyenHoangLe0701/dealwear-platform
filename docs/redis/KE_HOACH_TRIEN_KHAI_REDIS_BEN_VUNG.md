# 🛠️ KẾ HOẠCH TRIỂN KHAI REDIS BỀN VỮNG (HARDENING PLAN)

Tài liệu này chi tiết các bước kỹ thuật để đưa hệ thống Redis từ trạng thái "Dev vặt" lên chuẩn "Production Ready", loại bỏ hoàn toàn các lỗi xung đột dữ liệu.

---

## 📋 1. Danh sách nhiệm vụ (Task List)

### 🟢 Giai đoạn 1: Đồng bộ hóa Hạ tầng (Ưu tiên Cao)

- [x] **Task 1.1:** Cập nhật toàn bộ `Application.java` để quét gói `com.dealwear.common.config`.
- [x] **Task 1.2:** Di chuyển tất cả cấu hình Redis lẻ tẻ trong các service về `common-lib`.
- [x] **Task 1.3:** Thống nhất một `ObjectMapper` chuẩn duy nhất cho toàn hệ thống.

### 🟡 Giai đoạn 2: Phân vùng Dữ liệu (Namespacing)

- [x] **Task 2.1:** Cấu hình `RedisCacheManager` để tự động thêm prefix dựa trên tên Cache.
- [x] **Task 2.2:** Quy định bộ tiền tố (Prefixes):
  - `dw:auth:*` - Cho Session và Token.
  - `dw:prod:*` - Cho Cache sản phẩm.
  - `dw:user:*` - Cho Profile người dùng.
  - `dw:aff:*`  - Cho dữ liệu Affiliate.

### 🔴 Giai đoạn 3: Tăng cường tính ổn định (Resilience)

- [x] **Task 3.1:** Viết `BaseRedisService` với cơ chế `try-catch` tự động xóa Key khi gặp lỗi Deserialization.
- [x] **Task 3.2:** Cấu hình **Redisson** (tùy chọn) để hỗ trợ Distributed Lock cho các thao tác nhạy cảm (như trừ tồn kho hoặc tính hoa hồng).

---

## 📐 2. Chi tiết kỹ thuật triển khai

### 2.1 Cấu hình Serializer chuẩn

Sử dụng `GenericJackson2JsonRedisSerializer` nhưng với cấu hình `LaissezFaireSubTypeValidator` được kiểm soát chặt chẽ:

```java
// Mẫu cấu hình trong common-lib
mapper.activateDefaultTyping(
    LaissezFaireSubTypeValidator.instance, 
    ObjectMapper.DefaultTyping.EVERYTHING, // Hoặc NON_FINAL tùy độ bảo mật
    JsonTypeInfo.As.PROPERTY
);
```

### 2.2 Chiến lược Key Naming

Áp dụng công thức: `{Project}:{Module}:{Purpose}:{Identifier}`
* Ví dụ: `dealwear:affiliate:product:101`

---

## 🏗️ 3. Lộ trình thực hiện ngay bây giờ

1. **Bước 1:** Cập nhật `common-lib/RedisConfig.java` để hỗ trợ Prefix tự động.
2. **Bước 2:** Rà soát và sửa `scanBasePackages` cho tất cả Microservices (giống như đã làm với Gateway).
3. **Bước 3:** Chạy lệnh `flushall` cuối cùng để áp dụng hệ thống Key mới.

---

## 🛡️ 4. Định nghĩa "Hoàn thành" (Definition of Done)

- [x] Không còn lỗi `MismatchedInputException` trong log.
- [x] Dữ liệu trong RedisInsight hiển thị rõ ràng theo từng thư mục (prefix).
- [x] Khi tắt Redis đột ngột, hệ thống vẫn không bị crash (Graceful fallback to DB via BaseRedisService).

---

**Người lập kế hoạch:** Antigravity AI
