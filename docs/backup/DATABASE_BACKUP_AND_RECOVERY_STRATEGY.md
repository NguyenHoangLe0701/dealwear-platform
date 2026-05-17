# 💾 CHIẾN LƯỢC SAO LƯU & KHÔI PHỤC DỮ LIỆU CHUẨN PRODUCTION (DEALWEAR PLATFORM)

Bản tài liệu này phân tích chi tiết giải pháp thiết kế hệ thống sao lưu và khôi phục dữ liệu (Backup & Disaster Recovery - DR) cho cơ sở dữ liệu PostgreSQL (Supabase) của DealWear Platform, đi từ giai đoạn khởi tạo (Startup/Free Tier) đến lộ trình nâng cấp khi hệ thống đạt chuẩn Enterprise quy mô lớn.

---

## 1. 🚨 PHÂN TÍCH TÌNH HUỐNG HIỆN TẠI (CURRENT STATE ANALYSIS)

Hiện tại, DealWear Platform đang sử dụng cơ sở dữ liệu **Supabase PostgreSQL (Free Tier)** để giảm thiểu tối đa chi phí vận hành ban đầu. Tuy nhiên, gói Free Tier đi kèm với các giới hạn nghiêm trọng về mặt an toàn dữ liệu:

* **Không có Daily Backups**: Supabase không tự động sao lưu định kỳ hàng ngày đối với gói miễn phí.
* **Không có Point-in-Time Recovery (PITR)**: Không thể khôi phục dữ liệu về một thời điểm cụ thể trong quá khứ nếu xảy ra lỗi logic nghiệp vụ hoặc bị phá hoại.
* **Nguy cơ tạm ngưng (Pause)**: Dự án không có traffic trong vòng 7 ngày liên tục có thể bị Supabase tự động tạm dừng (pause), có nguy cơ mất kết nối hoặc dữ liệu nếu gặp sự cố hệ thống phía nhà cung cấp.

### Giải pháp tối ưu: Hybrid GitOps Backup
Để khắc phục triệt để các hạn chế trên mà **không tốn chi phí nâng cấp hạ tầng đắt đỏ ($25 - $220+/tháng)**, giải pháp thiết kế tối ưu là triển khai một **Kubernetes CronJob** chạy ngầm trong cụm hạ tầng nội bộ, định kỳ đóng gói dữ liệu và lưu trữ ra một dịch vụ lưu trữ đám mây độc lập hoàn toàn (AWS S3 hoặc Cloudflare R2 - vốn có dung lượng miễn phí rất lớn).

---

## 2. 🛠️ PHƯƠNG ÁN TRIỂN KHAI GIAI ĐOẠN 1: K8S CRONJOB + PG_DUMP + CLOUD STORAGE

### 📐 Sơ đồ kiến trúc luồng hoạt động (Data Flow)

```mermaid
graph TD
    subgraph Kubernetes Cluster [Cụm Kubernetes Local/Cloud]
        CronJob[⏰ K8s CronJob - 2:00 AM] -->|1. Khởi tạo Pod| BackupPod[📦 PostgreSQL Client Pod]
    end

    subgraph External Database [Database ngoài]
        BackupPod -->|2. pg_dump đồng bộ| Supabase[(🗄️ Supabase PostgreSQL)]
    end

    subgraph External Cloud Storage [Lưu trữ đám mây độc lập]
        BackupPod -->|3. nén & upload gzip| S3[(🪣 AWS S3 / Cloudflare R2)]
    end
    
    BackupPod -->|4. Gửi Alert| Slack[💬 Slack / Discord Webhook]
```

### 📋 Phân tích thông số RPO và RTO ước tính

