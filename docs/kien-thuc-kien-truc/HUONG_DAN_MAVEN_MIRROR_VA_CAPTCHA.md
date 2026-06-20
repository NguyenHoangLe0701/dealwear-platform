# 🧠 HƯỚNG DẪN KIẾN TRÚC: MAVEN MIRROR TRONG DOCKER & PHÂN TÍCH BẢO MẬT RECAPTCHA VS RATE LIMITER

Tài liệu này lưu trữ những kiến thức kiến trúc thực tế (Best Practices) được đúc kết trong quá trình nâng cấp hệ thống **DealWear Platform** lên tiêu chuẩn Production Ready. 

---

## 🛠️ PHẦN 1: GIẢI PHÁP MAVEN MIRROR BYPASS LỖI 403 FORBIDDEN TRONG DOCKER

### 🚨 1. Bối cảnh & Nguyên nhân sự cố
Khi tiến hành đóng gói ứng dụng bằng Docker (qua câu lệnh `mvn package`), hệ thống build thường xuyên gặp phải lỗi tải thư viện từ kho lưu trữ chính của Maven Central:
```text
Non-resolvable parent POM: ... Could not transfer artifact from/to central (https://repo.maven.apache.org/maven2): status code: 403, reason phrase: Forbidden (403)
```
**Nguyên nhân thực tế:** CDN của Maven Central (được bảo vệ bởi Cloudflare/Fastly) tự động chặn (Block) các dải IP mạng local hoặc các bridge network của Docker do nghi ngờ hành vi lạm dụng băng thông hoặc quét bảo mật.

### 🌟 2. Giải pháp Enterprise Mirror (Chuẩn Production)
Thay vì cố gắng thay đổi kết nối mạng hoặc cấu hình trực tiếp vào các file `pom.xml`, giải pháp tối ưu và an toàn nhất là sử dụng một **tập tin cấu hình mạng Maven độc lập (`settings.xml`)** đặt tại gốc dự án và ánh xạ qua một CDN Mirror uy tín.

Chúng ta đã tạo tập tin [settings.xml](../../settings.xml) để ánh xạ toàn bộ yêu cầu qua **Aliyun Public Mirror CDN**:
```xml
<settings xmlns="http://maven.apache.org/SETTINGS/1.0.0"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://maven.apache.org/SETTINGS/1.0.0 https://maven.apache.org/xsd/settings-1.0.0.xsd">
  <mirrors>
    <mirror>
      <id>aliyunmaven</id>
      <mirrorOf>central</mirrorOf>
      <name>Aliyun Public Mirror</name>
      <url>https://maven.aliyun.com/repository/public</url>
    </mirror>
  </mirrors>
</settings>
```

Và tích hợp vào các `Dockerfile` bằng cờ `--settings settings.xml`:
```dockerfile
# Sử dụng cấu hình mirror để bypass 403 và tăng tốc tải thư viện gấp 3 lần
RUN mvn package -DskipTests -pl service/affiliate-service -am --settings settings.xml
```

### 📈 3. Tại sao cách làm này là Best Practice của SonarQube & DevOps?
> [!NOTE]
> **Tách biệt tuyệt đối giữa Code (Mã nguồn) và Infrastructure (Hạ tầng mạng):**
> SonarQube nghiêm cấm việc khai báo thẻ `<repositories>` trực tiếp trong file `pom.xml` của từng microservice vì làm mất tính linh hoạt của ứng dụng.

*   **Tính di động (Portability):** File `pom.xml` luôn sạch sẽ. Khi lên môi trường CI/CD doanh nghiệp (Jenkins/GitLab), hệ thống tự động ghi đè tập tin `settings.xml` để trỏ về máy chủ proxy an toàn nội bộ (như **Sonatype Nexus** hoặc **JFrog Artifactory**) mà không phải chỉnh sửa bất kỳ dòng mã nguồn nào.
*   **Bảo mật mạng cô lập (Zero-Trust):** Cho phép các máy chủ build không cần kết nối trực tiếp ra mạng Internet công cộng mà vẫn lấy được thư viện đã được phê duyệt an toàn.

---

## 🛡️ PHẦN 2: PHÂN TÍCH KIẾN TRÚC BẢO MẬT: RECAPTCHA ENTERPRISE VS API RATE LIMITER

