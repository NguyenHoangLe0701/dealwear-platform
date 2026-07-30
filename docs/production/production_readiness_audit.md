# Báo Cáo Kiểm Tra Chuẩn Bị Lên Production (Production Readiness Audit)

Dưới đây là danh sách các lỗ hổng bảo mật và các vấn đề cấu hình cần khắc phục triệt để trước khi mang dự án DealWear Platform lên môi trường Production.

> [!WARNING]
> Môi trường Production là nơi trực tiếp tiếp xúc với người dùng thật và hacker. Các lỗi dưới đây nếu không sửa có thể dẫn đến rò rỉ dữ liệu (Data Breach) hoặc sập toàn bộ hệ thống.

---

## 1. 🚨 Rò rỉ thông tin nhạy cảm (Hardcoded Secrets)

**Mức độ nghiêm trọng:** Cao (High)

Hiện tại, trong dự án đang tồn tại một số file chứa mật khẩu thật hoặc khóa bí mật được lưu trực tiếp vào mã nguồn (Git):
- **File:** `infrastructure/helm/dealwear/local-secrets.yaml` chứa rõ ràng `dbPassword`, `redisPassword`, `jwtSecret`, `mailPassword`.
- **File:** `application.properties` của nhiều service chứa mặc định `INTERNAL_TOKEN:dealwear-internal-default-secret-key-2026`.

**Hậu quả:** Bất kỳ ai có quyền đọc Github Repository này (kể cả nhân viên cũ) đều có thể lấy được mật khẩu Database và cấu hình hệ thống, từ đó ăn cắp dữ liệu khách hàng.

**Cách khắc phục:**
1. Đưa `local-secrets.yaml` vào file `.gitignore` ngay lập tức.
2. Đổi toàn bộ JWT Secret, DB Password, Mail Password hiện tại.
3. Trên VPS/Production, sử dụng Kubernetes Secrets, HashiCorp Vault, hoặc GitHub Actions Secrets để bơm (inject) mật khẩu vào hệ thống trong lúc Deploy, tuyệt đối không commit mật khẩu lên Git.

---

## 2. 🛡️ Cấu hình CORS (Cross-Origin Resource Sharing) Quá Thoáng

**Mức độ nghiêm trọng:** Trung bình (Medium)

Thường trong môi trường Dev, chúng ta hay cấu hình `allowedOrigins("*")` trong Spring Cloud Gateway hoặc WebFlux để gọi API cho dễ. 
- Trên Production, nếu để `*`, bất kỳ website lạ nào cũng có thể gửi request đến API của bạn để gọi ké hoặc thực hiện tấn công CSRF.

**Cách khắc phục:**
Trong `Gateway` và các `WebSecurityConfig`, cần sửa lại chỉ cho phép đúng tên miền của bạn:
```java
configuration.setAllowedOrigins(Arrays.asList("https://dealwear.vn", "https://admin.dealwear.vn"));
```

---

## 3. 🚦 Thiếu Giới Hạn Tài Nguyên (Resource Requests/Limits) trên Kubernetes

**Mức độ nghiêm trọng:** Cao (High)

Hiện tại các file `deployment.yaml` của bạn chưa cấu hình `resources.requests` và `resources.limits`.
- Nếu Frontend gọi API tải ảnh quá nặng, Java Spring Boot có thể "ăn" cạn kiệt toàn bộ RAM của VPS.
- Hậu quả: Linux sẽ kích hoạt cơ chế `OOMKilled` (Out Of Memory) và giết chết toàn bộ các Pod khác hoặc sập cả VPS.

**Cách khắc phục:**
Bổ sung cấu hình này vào TẤT CẢ các file `deployment.yaml` của Kubernetes:
```yaml
resources:
  requests:
    memory: "256Mi"
    cpu: "200m"
  limits:
    memory: "512Mi" # Giới hạn RAM tối đa không được vượt quá
    cpu: "500m"
```

---

## 4. 🚪 Spring Boot Actuator Bị Phơi Bày

**Mức độ nghiêm trọng:** Cao (High)

Trong file cấu hình có:
```yaml
management:
  endpoints:
    web:
      exposure:
        include: health,info,prometheus,metrics
```
Nếu API Gateway không chặn đường dẫn `/actuator/prometheus` hoặc `/actuator/env` từ bên ngoài Internet, hacker có thể cào toàn bộ thông số kỹ thuật (Metrics) hệ thống để tìm điểm yếu, hoặc xem được biến môi trường.

**Cách khắc phục:**
- Chỉ cho phép mạng nội bộ (Internal Cluster IP) gọi vào `/actuator/**`.
- Cấu hình Spring Security chặn tất cả request từ bên ngoài vào đường dẫn chứa `/actuator`, chỉ cho phép IP của Prometheus Server truy cập.

---

## 5. 🗄️ Bảo Mật Database & Redis

**Mức độ nghiêm trọng:** Trung bình (Medium)

- **Supabase:** Đảm bảo bạn đã tắt chế độ kết nối trực tiếp (Direct Connection) hoặc cấu hình IP Allowlist (chỉ cho phép IP của máy chủ VPS được kết nối vào Database). Nếu không, ai biết mật khẩu cũng có thể truy cập Database từ nhà của họ.
- **Redis:** Redis trên K8s bắt buộc phải cài đặt `requirepass` (hiện tại trong file `redis.yaml` có cấu hình, nhưng cần đảm bảo mật khẩu này mạnh và ngẫu nhiên trên Production).

---

## 6. 🌐 Tối Ưu Hóa Kích Thước Docker Image

**Mức độ nghiêm trọng:** Thấp (Low) - Ảnh hưởng hiệu năng

Nếu Dockerfile đang copy toàn bộ mã nguồn và build bằng JDK bản Full, file image sẽ nặng hơn 500MB - 1GB. Việc kéo image mới trên Production mỗi khi Deploy sẽ tốn mạng và gây gián đoạn vài phút.

**Cách khắc phục:** 
Sử dụng Multi-stage build và JRE (Java Runtime Environment) thu gọn (Alpine) cho file Dockerfile:
```dockerfile
# Chỉ dùng JRE siêu nhẹ ở bước cuối
FROM eclipse-temurin:21-jre-alpine
COPY --from=build /app/target/*.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]
```
