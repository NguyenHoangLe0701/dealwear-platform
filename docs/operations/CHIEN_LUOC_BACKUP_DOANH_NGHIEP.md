# 🛡️ Chiến Lược Backup & Phục Hồi Dữ Liệu Chuẩn Doanh Nghiệp (Enterprise Backup Strategy)

Tài liệu này mô tả tư duy thiết kế kiến trúc sao lưu dữ liệu an toàn cho nền tảng Dealwear, đáp ứng các tiêu chuẩn khắt khe nhất trong môi trường Production thực tế.

---

## 1. Nguyên tắc vàng trong ngành DevOps: Chiến lược 3-2-1
Trong thực tế, việc chỉ lưu file `.sql` ngay trên con Server đang chạy Database là một hành động mang tính rủi ro cực cao (nếu ổ cứng server hỏng vật lý hoặc bị dính mã độc Ransomware mã hóa toàn bộ dữ liệu, hệ thống sẽ mất trắng).

Để khắc phục, Dealwear định hướng áp dụng chiến lược **3-2-1**:
* **3 bản sao (Copies):** Duy trì ít nhất 3 bản sao dữ liệu (1 bản DB đang chạy thực tế (Primary), 1 bản Backup lưu nội bộ (Local Backup), 1 bản Backup lưu ở nơi khác (Remote Backup)).
* **2 loại lưu trữ (Media):** Lưu trên ít nhất 2 phương tiện khác nhau (Ví dụ: 1 ổ cứng vật lý SSD tại công ty + 1 hệ thống Object Storage trên Cloud).
* **1 bản Off-site:** Luôn có ít nhất 1 bản sao lưu được gửi ra khỏi trung tâm dữ liệu hiện tại (Ví dụ: Server chạy ở Hà Nội thì bản backup phải được tự động đẩy sang Amazon S3 ở khu vực Singapore).

---

## 2. Giải quyết bài toán: Làm sao để không bị đầy ổ cứng?
Dữ liệu sinh ra mỗi ngày, nếu ngày nào cũng tạo 1 file Backup Full 100GB thì chỉ 1 tuần là sập server. Để tối ưu hóa tài nguyên (Cost Optimization), hệ thống áp dụng 3 phương pháp sau:

### Phương pháp 2.1: Chính sách vòng đời (Retention Policy)
Không lưu trữ dữ liệu rác mãi mãi. Hệ thống cài đặt một "con bot" chạy ngầm, tự động rà soát thư mục chứa Backup. Nó sẽ đối chiếu nhãn thời gian (timestamp) và **tự động xóa (purge)** các bản sao lưu đã cũ hơn 7 ngày. Việc này giữ cho dung lượng thư mục backup luôn ở mức cố định.

### Phương pháp 2.2: Nén dữ liệu mạnh mẽ (Compression)
Dữ liệu thô của Database (dạng Text) có khả năng nén cực kỳ tốt. Thay vì xuất ra file `.sql` thông thường, hệ thống tích hợp công cụ nén (như `gzip` hoặc thuật toán tiên tiến `zstd` của Facebook). Kỹ thuật này giúp thu nhỏ đến **80% - 90%** dung lượng của file Backup.

### Phương pháp 2.3: Sao lưu tăng dần (Incremental Backup) với WAL
Thay vì mỗi đêm hì hục copy lại toàn bộ 100GB dữ liệu (Full Backup) mất rất nhiều tài nguyên CPU và I/O ổ cứng. Trong thực tế, hệ thống sẽ đọc các file nhật ký ghi chép sự thay đổi **WAL (Write-Ahead Logging)** của PostgreSQL.
Ngày thứ nhất sao chép toàn bộ. Từ ngày thứ hai trở đi, hệ thống chỉ copy **đúng số lượng MB dữ liệu vừa sinh ra** thêm trong ngày đó (Incremental). Quá trình diễn ra chỉ mất vài giây.

---

## 3. Hiện trạng triển khai tại Dealwear Platform (Giai đoạn 1)
Hiện tại, hệ thống đã triển khai thành công mô hình **Automated Local Backup** cơ bản thông qua file kịch bản `infrastructure/backup/backup-db.sh`.

**Cơ chế đang hoạt động:**
- Kích hoạt qua Cronjob tự động.
- Sử dụng `pg_dump` để xuất dữ liệu nguyên bản từ container Docker.
- Đã cấu hình thành công **Retention Policy**: Sử dụng lệnh `find ... -mtime +7 -exec rm {} \;` để giới hạn thời gian lưu trữ chỉ trong 7 ngày gần nhất.

---

## 4. Hướng phát triển tiếp theo (Giai đoạn 2 - Triển khai thực tế)
Để đạt được cảnh giới 100% chuẩn Enterprise, hệ thống lên kế hoạch nâng cấp lộ trình như sau:

1. **Nâng cấp Script Nén dữ liệu:** 
   Sửa lệnh pg_dump để pipe trực tiếp qua thuật toán gzip trước khi lưu xuống đĩa.
   `docker exec postgres-db pg_dump -U postgres dealwear_db | gzip > backup.sql.gz`

2. **Cấu hình Off-site Backup lên Amazon S3:**
   Sử dụng công cụ `aws-cli` để tự động đẩy file `backup.sql.gz` lên S3 Bucket ngay sau khi tạo xong. Cấu hình S3 Lifecycle Rule tự động xóa file trên Cloud sau 30 ngày.

3. **Chuyển đổi sang công cụ chuyên nghiệp (pgBackRest):**
   Thay thế phương pháp `pg_dump` truyền thống bằng **pgBackRest**. Công cụ này sẽ tự động quản lý WAL, cung cấp tính năng sao lưu tăng dần (Incremental) và khôi phục về đúng một thời điểm bất kỳ trong quá khứ (Point-In-Time Recovery - PITR). Nếu 9h05 phút Admin lỡ tay drop bảng Users, có thể dùng pgBackRest tua ngược Database về lại đúng lúc 9h04 phút.