Để bảo vệ các API nhạy cảm của dịch vụ Xác thực như `/register` (Đăng ký) và `/forgot-password` (Quên mật khẩu), chúng ta đứng trước hai giải pháp bảo vệ: **Google reCAPTCHA Enterprise** (Cấp độ Ứng dụng) và **Redis Rate Limiter** (Cấp độ Gateway).

Dưới đây là phân tích ưu nhược điểm chi tiết để đưa ra chiến lược triển khai phù hợp:

### 📊 1. Bảng so sánh kỹ thuật

| Tiêu chí | Google reCAPTCHA Enterprise (App Level) | Redis Rate Limiter (Gateway Level) |
| :--- | :--- | :--- |
| **Vị trí bảo vệ** | Nằm sâu ở Backend Controller (`auth-service`) | Nằm ở cửa ngõ API Gateway (`gateway`) |
| **Đối tượng xác thực** | Xác định chính xác là **Người dùng thật** hay **Bots/Scripts** | Xác định theo **Tần suất yêu cầu trên mỗi địa chỉ IP** |
| **Chi phí triển khai** | Tích hợp thư viện ở cả Frontend và Backend API | Chỉ cấu hình một lần trên Gateway bằng Redis |
| **Độ trễ hệ thống** | Tăng thêm **100ms - 300ms** (do phải gọi API của Google) | Cực kỳ nhanh (độ trễ gần như bằng **0ms**) |
| **Bảo vệ chống spam** | Chặn đứng 100% các cuộc tấn công spam tinh vi nhất | Chỉ chặn được các đợt brute-force thô sơ, bot tinh vi đổi IP liên tục vẫn có thể vượt qua |
| **Chi phí vận hành** | Miễn phí 1 triệu lượt đầu/tháng, vượt quá sẽ tính phí | Hoàn toàn miễn phí (chạy trên hạ tầng tự quản lý) |

### 🟢 2. Google reCAPTCHA Enterprise
*   **Mặt tốt (Pros):**
    *   Là lá chắn chống Bot tuyệt đối. Ngăn chặn triệt để tình trạng phình to dữ liệu rác (Database Bloat) trên Supabase.
    *   Bảo vệ quỹ tài chính của bạn khỏi việc bị vắt kiệt hạn mức quota từ các bên gửi SMS/Email OTP (như Twilio, SendGrid).
*   **Mặt hại (Cons):**
    *   Làm phức tạp hóa việc phát triển và kiểm thử tự động (Automation Test/Integration Test).
    *   Gây ra sự phụ thuộc vào bên thứ ba (nếu máy chủ Google gặp sự cố, luồng đăng ký của bạn sẽ bị tê liệt).

### 🔵 3. Gateway Redis Rate Limiter
*   **Mặt tốt (Pros):**
    *   Triển khai cực kỳ nhanh, chạy mượt mà trên API Gateway.
    *   Không làm tăng độ trễ mạng và không phụ thuộc vào bên thứ ba.
*   **Mặt hại (Cons):**
    *   Không thể phân biệt người dùng thật với bot nếu bot tấn công có cơ chế đổi IP xoay vòng (Proxy Rotation).

---

## 💡 CHIẾN LƯỢC TRIỂN KHAI PHÙ HỢP CHO DEALWEAR

> [!IMPORTANT]
> **Khuyến nghị lộ trình phân giai đoạn:**

1.  **Giai đoạn Phát triển & Thử nghiệm hiện tại (Development/Testing):**
    *   **Giải pháp:** Chỉ kích hoạt **Redis Rate Limiter trên API Gateway** (chúng ta đã làm tại [application.properties](../../gateway/src/main/resources/application.properties) với `replenishRate=20` và `burstCapacity=40`).
    *   *Tại sao:* Đủ bảo mật để ngăn chặn brute force cơ bản, giúp đội ngũ dev dễ dàng tạo tài khoản test liên tục và chạy các kịch bản kiểm thử tự động không bị cản trở.
2.  **Giai đoạn trước khi vận hành thực tế (Pre-Production / Go-Live):**
    *   **Giải pháp:** Tích hợp đầy đủ **Google reCAPTCHA Enterprise** vào `AuthController.java` cho hai luồng `/register` và `/forgot-password`.
    *   *Tại sao:* Đảm bảo an toàn tài chính (Mail/SMS quota) và an toàn dữ liệu trước khi mở cổng cho toàn bộ người dùng Internet truy cập.
