# 🚨 CẨM NANG KHÔI PHỤC DỮ LIỆU KHẨN CẤP (EMERGENCY DATABASE RECOVERY RUNBOOK)

> [!WARNING]
> Tài liệu này được sử dụng trong các tình huống khẩn cấp (Sập database chính, mất dữ liệu, hoặc lỗi logic nghiêm trọng). Hãy bình tĩnh và thực hiện chính xác theo các bước hướng dẫn dưới đây để giảm thiểu tối đa thời gian gián đoạn hệ thống (Downtime).

---

## 📅 BƯỚC 1: LẤY BẢN SAO LƯU TỪ CLOUD STORAGE (S3/R2)

Đầu tiên, bạn cần xác định và tải bản sao lưu gần nhất (hoặc bản sao lưu ổn định trước khi xảy ra lỗi) từ AWS S3 hoặc Cloudflare R2 về máy local/máy chủ khôi phục.

### Lệnh liệt kê các bản backup khả dụng:
```bash
aws s3 ls s3://dealwear-db-backups/postgresql/ --recursive
```

### Lệnh tải bản backup chỉ định xuống thư mục `/tmp`:
*Thay thế `dealwear_backup_20260517_020000.sql.gz` bằng tên file thật của bạn:*
```bash
aws s3 cp s3://dealwear-db-backups/postgresql/dealwear_backup_20260517_020000.sql.gz /tmp/
```

### Giải nén tệp tin backup:
```bash
gunzip /tmp/dealwear_backup_20260517_020000.sql.gz
```

---

## 🗄️ BƯỚC 2: CHUẨN BỊ MÔI TRƯỜNG DATABASE ĐÍCH

Trước khi khôi phục, bạn cần dọn dẹp các kết nối đang hoạt động và đảm bảo database sạch sẽ để tránh xung đột dữ liệu.

### 2.1. Đóng toàn bộ các kết nối đang hoạt động tới Database đích (Khuyên Dùng)
Chạy câu lệnh SQL này (trên DBeaver/PgAdmin hoặc psql terminal) để ngắt toàn bộ kết nối từ các microservices đang truy cập:
```sql
SELECT pg_terminate_backend(pg_stat_activity.pid)
FROM pg_stat_activity
WHERE pg_stat_activity.datname = 'postgres' -- Thay bằng tên database của bạn
  AND pid <> pg_backend_pid();
```

### 2.2. Tạo database mới hoặc dọn dẹp database cũ
*   **Phương án A (An toàn nhất - khuyên dùng)**: Tạo một database hoàn toàn mới (ví dụ: `postgres_recovery`), khôi phục vào đó, kiểm thử chạy thử ổn định rồi mới đổi tên/trỏ microservices sang.
    ```sql
    CREATE DATABASE postgres_recovery;
    ```
*   **Phương án B (Khôi phục đè trực tiếp)**: Xóa sạch schema `public` hiện tại của database đang lỗi để nạp mới:
    ```sql
    DROP SCHEMA public CASCADE;
    CREATE SCHEMA public;
    ```

---

## ⚡ BƯỚC 3: THỰC HIỆN KHÔI PHỤC (PG_RESTORE / PSQL)

Tùy thuộc vào định dạng file backup mà bạn đã tạo bằng lệnh `pg_dump` trước đó để lựa chọn lệnh khôi phục phù hợp.

### Lệnh khôi phục đối với định dạng tùy chỉnh (Custom Format `-F c` - Mẫu CronJob đang dùng):
```bash
pg_restore -h <DB_HOST> -p 5432 -U <DB_USER> -d <DB_NAME> -v /tmp/dealwear_backup_20260517_020000.sql
```
*   `-v`: Hiển thị chi tiết quá trình khôi phục (verbose mode).

### Lệnh khôi phục đối với định dạng SQL thuần túy (Plain SQL Format):
```bash
psql -h <DB_HOST> -p 5432 -U <DB_USER> -d <DB_NAME> -f /tmp/dealwear_backup_20260517_020000.sql
```

---

## 🔍 BƯỚC 4: KIỂM TRA TÍNH TOÀN VẸN CỦA DỮ LIỆU (VERIFICATION)

Sau khi quá trình restore kết thúc, thực hiện ngay các bước kiểm tra chất lượng dữ liệu:

1.  **Đếm số lượng bản ghi (Row Counts)**: So sánh số dòng của các bảng quan trọng (`users`, `orders`, `affiliate_orders`) xem có tương đương với số liệu dự kiến không.
    ```sql
    SELECT COUNT(*) FROM public.users;
    SELECT COUNT(*) FROM public.affiliate_orders;
    ```
2.  **Kiểm tra tính nhất quán (Consistency)**: Kiểm tra các giao dịch gần nhất trước thời điểm backup xem có bị đứt gãy dữ liệu không.
3.  **Khởi động Microservices & Kiểm thử**: Khởi động lại các dịch vụ backend, thực hiện đăng nhập và thử tạo giao dịch mẫu trên môi trường Staging/UAT để đảm bảo database hoạt động hoàn hảo.

---

## 🛠️ XỬ LÝ CÁC SỰ CỐ THƯỜNG GẶP KHI RESTORE (TROUBLESHOOTING)

### 1. Lỗi: "database is being accessed by other users"
*   *Nguyên nhân*: Các microservices của DealWear vẫn đang liên tục gửi request kết nối vào DB.
*   *Cách xử lý*: Thực hiện lại lệnh đóng kết nối ở **Mục 2.1**, hoặc tạm thời tắt/scale-down tất cả các Pod microservices trên cụm Kubernetes về 0 Pods trước khi restore, sau khi restore xong thì scale-up lên lại.

### 2. Lỗi: "role 'xxxxx' does not exist"
*   *Nguyên nhân*: File backup được dump từ một database có tên User quản trị khác với User hiện tại trên database khôi phục.
*   *Cách xử lý*: Thêm tham số `--no-owner` và `--no-privileges` vào câu lệnh `pg_restore` để bỏ qua việc gán lại quyền sở hữu của User cũ:
    ```bash
    pg_restore --no-owner --no-privileges -h <DB_HOST> -p 5432 -U <DB_USER> -d <DB_NAME> -v /tmp/dealwear_backup.sql
    ```

---
*Tài liệu cẩm nang khôi phục khẩn cấp đã được lập. Hãy lưu trữ an toàn.*
