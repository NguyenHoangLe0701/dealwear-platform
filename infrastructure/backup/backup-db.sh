#!/bin/bash
# ======================================================================
# DEALWEAR PLATFORM - AUTOMATED DATABASE BACKUP SCRIPT
# Tác dụng: Backup toàn bộ dữ liệu PostgreSQL từ Docker Container
# Lịch trình đề xuất: Chạy thông qua Cronjob (Ví dụ: 0 2 * * * - 2h sáng)
# ======================================================================

# Cấu hình thông số (Lấy thông tin từ docker-compose.yml)
CONTAINER_NAME="postgres-db"
DB_USER="postgres"
DB_NAME="dealwear_db"

# Lấy đường dẫn thư mục hiện tại của file script
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
BACKUP_DIR="${SCRIPT_DIR}/data-backups"

# Format tên file kèm ngày giờ (Ví dụ: dealwear_backup_2026_05_28_143000.sql)
DATE=$(date +"%Y_%m_%d_%H%M%S")
BACKUP_FILE_NAME="dealwear_backup_${DATE}.sql"

# Tạo thư mục chứa file backup nếu chưa có
mkdir -p "${BACKUP_DIR}"

echo "=========================================================="
echo "⏳ Bắt đầu sao lưu cơ sở dữ liệu [${DB_NAME}]..."
echo "Thời gian: $(date)"
echo "=========================================================="

# Thực thi lệnh pg_dump bên trong container PostgreSQL
docker exec -t ${CONTAINER_NAME} pg_dump -U ${DB_USER} -d ${DB_NAME} --clean --if-exists > "${BACKUP_DIR}/${BACKUP_FILE_NAME}"

# Kiểm tra trạng thái thoát của lệnh trước (0 là thành công)
if [ $? -eq 0 ]; then
  echo "✅ THÀNH CÔNG: Dữ liệu đã được sao lưu tại:"
  echo "📁 Đường dẫn: ${BACKUP_DIR}/${BACKUP_FILE_NAME}"
  
  # Kỹ thuật chuẩn Production: Xóa các file backup cũ hơn 7 ngày để chống tràn ổ cứng
  find "${BACKUP_DIR}" -type f -name "*.sql" -mtime +7 -exec rm {} \;
  echo "🗑️ Đã tự động dọn dẹp các bản sao lưu cũ hơn 7 ngày."
else
  echo "❌ THẤT BẠI: Quá trình sao lưu gặp sự cố. Vui lòng kiểm tra trạng thái Container PostgreSQL."
fi

echo "=========================================================="
echo "Tiến trình hoàn tất lúc: $(date)"
