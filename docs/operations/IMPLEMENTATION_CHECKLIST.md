# 📋 KẾ HOẠCH TRIỂN KHAI SAO LƯU CHI TIẾT (MASTER ROADMAP & CHECKLIST)

Bản kế hoạch này phân chia lộ trình triển khai tính năng Backup & Disaster Recovery (DR) của DealWear Platform thành 3 giai đoạn phát triển chính của doanh nghiệp, xác định rõ công nghệ, hướng đi và cách thức triển khai cụ thể cho từng bước.

---

## 🛠️ GIAI ĐOẠN 1: TRIỂN KHAI NGAY BÂY GIỜ (FREE TIER & K8S LOCAL/PROD SETUP)
*Mục tiêu: Đạt trạng thái an toàn dữ liệu cơ bản với mức chi phí vận hành bằng 0 VNĐ.*

### 1. Hạ tầng lưu trữ đám mây (Cloud Storage Layer)
*   [ ] **Công nghệ**: **Cloudflare R2** hoặc **AWS S3 (Free Tier)**.
    *   *Lý do*: Cloudflare R2 miễn phí 10GB lưu trữ đầu tiên mỗi tháng và **hoàn toàn không tính phí băng thông (Egress fees = $0)** khi tải xuống dữ liệu, cực kỳ phù hợp cho việc kéo file backup về khôi phục khẩn cấp.
*   [ ] **Cách triển khai**:
    *   Tạo tài khoản Cloudflare/AWS.
    *   Tạo một Bucket riêng tư đặt tên: `dealwear-production-db-backups`.
    *   Cấu hình **Lifecycle Policy** (Chính sách vòng đời) tự động xóa các bản backup cũ sau 30 ngày để duy trì dung lượng trống tối ưu.

### 2. Quản lý thông tin bảo mật (Secrets Management)
*   [ ] **Công nghệ**: **Kubernetes Secrets**.
    *   *Cách triển khai*: Tạo một Secret an toàn chứa thông tin kết nối Supabase và AWS/R2 Credentials:
        ```bash
        kubectl create secret generic supabase-db-secrets \
          --from-literal=database-host="aws-0-ap-southeast-1.pooler.supabase.com" \
          --from-literal=database-password="YourPasswordHere" \
          -n infrastructure
        ```

### 3. Deploy Kubernetes CronJob
*   [ ] **Công nghệ**: **Kubernetes API (CronJob Controller)**.
    *   *Cách triển khai*: Sử dụng file template cấu hình đã được viết tại [DATABASE_BACKUP_AND_RECOVERY_STRATEGY.md](file:///d:/Workspace/dealwear-platform/docs/backup/DATABASE_BACKUP_AND_RECOVERY_STRATEGY.md).
    *   Áp dụng cấu hình:
        ```bash
        kubectl apply -f docs/backup/DATABASE_BACKUP_AND_RECOVERY_STRATEGY.md
        ```

### 4. Hệ thống cảnh báo tự động (Monitoring & Alerts)
*   [ ] **Công nghệ**: **Slack Webhook / Discord Webhook**.
    *   *Cách triển khai*: Tích hợp một đoạn code `curl` vào cuối lệnh CronJob để đẩy tin nhắn thông báo thành công/thất bại trực tiếp vào kênh chat Telegram/Slack của nhà phát triển:
        ```bash
        curl -X POST -H 'Content-type: application/json' \
          --data '{"text":"✅ [DealWear] Database backup completed and uploaded to S3!"}' \
          https://hooks.slack.example.com/services/T00000000/B00000000/YOUR_SECRET_TOKEN
        ```

---

## 📈 GIAI ĐOẠN 2: TĂNG TRƯỞNG & UAT (GROWTH PHASE - SUPABASE PRO MIGRATION)
*Mục tiêu: Chuyển dịch dần sang dịch vụ tự động hóa và tổ chức các buổi diễn tập khôi phục.*

### 1. Nâng cấp gói cơ sở dữ liệu dịch vụ
*   [ ] **Công nghệ**: Nâng cấp lên **Supabase Pro Tier ($25/tháng)**.
    *   *Lý do*: Kích hoạt tính năng **Daily Managed Backups** (Supabase tự động chụp snapshot hàng ngày và lưu trữ trên hệ thống của họ trong 7 ngày).
*   [ ] **Cách triển khai**: Kích hoạt trên Dashboard Supabase. Vẫn **duy trì song song cụm K8s CronJob ở Giai đoạn 1** để đẩy dữ liệu về S3 riêng (mô hình dự phòng chéo).

### 2. Tổ chức Diễn tập Khôi phục Dữ liệu (Automated Disaster Recovery Drills)
*   [ ] **Định hướng**: Dự án thực tế thường chết vì *“tưởng rằng có backup nhưng đến khi sập mới biết file backup bị lỗi”*.
*   [ ] **Cách triển khai**:
    *   Lập lịch định kỳ **hàng tháng**.
    *   Viết một script tự động kéo bản backup mới nhất từ S3 xuống, khôi phục vào một container Docker PostgreSQL tạm dưới máy Local/UAT để chạy test suite kiểm tra tính toàn vẹn của dữ liệu (Data Integrity Check).

---

## 👑 GIAI ĐOẠN 3: ENTERPRISE PRODUCTION CHUẨN QUỐC TẾ
*Mục tiêu: Đạt tiêu chuẩn an toàn cao nhất với RPO < 5 phút và RTO < 10 giây.*

### 1. Point-in-Time Recovery (PITR) & Write-Ahead Logs (WAL)
*   [ ] **Công nghệ**: **Supabase Point-in-Time Recovery (PITR)** hoặc **Barman / pgBackRest** nếu tự vận hành cụm DB (Self-Hosted DB).
    *   *Hướng đi*: Kích hoạt continuous archiving, đẩy liên tục các tệp tin WAL lên S3 mỗi khi có giao dịch phát sinh.
    *   *Lợi ích*: Giảm thiểu RPO từ 24h xuống < 5 phút.

### 2. Read Replicas (Active-Passive) & High Availability (HA)
*   [ ] **Công nghệ**: **PostgreSQL Streaming Replication** (thông qua PgBouncer hoặc Pgpool-II).
    *   *Hướng đi*: Thiết lập 1 Primary DB (Ghi) và tối thiểu 1 Secondary DB (Đọc/Dự phòng).
    *   *Cách triển khai*: Cấu hình tính năng High Availability trên các dịch vụ Managed Database (như Supabase Enterprise hoặc AWS RDS Multi-AZ).

### 3. Mã hóa nâng cao & Bảo mật tối đa
*   [ ] **Công nghệ**: **AWS KMS (Key Management Service)** & **HashiCorp Vault**.
    *   *Hướng đi*: 
        *   Mã hóa toàn bộ dữ liệu tĩnh (Encryption at Rest) của file backup trên S3 bằng thuật toán AES-256 dùng khóa KMS tự xoay vòng (Key Rotation).
        *   Sử dụng **HashiCorp Vault** để quản lý và cấp phát Dynamic Credentials (mật khẩu database có thời hạn ngắn, tự động thay đổi sau mỗi 1 tiếng) cho K8s CronJob Pod, triệt tiêu hoàn toàn rủi ro lộ mật khẩu admin.

---
*Bản kế hoạch checklist đã sẵn sàng để đội ngũ kỹ sư triển khai và theo dõi.*