* **RPO (Recovery Point Objective - Điểm khôi phục mục tiêu)**: **24 Giờ**. Trong trường hợp xấu nhất hệ thống bị sập hoàn toàn, dữ liệu bị mất tối đa là 24 giờ kể từ bản backup lúc 2:00 AM gần nhất.
* **RTO (Recovery Time Objective - Thời gian khôi phục mục tiêu)**: **< 30 Phút**. Thời gian cần thiết để kéo file `.sql.gz` từ S3 về, tạo một database trống mới và chạy lệnh `pg_restore` để hệ thống hoạt động trở lại.

---

## 3. 🚀 LỘ TRÌNH NÂNG CẤP KHI HỆ THỐNG ĐẠT CHUẨN ENTERPRISE PRODUCTION

Khi DealWear tăng trưởng mạnh mẽ về mặt người dùng, lượng đơn hàng hoa hồng lớn và yêu cầu cam kết chất lượng dịch vụ cao (SLA > 99.99%), hệ thống cần được nâng cấp theo lộ trình chuẩn Enterprise:

```mermaid
timeline
    title Lộ trình Nâng cấp Hệ thống Backup & DR
    Khởi tạo : K8s CronJob + pg_dump : AWS S3 / Cloudflare R2 : Giám sát qua Slack Alerts
    Tăng trưởng : Nâng cấp Supabase Pro/Enterprise : Kích hoạt Continuous Backups : Khôi phục thử nghiệm hàng tháng (Recovery Drills)
    Enterprise Production : Point-in-Time Recovery (PITR) : Read Replicas (Active-Passive) : Multi-Cloud / Cross-Region Replication : Mã hóa dữ liệu bằng KMS/Vault
```

### 📋 Chi tiết các hạng mục nâng cấp Enterprise

#### 3.1. Kích hoạt Point-in-Time Recovery (PITR)
* **Khái niệm**: Thay vì chỉ backup 1 lần/ngày, hệ thống sẽ liên tục ghi lại các file log thay đổi của DB (Write-Ahead Logs - WAL) và đẩy lên cloud.
* **Lợi ích**: RPO giảm từ **24 giờ xuống chỉ còn < 5 phút**. Nếu một hacker xóa DB lúc 14:05:00, bạn hoàn toàn có thể khôi phục chính xác trạng thái DB tại thời điểm 14:04:59.

#### 3.2. Cấu hình các bản sao đọc (Read Replicas & Live Sync)
* **Khái niệm**: Triển khai cơ chế nhân bản luồng dữ liệu thời gian thực (Streaming Replication) từ cụm database Chính (Primary - Read/Write) sang một cụm database Phụ (Secondary - Read-Only).
* **Lợi ích**: 
  * Tách biệt tải: Frontend đọc dữ liệu sản phẩm từ Read-Replica, giảm tải hoàn toàn cho Primary DB tập trung ghi giao dịch.
  * Dự phòng nóng (Hot Standby): Nếu Primary DB đột ngột sập, Secondary DB sẽ ngay lập tức được thăng cấp (Promoted) lên làm Primary trong vòng **< 10 giây (RTO cực nhỏ)**, người dùng không hề nhận ra sự gián đoạn.

#### 3.3. Chiến lược Multi-Cloud / Cross-Region Disaster Recovery
* **Khái niệm**: Sao lưu dữ liệu xuyên biên giới và xuyên nhà cung cấp Cloud (ví dụ: Database chính đặt tại Supabase Singapore, bản backup dự phòng nóng đặt tại AWS RDS Tokyo).
* **Lợi ích**: Bảo vệ hệ thống tuyệt đối trước các sự cố thiên tai, đứt cáp quang biển hoặc sự cố sập hạ tầng diện rộng của toàn bộ nhà cung cấp dịch vụ.

