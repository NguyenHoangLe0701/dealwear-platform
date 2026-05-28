# 📋 CHECKLIST THỰC THI THỰC TẾ: BẢO TRÌ PHẦN MỀM

Tài liệu này là **Danh sách công việc (To-Do List)** chi tiết nhất để đưa module Bảo Trì Phần Mềm của bạn từ mức 95% hiện tại lên mức 100% (Chuẩn Production tuyệt đối). Khi bạn làm xong bước nào, hãy đánh dấu `[x]` vào ô tương ứng.

---

## ⏳ GIAI ĐOẠN 1: BẢO VỆ DỮ LIỆU (DATA SAFETY)

### [ ] Task 1: Viết Script Tự động Backup Database PostgreSQL
* **Tại sao chuẩn Production cần cái này?**
  Mọi hệ thống lớn đều phải dự phòng trường hợp cháy nổ server hoặc hacker xóa dữ liệu. Việc backup thủ công là không thể chấp nhận được, nó phải diễn ra tự động và định kỳ (vd: mỗi đêm).
* **Chi tiết cần triển khai:**
  1. Tạo thư mục `infrastructure/backup/` trong source code.
  2. Viết file `backup-db.sh` chứa lệnh dump data từ PostgreSQL (dùng `pg_dump`).
  3. Thiết lập Cronjob trên hệ điều hành máy chủ để kích hoạt file `backup-db.sh` này mỗi ngày vào lúc ít người dùng nhất (2h sáng).
* **Xây xong thì cần làm gì tiếp?**
  - Chạy thử script 1 lần bằng tay để đảm bảo file `.sql` được sinh ra trong folder. Chụp ảnh màn hình folder chứa file `.sql` đó để đưa vào báo cáo (Hình 7).

### [ ] Task 2: Nắm vững lệnh Khôi phục (Restore / Disaster Recovery)
* **Tại sao chuẩn Production cần cái này?**
  Có file Backup mà không biết cách Restore thì việc Backup trở nên vô nghĩa. Kỹ năng khôi phục sau thảm họa (Disaster Recovery) là bài test năng lực thực sự của kỹ sư Vận hành.
* **Chi tiết cần triển khai:**
  1. Viết và ghi chú lại dòng lệnh Restore (vd: `cat backup_file.sql | docker exec -i postgres-db psql -U postgres dealwear_db`).
  2. Không cần đưa lệnh này vào script tự động, vì Restore là hành động mang tính rủi ro cao, bắt buộc phải do con người (Admin) chủ động xác nhận và gõ lệnh.
* **Xây xong thì cần làm gì tiếp?**
  - Copy lệnh này dán vào mục Q&A Tips trong báo cáo. Luyện tập gõ thử trên máy tính của bạn cho quen tay để khi giảng viên hỏi, bạn có thể gõ ngay lập tức trên máy chiếu.

---

## ⏳ GIAI ĐOẠN 2: CHẤT LƯỢNG MÃ NGUỒN & CI/CD

### [ ] Task 3: Chạy SonarQube Local & Lấy kết quả
* **Tại sao chuẩn Production cần cái này?**
  Code chạy đúng chức năng chưa chắc đã là code bền vững. SonarQube phân tích sâu mã nguồn để chỉ ra lỗi bảo mật tiềm ẩn, code dư thừa (Code Smell) và độ bao phủ của Test (Test Coverage).
* **Chi tiết cần triển khai:**
  1. Khởi động 1 container SonarQube độc lập (dùng lệnh docker run nhanh trên máy).
  2. Gõ lệnh Maven quét qua thư mục code (vd: `mvn clean verify sonar:sonar...`) để đẩy dữ liệu lên máy chủ SonarQube.
* **Xây xong thì cần làm gì tiếp?**
  - Mở localhost:9000, chụp ngay giao diện Dashboard chữ "Passed" màu xanh và các biểu đồ chất lượng code (Hình 2). Sau khi chụp xong, bạn có thể xóa container SonarQube để tiết kiệm RAM.

### [ ] Task 4: Kích hoạt chạy CI/CD Pipeline trên GitHub
* **Tại sao chuẩn Production cần cái này?**
  Để chứng minh với hội đồng là file `.github/workflows/ci-cd-pipeline.yml` khổng lồ của bạn thực sự hoạt động ổn định, chứ không phải code đi copy.
* **Chi tiết cần triển khai:**
  1. Tạo 1 Commit nhỏ lên nhánh `main` (có thể chỉ cần sửa 1 dấu cách trong file README).
  2. Push code lên GitHub.
* **Xây xong thì cần làm gì tiếp?**
  - Truy cập ngay vào tab **Actions** trên repo GitHub của bạn, theo dõi nó Build Backend, Build Frontend và đóng gói Docker Image thành công. Chụp bức ảnh "full xanh" toàn tập (Hình 1).

---

## ⏳ GIAI ĐOẠN 3: GIÁM SÁT CHỦ ĐỘNG (PROACTIVE MONITORING)

### [ ] Task 5: Cấu hình Alerting (Báo động qua Telegram) trong Grafana
* **Tại sao chuẩn Production cần cái này?**
  Bảo trì "thụ động" là Admin phải trực màn hình mới biết lỗi. Bảo trì "chủ động" (Proactive) là hệ thống tự réo gọi Admin khi sắp chết. Việc có Alerting nâng tầm dự án của bạn lên mức tuyệt đối.
* **Chi tiết cần triển khai:**
  1. Tạo 1 con Bot trên Telegram qua `@BotFather`. Tạo 1 Group Chat Telegram cho "Team Admin Dealwear".
  2. Mở Grafana (`localhost:3000`), cấu hình Contact Point trỏ vào API của Bot Telegram.
  3. Tạo 1 **Alert Rule**: Báo động khi API trả về mã lỗi 500 vượt quá 10 lần trong 1 phút, hoặc CPU máy chủ > 90%.
* **Xây xong thì cần làm gì tiếp?**
  - Dùng Postman (bộ test BVA) bắn dồn dập vào hệ thống để cố tình tạo tải nặng hoặc tạo lỗi. Chờ điện thoại rung lên và chụp màn hình đoạn chat Bot gửi cảnh báo (Hình 8).

---

## 🎯 TỔNG KẾT: THU HOẠCH & NỘP BÀI (HARVEST)

### [ ] Task 6: Thu thập đủ 9 bức ảnh và hoàn thành Word/PDF
* **Chi tiết cần triển khai:** 
  1. Chạy full dự án bằng lệnh `docker-compose up -d`.
  2. Bơm dữ liệu giả lập (dùng Postman Runner).
  3. Dựa theo hướng dẫn trong file `HUONG_DAN_BAO_CAO.md`, vào từng giao diện (Grafana, Zipkin, Loki) để chụp 9 bức ảnh huyền thoại.
* **Xây xong thì cần làm gì tiếp?**
  - Đóng gói file PDF. Chúc mừng bạn đã hoàn tất 100% môn Bảo trì phần mềm xuất sắc nhất khoa!
