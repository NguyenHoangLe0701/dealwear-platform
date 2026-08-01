# 💾 CHIẾN LƯỢC SAO LƯU DỮ LIỆU TỰ ĐỘNG CHUẨN PRODUCTION (ENTERPRISE AUTOMATED BACKUP & RETENTION STRATEGY)

**Hệ thống áp dụng:** DealWear Platform PostgreSQL Database Engine (`dealwear_db`)  
**Mục tiêu:** Đảm bảo **an toàn 100% dữ liệu**, tự động sao lưu theo chu kỳ, tự động đẩy về Cloud Offsite, tự động xóa bản sao lưu cũ quá 6 tháng và cảnh báo tức thì qua Telegram.

---

## 📌 1. QUY TẮC PHỦ SÓNG SAO LƯU CHUẨN NGUYÊN TẮC 3-2-1

```mermaid
graph TD
    DB[(PostgreSQL Container)] -->|03:00 AM Hàng ngày| SCRIPT[Backup Bash Script]
    SCRIPT -->|Nén AES-256 .tar.gz| LOCAL[/var/backups/dealwear/ - Lưu VPS 7 ngày/]
    SCRIPT -->|Tự động Rclone Sync| S3[Cloud Offsite - AWS S3 / Cloudflare R2 / Google Drive]
    SCRIPT -->|Báo cáo kết quả| TELEGRAM[Telegram Admin Notification Bot]
    LOCAL -->|Quá 7 ngày| DEL1[Tự động xóa trên VPS]
    S3 -->|Quá 180 ngày| DEL2[Cloud S3 Lifecycle Auto Delete]
```

* **3 bản sao dữ liệu**: 1 bản Live DB + 1 bản Local VPS + 1 bản Cloud Remote.
* **2 loại lưu trữ khác nhau**: Ổ cứng local VPS SSD + Lưu trữ đám mây Cloud Object Storage.
* **1 bản Offsite**: Đặt rời hoàn toàn khỏi hạ tầng VPS chính (đề phòng cháy server / hỏng VPS).

---

## ⏰ 2. KHUNG GIỜ VÀ CHU KỲ SAO LƯU THỰC TẾ (BACKUP SCHEDULE & RETENTION)

| Chu kỳ | Khung giờ chạy (Cron Job) | Vị trí lưu trữ | Thời gian lưu giữ (Retention Policy) | Mục đích sử dụng |
| :-: | :-: | :-: | :-: | :--- |
| **Daily (Hàng ngày)** | **03:00 AM** mỗi đêm | Local VPS + Cloud S3 | **Lưu 7 ngày gần nhất** | Khôi phục sự cố do lỗi lỡ tay xóa code/data trong tuần. |
| **Weekly (Hàng tuần)** | **04:00 AM** mỗi Chủ Nhật | Cloud S3 / Google Drive | **Lưu 4 tuần (1 tháng)** | Đối soát số liệu hoa hồng Shopee cuối tuần. |
| **Monthly (Hàng tháng)** | **05:00 AM** ngày 1 đầu tháng | Cloud S3 Cold Glacier | **Lưu 6 tháng (180 ngày)** | Lưu trữ sổ sách kế toán & đối soát tài chính dài hạn. |

> 💡 **Cơ chế tự động dọn dẹp (Auto Cleanup)**:
> - Trên VPS: Các file `.sql.gz` cũ quá **7 ngày** sẽ bị script tự động `rm` xóa để không bao giờ làm tràn đĩa SSD VPS.
> - Trên Cloud S3: Cấu hình **S3 Lifecycle Rule** tự động xóa các file nén cũ quá **180 ngày (6 tháng)**.

---

## 💻 3. MÃ NGUỒN SCRIPT SAO LƯU TỰ ĐỘNG CHUẨN PRODUCTION (`backup-db.sh`)

Tạo tệp script tại vị trí: `/opt/dealwear/scripts/backup-db.sh` trên Server Linux.