#### 3.4. Mã hóa Dữ liệu An toàn Tuyệt đối (Security & Encryption)
* **Khái niệm**: 
  * **Mã hóa khi lưu trữ (Encryption at Rest)**: Toàn bộ file backup trên AWS S3 phải được mã hóa tự động bằng khóa bảo mật quản lý riêng (AWS KMS hoặc HashiCorp Vault) để ngay cả khi file bị lộ ra ngoài, dữ liệu nhạy cảm của khách hàng vẫn được bảo mật.
  * **Chính sách phân quyền tối giản (Least Privilege)**: K8s CronJob chỉ được phân quyền ghi (`s3:PutObject`) vào bucket, không có quyền đọc hay xóa, ngăn chặn trường hợp Pod bị hack và hacker xóa sạch cả database lẫn các bản backup lịch sử.

---

## 4. ☸️ MẪU CRONJOB YAM MANIFEST KUBERNETES HOÀN CHỈNH (PRODUCTION TEMPLATE)

Dưới đây là file cấu hình mẫu hoàn chỉnh chuẩn Production để bạn lưu trữ sẵn trong repo, sẵn sàng chạy ngay khi dựng cụm Kubernetes:

```yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: supabase-postgres-backup
  namespace: infrastructure
  labels:
    app: db-backup
spec:
  # Chạy định kỳ vào lúc 2:00 sáng hàng ngày (Múi giờ UTC)
  schedule: "0 2 * * *"
  concurrencyPolicy: Forbid
  successfulJobsHistoryLimit: 3
  failedJobsHistoryLimit: 5
  jobTemplate:
    spec:
      template:
        metadata:
          labels:
            app: db-backup
        spec:
          restartPolicy: OnFailure
          containers:
          - name: pg-dump-to-s3
            image: postgres:16-alpine # Sử dụng bản PostgreSQL khớp với phiên bản của Supabase
            imagePullPolicy: IfNotPresent
            env:
            # Các thông tin kết nối Supabase lấy từ K8s Secrets an toàn
            - name: PGHOST
              valueFrom:
                secretKeyRef:
                  name: supabase-db-secrets
                  key: database-host
            - name: PGPORT
              value: "5432"
            - name: PGDATABASE
              value: "postgres"
            - name: PGUSER
              value: "postgres"
            - name: PGPASSWORD
              valueFrom:
                secretKeyRef:
                  name: supabase-db-secrets
                  key: database-password
            # Cấu hình AWS S3 / Cloudflare R2
            - name: AWS_ACCESS_KEY_ID
              valueFrom:
                secretKeyRef:
                  name: aws-s3-secrets
                  key: access-key-id
            - name: AWS_SECRET_ACCESS_KEY
              valueFrom:
                secretKeyRef:
                  name: aws-s3-secrets
                  key: secret-access-key
            - name: AWS_DEFAULT_REGION
              value: "ap-southeast-1"
            - name: S3_BUCKET_NAME
              value: "dealwear-db-backups"
            command:
            - /bin/sh
            - -c
            - |
              set -e
              BACKUP_FILE="dealwear_backup_$(date +%Y%m%d_%H%M%S).sql.gz"
              echo "⏰ Starting database backup at $(date)..."
              
              # 1. Chạy pg_dump và nén file
              pg_dump -h "$PGHOST" -p "$PGPORT" -U "$PGUSER" -d "$PGDATABASE" -F c | gzip > "/tmp/$BACKUP_FILE"
              
              echo "📦 Database successfully dumped and compressed to /tmp/$BACKUP_FILE"
              
              # 2. Cài đặt nhanh AWS CLI để upload (Hoặc sử dụng image tích hợp sẵn aws-cli)
              apk add --no-cache aws-cli
              
              # 3. Upload lên cloud storage S3/R2
              echo "🚀 Uploading to S3 bucket: $S3_BUCKET_NAME..."
              aws s3 cp "/tmp/$BACKUP_FILE" "s3://$S3_BUCKET_NAME/postgresql/$BACKUP_FILE"
              
              # 4. Dọn dẹp file tạm
              rm "/tmp/$BACKUP_FILE"
              
              echo "✅ Database backup process completed successfully!"
```

---
*Tài liệu phân tích chiến lược DR & Backup đã được lập và ghi nhận thành công.*
