# Cảnh Báo Đỏ: Phân Tích Các Lỗi "Chí Mạng" Sẽ Làm Sập Dự Án Trên Production VPS (Cập Nhật Toàn Diện)

Dự án hiện tại đã được tối ưu hóa rất tốt về mặt Cấu trúc (gỡ bỏ Kafka, Elasticsearch) để chạy mượt mà. Tuy nhiên, sau khi quét sâu toàn bộ Frontend và Backend, tôi phát hiện ra 6 "Tử huyệt" sau đây sẽ khiến hệ thống **chắc chắn 100% sập hoặc không thể sử dụng được** nếu đem thẳng lên Production.

---

## 1. Tử Huyệt Frontend: Hardcode Localhost (Lỗi Tĩnh Hóa API)
* **Tình trạng:** Khắp nơi trong mã nguồn Frontend (React/Vite), các biến `import.meta.env.VITE_API_URL` đang được dự phòng bằng giá trị `http://localhost:8080/api/v1`. Tệ hơn nữa, file `Dockerfile` của Frontend hoàn toàn không nhận cấu hình biến môi trường nào lúc `npm run build`.
* **Nguyên nhân sập:** Khi bạn build file tĩnh mang lên VPS (ví dụ domain `dealwear.vn`), trình duyệt của người dùng tải bộ code JS về máy của họ. Lúc này, JS sẽ gọi API vào... `http://localhost:8080`. Tức là máy tính của khách hàng tự gọi chính nó thay vì gọi máy chủ! Toàn bộ Web trắng xóa.
* **Cách khắc phục:** Truyền các tham số `ARG VITE_API_URL` và `ENV` vào trong `Dockerfile` của Frontend để Bake (nhúng) URL API thật của Production vào bộ code JS lúc Build.

## 2. Tử Huyệt Định Tuyến: Gateway gọi nhầm nhà (Lỗi 503 toàn hệ thống)
* **Tình trạng:** Trong file `gateway/src/main/resources/application.properties`, bạn đang dùng `SimpleDiscoveryClient` và map cứng các dịch vụ về IP: `http://localhost:8082`...
* **Nguyên nhân sập:** Khi chạy bằng Docker trên VPS, mỗi Service nằm trong một Container riêng. Từ bên trong container Gateway, chữ `localhost` có nghĩa là **chính cái container Gateway đó**. Gateway tự gọi chính mình và báo lỗi "Connection Refused / 503".
* **Cách khắc phục:** Đổi cấu hình thành biến môi trường có Fallback: `uri=${AUTH_SERVICE_URL:http://localhost:8082}`. Lúc chạy Docker Compose, ta truyền tên service vào (`http://auth-service:8082`).

## 3. Tử Huyệt CORS: Chặn Cửa Người Dùng (CORS Blocked)
* **Tình trạng:** Gateway đang cấu hình CORS cứng là `allowedOrigins=http://localhost:5173`.
* **Nguyên nhân sập:** Khi lên Production, người dùng truy cập bằng tên miền `dealwear.vn`. Gateway thấy không khớp `localhost:5173` nên khóa toàn bộ lệnh gọi API.
* **Cách khắc phục:** Chuyển thành cấu hình động `allowedOrigins=${ALLOWED_ORIGINS:http://localhost:5173}`.

## 4. Tử Huyệt Khởi Động: Lệ Thuộc File `.env` (Java Crash)
* **Tình trạng:** Code trong `AuthServiceApplication.java` đang quét tìm file `../../.env` lúc khởi động.
* **Nguyên nhân sập:** Khi đóng gói thành Docker Image, tuyệt đối KHÔNG ĐƯỢC ném file `.env` lên mạng. Nếu VPS chưa setup biến môi trường chuẩn trong Docker Compose, ứng dụng không tìm thấy chuỗi kết nối Database và sẽ vỡ mồm ngay lúc Boot.
* **Cách khắc phục:** Ở môi trường Production, biến môi trường phải do Docker Inject vào, đảm bảo Spring Boot ưu tiên lấy từ System/Env thay vì file.

## 5. Tử Huyệt RAM (OOM Killer): Bơm Bong Bóng Quá Căng
* **Tình trạng:** Trong file `docker-compose.yml`, bạn giới hạn RAM cho container là `limits: memory: 512M`. Đồng thời bơm `JAVA_OPTS: "-Xmx384m -Xms384m"`.
* **Nguyên nhân sập:** `-Xmx384m` chỉ là dung lượng RAM cho Heap. JVM còn xài thêm Off-Heap (Metaspace, Threads). Tổng RAM của App thường bằng `Heap + ~150MB` => **534MB**. Vì 534 > 512, Linux (OOM Killer) sẽ lập tức "Bắn bỏ" (Exit Code 137) container khi có tải.
* **Cách khắc phục:** Giảm `Heap (-Xmx)` xuống **50% - 60%** RAM Limit của Container (VD: `-Xmx256m`).

## 6. Tử Huyệt Đăng Nhập: Chặn Cookie Giao Dịch Đảo (SameSite)
* **Tình trạng:** Trình duyệt Chrome sẽ cấm chuyển Cookie (Mất Session/JWT) sang Backend nếu Frontend và Backend khác Origin mà thiếu cờ `Secure; SameSite=None`.
* **Nguyên nhân sập:** Trên HTTPS Production, Cookie Access Token từ Backend không dính được vào trình duyệt Frontend, khiến đăng nhập Google OAuth2 xong bị đá văng ra ngay lập tức.
* **Cách khắc phục:** Set cấu hình `${COOKIE_SECURE:false}` và `${COOKIE_SAMESITE:Lax}` vào `application.properties` để linh hoạt bật `true/None` trên VPS.