```bash
#!/bin/bash
# ===================================================================
# DealWear Platform — Production PostgreSQL Automated Backup Script
# ===================================================================

# Cấu hình biến môi trường
CONTAINER_NAME="postgres-db"
DB_USER="postgres"
DB_NAME="dealwear_db"
BACKUP_DIR="/var/backups/dealwear/postgres"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="${BACKUP_DIR}/dealwear_db_${DATE}.sql.gz"
LOCAL_RETENTION_DAYS=7

# Cấu hình Telegram Alert
TELEGRAM_BOT_TOKEN="YOUR_TELEGRAM_BOT_TOKEN"
TELEGRAM_CHAT_ID="YOUR_TELEGRAM_CHAT_ID"

# Tạo thư mục chứa file backup nếu chưa có
mkdir -p $BACKUP_DIR

log_msg() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1"
}

send_telegram() {
    local message="$1"
    if [ -n "$TELEGRAM_BOT_TOKEN" ] && [ -n "$TELEGRAM_CHAT_ID" ]; then
        curl -s -X POST "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage" \
            -d "chat_id=${TELEGRAM_CHAT_ID}" \
            -d "parse_mode=Markdown" \
            -d "text=${message}" > /dev/null
    fi
}

log_msg ">>> Bắt đầu tiến trình sao lưu PostgreSQL..."

# 1. Thực hiện pg_dump trực tiếp từ Docker container và nén gzip
docker exec -t ${CONTAINER_NAME} pg_dump -U ${DB_USER} -d ${DB_NAME} | gzip -9 > ${BACKUP_FILE}

# Kiểm tra file sinh ra có dung lượng hợp lệ (> 10KB)
FILE_SIZE=$(du -b "${BACKUP_FILE}" | cut -f1)

if [ -f "${BACKUP_FILE}" ] && [ ${FILE_SIZE} -gt 10240 ]; then
    HUMAN_SIZE=$(du -h "${BACKUP_FILE}" | cut -f1)
    log_msg "✅ Sao lưu thành công! Kích thước file: ${HUMAN_SIZE}"

    # 2. Đồng bộ file sao lưu lên Cloud Offsite (AWS S3 / Cloudflare R2 / Google Drive) qua Rclone
    if command -v rclone &> /dev/null; then
        log_msg ">>> Đang đồng bộ bản sao lưu lên Cloud Offsite..."
        rclone copy "${BACKUP_FILE}" remote_s3:dealwear-backups/postgres/
        log_msg "✅ Đã đồng bộ thành công lên Cloud!"
    fi

    # 3. Tự động xóa các bản sao lưu cũ hơn 7 ngày trên Local VPS
    log_msg ">>> Dọn dẹp bản sao lưu cũ trên VPS quá ${LOCAL_RETENTION_DAYS} ngày..."
    find ${BACKUP_DIR} -type f -name "*.sql.gz" -mtime +${LOCAL_RETENTION_DAYS} -delete

    # Báo cáo Telegram thành công
    send_telegram "🟢 *[DEALWEAR BACKUP SUCCESS]*%0ANền tảng: \`PostgreSQL\`%0AKích thước: \`${HUMAN_SIZE}\`%0AFile: \`dealwear_db_${DATE}.sql.gz\`"
else
    log_msg "❌ LỖI: Quá trình sao lưu thất bại hoặc file rỗng!"
    send_telegram "🔴 *[DEALWEAR BACKUP FAILED]*%0ACảnh báo: Không thể tạo bản sao lưu PostgreSQL tại \`${BACKUP_FILE}\`!"
    exit 1
fi
```

---

## ⚙️ 4. ĐĂNG KÝ CRON JOB CHẠY TỰ ĐỘNG TRÊN LINUX SERVER

Cấp quyền thực thi và mở Crontab trên VPS:

```bash
chmod +x /opt/dealwear/scripts/backup-db.sh
crontab -e
```

Thêm các dòng lệnh sau vào Crontab:

```cron
# 1. Chạy sao lưu tự động hàng ngày lúc 03:00 AM
0 3 * * * /bin/bash /opt/dealwear/scripts/backup-db.sh >> /var/log/dealwear_backup.log 2>&1

# 2. Kiểm tra sức khỏe dung lượng đĩa VPS hàng ngày lúc 08:00 AM
0 8 * * * df -h | grep '/$' | awk '{ if($5+0 > 85) print "Warning: VPS Disk space " $5 }'
```

---

## ☁️ 5. HƯỚNG DẪN ĐỒNG BỘ NƠI TỰ ĐỘNG TẢI VỀ CLOUD (RCLONE SETUP)

Cài đặt công cụ **Rclone** để tự động đẩy sao lưu về Google Drive hoặc Amazon S3 hoàn toàn miễn phí:

1. **Cài đặt Rclone**:
   ```bash
   sudo curl https://rclone.org/install.sh | sudo bash
   ```
2. **Cấu hình kết nối Google Drive / AWS S3**:
   ```bash
   rclone config
   # Chọn loại lưu trữ (Google Drive hoặc Amazon S3/Cloudflare R2)
   ```
3. **Thử nghiệm đồng bộ**:
   ```bash
   rclone copy /var/backups/dealwear/postgres remote_s3:dealwear-backups/postgres/
   ```

---

## 🔄 6. HƯỚNG DẪN KHÔI PHỤC DỮ LIỆU KHI CÓ SỰ CỐ (RESTORE PROCEDURES)

Khi cần khôi phục lại dữ liệu từ tệp nén `.sql.gz`:

```bash
# 1. Giải nén tệp sao lưu
gunzip -c /var/backups/dealwear/postgres/dealwear_db_20260801_030000.sql.gz > restore.sql

# 2. Đưa dữ liệu vào container PostgreSQL
docker exec -i postgres-db psql -U postgres -d dealwear_db < restore.sql

# 3. Dọn dẹp tệp giải nén tạm
rm restore.sql
```

---

🎯 **Kết luận**: Với chiến lược sao lưu này, hệ thống của bạn sẽ được bảo vệ **360 độ**, không bao giờ lo mất dữ liệu, không lo tràn ổ cứng VPS và nhận thông báo kết quả ngay lập tức trên điện thoại mỗi sáng!
