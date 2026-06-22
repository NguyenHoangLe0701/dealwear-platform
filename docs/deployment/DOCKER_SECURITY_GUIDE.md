# 🛡️ Hướng Dẫn Bảo Mật Container: Chạy với User Thường (Non-root)

Tài liệu này giải thích chi tiết về việc triển khai cơ chế **Non-root User** và **Explicit Copying** cho hệ thống Docker của DealWear, nhằm giải quyết lỗi bảo mật **S6471** và **S6470** từ SonarQube.

---

## 1. Tại sao phải chạy Container bằng User thường? (S6471)

Mặc định, nếu không chỉ định, Docker sẽ chạy các tiến trình bên trong container bằng quyền **root** (UID 0).

### ⚠️ Rủi ro bảo mật

1. **Container Escape**: Nếu kẻ tấn công khai thác được một lỗ hổng trong ứng dụng, họ sẽ có quyền root bên trong container. Từ đó, họ có khả năng tấn công vào nhân (kernel) của máy chủ (Host OS) để chiếm quyền điều khiển toàn bộ server.
2. **Truy cập File System**: Tiến trình root trong container có thể đọc/ghi vào các volume được gắn từ máy chủ với quyền hạn cao nhất.
3. **Tuân thủ (Compliance)**: Các môi trường Production hiện đại thường cấm chạy container bằng quyền root.

### 💡 Giải pháp cho Java Microservices

Chúng ta áp dụng mô hình chuẩn 3 bước trong Dockerfile:

1. **Tạo User hệ thống**:
   ```dockerfile
   RUN addgroup -S dealwear && adduser -S dealwear -G dealwear
   ```

2. **Phân quyền thư mục**:
   ```dockerfile
   COPY --from=build /app/target/*.jar app.jar
   RUN chown -R dealwear:dealwear /app
   ```

3. **Chuyển đổi ngữ cảnh chạy**:
   ```dockerfile
   USER dealwear
   ```

---

## 2. Hạn chế Copy đệ quy (S6470)

Lỗi này xảy ra khi dùng `COPY . .` dẫn đến việc vô tình copy các file nhạy cảm như `.env`, `.git`, hoặc khóa bí mật vào trong Image.

### 💡 Giải pháp triển khai

1. **Sử dụng `.dockerignore`**: Loại bỏ triệt để các file rác và file nhạy cảm khỏi Build Context.
2. **Copy rõ ràng (Explicit Copy)**: Thay vì copy toàn bộ, chúng ta chỉ copy những thư mục cần thiết:
   ```dockerfile
   COPY pom.xml .
   COPY common-lib ./common-lib
   COPY service/auth-service ./service/auth-service
   ```

---

## 3. Giải pháp cho Nginx (Kỹ thuật Port-Mapping)

Nginx cần quyền root để chạy cổng 80/443. Để chạy với user thường, chúng ta dùng kỹ thuật:

1. **Cấu hình cổng cao (> 1024)**: Trong `nginx.conf`, đổi thành `listen 8080` và `listen 8443`.
2. **Di chuyển file hệ thống**: Chuyển file PID và các thư mục temp vào `/tmp` (nơi user thường có quyền ghi).
3. **Docker Compose Mapping**: Map cổng chuẩn bên ngoài vào cổng cao bên trong:
   ```yaml
   ports:
     - "80:8080"
     - "443:8443"
   ```

---

## 4. Chặn thực thi Script khi cài đặt Package (S6505)

Lỗi này cảnh báo về việc các trình quản lý gói (npm, yarn) có thể tự động chạy các script hậu cài đặt (`post-install`) từ các package bên thứ ba, vốn có thể chứa mã độc.

### 💡 Giải pháp triển khai
Sử dụng cờ `--ignore-scripts` khi cài đặt các dependency trong Dockerfile frontend:
```dockerfile
# Install dependencies (S6505: ignore scripts for security)
RUN npm ci --ignore-scripts
```

---

## 5. Quy tắc cho các thành viên

1. **Luôn có lệnh USER**: Không bao giờ để Dockerfile chạy bằng root.
2. **Luôn dùng .dockerignore**: Đảm bảo không mang file rác vào Image.
3. **Chỉ Copy cái cần thiết**: Hạn chế dùng `COPY . .`.

---

*Người soạn thảo: Antigravity AI Assistant*
*Ngày cập nhật: 10/05/2026*
