#!/bin/bash
# ==============================================================================
# Supabase Automated Backup Script (Cronjob)
# ==============================================================================
# 
# PREREQUISITES:
# 1. 'pg_dump' must be installed on the system running this script.
# 2. Add this script to your crontab using 'crontab -e':
#    0 2 * * * /path/to/dealwear-platform/scripts/backup-cron.sh >> /var/log/db_backup.log 2>&1
#    (This runs the backup every day at 2:00 AM)

# Set the date format for the backup file
DATE=$(date +%Y%m%d_%H%M%S)

# The directory where backups will be stored (must exist)
BACKUP_DIR="./backups"
mkdir -p "$BACKUP_DIR"

# Connection string (Replace with your actual Supabase Transaction connection pooler string)
# Format: postgres://[user]:[password]@[host]:[port]/postgres
SUPABASE_DB_URL="postgres://postgres.htjumgqexkgjnfplsspm:[YOUR-PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres"

BACKUP_FILE="$BACKUP_DIR/dealwear_backup_$DATE.sql"

echo "[$(date)] Bắt đầu sao lưu database..."

# Execute pg_dump
# -F p : plain text SQL script
# --clean : include DROP statements
# --no-owner : do not output commands to set ownership of objects
pg_dump --dbname="$SUPABASE_DB_URL" -F p --clean --no-owner > "$BACKUP_FILE"

if [ $? -eq 0 ]; then
    echo "[$(date)] Sao lưu thành công: $BACKUP_FILE"
    
    # Optional: Nén file để giảm dung lượng
    gzip "$BACKUP_FILE"
    echo "[$(date)] Đã nén thành: $BACKUP_FILE.gz"
    
    # Xoá các file backup cũ hơn 7 ngày để tránh đầy ổ cứng
    find "$BACKUP_DIR" -type f -name "dealwear_backup_*.sql.gz" -mtime +7 -delete
    echo "[$(date)] Đã xoá các file backup cũ hơn 7 ngày."
else
    echo "[$(date)] LỖI: Sao lưu thất bại!"
fi
echo "--------------------------------------------------------"
