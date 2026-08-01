# 🛡️ BÁO CÁO RÀ SOÁT CAO CẤP GIAI ĐOẠN 5: AN TOÀN DỮ LIỆU & VẬN HÀNH DÀI HẠN (DISASTER RECOVERY & PHASE 5 AUDIT)

**Hệ thống phân tích:** DealWear Platform Enterprise Operations (Database Backups, Log Storage Policy, Graceful Shutdown, Zero-Downtime Deployment)  
**Mục tiêu:** Nhận diện các nguyên nhân rủi ro gây **MẤT DỮ LIỆU VĨNH VIỄN (DATA LOSS)** hoặc **ĐẦY Ổ CỨNG VPS (DISK FULL CRASH)** khi vận hành thực tế trên 6 tháng.

---

## 📌 Executive Summary (Tóm Tắt Rủi Ro Giai Đoạn 5)

```mermaid
graph TD
    A[Rủi ro vận hành dài hạn Phase 5] --> B[1. Mất sạch dữ liệu: Thiếu Cron Job sao lưu DB pg_dump lên Cloud]
    A --> C[2. Đầy 100% SSD VPS: Log Docker phình to hàng chục GB do thiếu Rotation Limit]
    A --> D[3. Mất dữ liệu khi Restart: Mất Graceful Shutdown 30s khi Deploy code mới]
```

---

## 🚨 NHÓM RỦI RO VẬN HÀNH & AN TOÀN DỮ LIỆU TẦNG SÂU

### 🔴 1. Nguy Cơ Mất Sạch Dữ Liệu Khách Hàng & Hoa Hồng (Thiếu Disaster Recovery Backup)
* **Vị trí**: Cơ sở dữ liệu PostgreSQL trên Production Server.
* **Rủi ro**: 
  - Toàn bộ tài khoản người dùng, hoa hồng Shopee Affiliate, sổ sách đối soát đều lưu trong PostgreSQL.
  - Hiện tại dự án **chưa có kịch bản sao lưu dữ liệu tự động (`pg_dump` Cron Job)**.
  - Nếu VPS bị chết ổ cứng SSD, ransomware mã hóa dữ liệu hoặc lỗi thao tác của admin, toàn bộ dữ liệu nền tảng sẽ **BỊ MẤT VĨNH VIỄN KHÔNG THỂ KHÔI PHỤC**.
* **Giải pháp khắc phục**:
  - Viết kịch bản Bash Script `backup-db.sh` chạy `pg_dump` tự động lúc 03:00 AM hàng ngày, nén `.tar.gz` và đẩy về Google Drive / Amazon S3 bucket.

---

### 🔴 2. Sập Hệ Thống Do Tràn 100% Ổ CỨNG VPS (`No space left on device`)
* **Vị trí**: Cấu hình Docker Logging Driver & Logback.
* **Rủi ro**:
  - Một số container không cấu hình giới hạn kích thước log (`max-size: 10m`, `max-file: 3`).
  - Khi một Microservice gặp sự cố mạng và ném log liên tục trong 3-5 ngày, tệp log của Docker daemon sẽ phình to lên **30GB - 50GB**, ăn trần ổ cứng VPS.
  - Khi SSD đầy 100%, PostgreSQL, Docker và Nginx sẽ **đồng loạt sập vĩnh viễn không thể restart**.
* **Giải pháp khắc phục**:
  - Áp dụng cấu hình `logging: *default-logging` cho 100% tất cả các container trong `docker-compose.yml` & `docker-compose.prod.yml`.

---

### 🟠 3. Mất Dữ Liệu Đang Xử Lý Khi Deploy Mã Nguồn Mới (Graceful Shutdown Failure)
* **Vị trí**: `AffiliateSyncJob.java` & cấu hình `docker-compose.prod.yml`.
* **Rủi ro**:
  - Khi bạn chạy lệnh `docker compose restart` để cập nhật tính năng mới đúng lúc `AffiliateSyncJob` đang duyệt 100 sản phẩm Shopee, Docker mặc định gửi tín hiệu `SIGTERM` và kiên nhẫn chờ 10 giây trước khi cưỡng chế ngắt `SIGKILL`.
  - Nếu Job xử lý chưa xong, tiến trình bị ngắt đột ngột gây dở dang dữ liệu.
* **Giải pháp khắc phục**:
  - Khai báo `stop_grace_period: 45s` trong Docker Compose cho các microservice chạy Job background.

---

## 🛠️ TỔNG HỢP BÀI TOÁN AN TOÀN VẬN HÀNH PHASE 5

| STT | Vấn đề rủi ro | Mức độ | Phương án khắc phục chuẩn Enterprise |
| :-: | :--- | :-: | :--- |
| **1** | Mất dữ liệu khi chết VPS | 🔴 **CRITICAL** | Tạo Script `pg_dump` tự động sao lưu DB đẩy lên Google Drive / AWS S3 mỗi đêm. |
| **2** | Đầy ổ cứng VPS do Log | 🔴 **CRITICAL** | Giới hạn dung lượng Log Docker `max-size: 10m` và `max-file: 3` cho 100% container. |
| **3** | Gián đoạn Job khi Deploy | 🟠 **HIGH** | Cấu hình `stop_grace_period: 45s` và `timeout-per-shutdown-phase=30s` đồng bộ. |
