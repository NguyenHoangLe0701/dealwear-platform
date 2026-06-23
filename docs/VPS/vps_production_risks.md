# Phân tích Rủi ro Hạ tầng VPS trên Môi trường Production

Tài liệu này phân tích chi tiết 4 rủi ro "trí mạng" về mặt hạ tầng máy chủ (VPS) khi đưa hệ thống DealWear Affiliate lên môi trường Production, kèm theo các giải pháp phòng chống chuẩn xác.

## 1. OOM Killer (Cạn Kiệt RAM)
- **Kịch bản:** VPS giá rẻ (thường từ 1-2GB RAM) phải gánh vác cùng lúc Spring Boot, PostgreSQL, Redis và Nginx. Do bản chất Java (JVM) luôn cố gắng cấp phát thêm RAM để tối ưu tốc độ, khi bộ nhớ vật lý cạn kiệt, hệ điều hành Linux sẽ kích hoạt "OOM Killer" (Out-of-Memory) và tự động "giết" tiến trình tiêu thụ nhiều RAM nhất – thường chính là Spring Boot.
- **Hậu quả:** Ứng dụng đột ngột sập (Crash) không báo trước, hệ thống bị gián đoạn hoàn toàn.
- **Giải pháp bắt buộc:**
  1. **Tạo SWAP File:** Tạo thêm 2GB - 4GB RAM ảo (SWAP) trên ổ cứng SSD để làm "phao cứu sinh" ngăn OS tự động tắt app khi RAM vật lý bị đầy.
  2. **Giới hạn RAM cho JVM:** Không để Java tự do cấp phát RAM vô hạn. Bắt buộc thêm cờ giới hạn (`-Xms512m -Xmx1024m`) vào lệnh chạy `.jar` hoặc trong `Dockerfile` để ép JVM tự động dọn rác (Garbage Collection) khi chạm ngưỡng.

## 2. Disk Exhaustion (Tràn Ổ Cứng Do Rác Log)
- **Kịch bản:** Hệ thống chạy 24/7 sinh ra hàng ngàn dòng log mỗi phút. Nếu chạy bằng Docker, Docker daemon mặc định cũng lưu lại vô thời hạn toàn bộ log in ra màn hình console. Sau vài tháng, các file log này có thể phình to lên hàng chục GB.
- **Hậu quả:** Khi dung lượng ổ cứng đạt 100%, Database (PostgreSQL/Redis) sẽ gặp lỗi "No space left on device" và sập ngay lập tức. Toàn bộ các lượt click và đơn hàng mới sẽ không thể ghi nhận.
- **Giải pháp bắt buộc (Log Rotation):**
  1. **Với Spring Boot:** Cấu hình `logback-spring.xml` để chia cắt file log theo ngày (RollingFileAppender) và chỉ giữ lại (Max History) log của 7 - 14 ngày gần nhất.
  2. **Với Docker:** Sửa cấu hình trong `/etc/docker/daemon.json` với tham số `"max-size": "10m"` và `"max-file": "3"` để khống chế triệt để dung lượng log của từng container.

## 3. Zero Backup Strategy (Mất Trắng Dữ Liệu)
- **Kịch bản:** Các sự cố vật lý (cháy nổ Data Center), Hacker tấn công mã hóa tống tiền (Ransomware), hoặc kỹ sư thao tác nhầm (gõ `DROP DATABASE` vào production).
- **Hậu quả:** Mất vĩnh viễn toàn bộ thông tin hệ thống, tài khoản, số dư hoa hồng, và lịch sử đối soát của user. Doanh nghiệp gần như phải đập đi làm lại.
- **Giải pháp bắt buộc (Chiến lược 3-2-1):**
  1. **Tự động xuất (Dump) DB:** Viết Bash Script chạy bằng `Cronjob` trên Linux (ví dụ vào 03:00 sáng hàng ngày) để tự động dùng `pg_dump` xuất toàn bộ Database ra file `.sql`.
  2. **Upload ra ngoài (Offsite Backup):** Script phải tự động nén file (tar.gz) và đẩy lên một ổ lưu trữ đám mây riêng biệt (VD: AWS S3, Google Drive, Server FTP khác). **Tuyệt đối không lưu bản backup trên cùng một VPS đang chạy hệ thống.**

## 4. Security Vulnerabilities (Mở Toang Cổng Cho Botnet)
- **Kịch bản:** VPS vừa được cấp phát Public IP đã lập tức trở thành mục tiêu của hàng triệu con bot rà quét tự động 24/7. Chúng dò các cổng mặc định: 22 (SSH), 5432 (Postgres), 6379 (Redis).
- **Hậu quả:** Hacker dò tìm thành công mật khẩu bằng kỹ thuật Brute-force -> Chiếm toàn quyền điều khiển máy chủ, cài cắm mã độc đào coin (Miner), hoặc đánh cắp/xóa Database.
- **Giải pháp bắt buộc:**
  1. **Đổi Cổng SSH mặc định:** Sửa file `/etc/ssh/sshd_config`, chuyển đổi cổng 22 sang một số ngẫu nhiên lớn (VD: 8292).
  2. **Chặn Password Authentication:** Vô hiệu hóa tính năng đăng nhập Root bằng mật khẩu, ép buộc chỉ được truy cập qua SSH Key (file `.pem` hoặc `.pub`).
  3. **Tường Lửa UFW & Nginx:** Cấu hình tường lửa UFW chặn toàn bộ luồng truy cập trực tiếp từ bên ngoài vào cổng của DB, Redis, Spring Boot (Chỉ cho phép các container/tiến trình nội bộ VPS liên lạc với nhau). Người dùng bên ngoài bắt buộc phải đi qua Nginx Reverse Proxy (cổng 80/443) đã được mã hóa bằng chứng chỉ SSL (HTTPS).
