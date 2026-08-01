# 🛠️ TÀI LIỆU CÁC NHIỆM VỤ HẠ TẦNG & PRODUCTION CHƯA TRIỂN KHAI (DEVOPS REMAINING TASKS)

**Đối tượng bàn giao:** DevOps Engineer / Quản trị viên Server Production  
**Hệ thống:** DealWear Platform Production Deployment (Docker Compose, PostgreSQL, VPS Backup, Kubernetes)  
**Mục tiêu:** Danh sách các nhiệm vụ hạ tầng chưa cấu hình, cần thực hiện trực tiếp trên Server VPS hoặc file Docker Production.

---

## 📌 BẢNG TÓM TẮT CÁC TASK HẠ TẦNG CẦN XỬ LÝ (DEVOPS CHECKLIST)

- [ ] **Task 9: Nâng giới hạn `max_connections=200` cho PostgreSQL**
- [ ] **Task 10: Khai báo `depends_on` kèm Healthcheck trong Docker Compose**
- [ ] **Task 11: Tạo Cron Job tự động sao lưu Database `pg_dump` mỗi đêm**
- [ ] **Task 12: Áp dụng Giới hạn Log Docker `max-size: 10m` cho 100% Container**
- [ ] **Task 14: Cấu hình `spring.flyway.lock-retry-count=10` cho Kubernetes Multi-Pod**

---

## 🚨 CHI TIẾT HƯỚNG DẪN TRIỂN KHAI TỪNG TASK

### 1️⃣ Task 9: Nâng giới hạn `max_connections` cho PostgreSQL
* 📍 **Tệp cấu hình**: `docker-compose.prod.yml` (hoặc `postgresql.conf` trên VPS).
* ❌ **Vấn đề**: Tổng HikariCP Connection Pool của 4 Microservices = 90 kết nối. Giới hạn mặc định của Postgres là 100. Khi deploy lại hoặc chạy Flyway Migration, Postgres sẽ throw lỗi `FATAL: sorry, too many clients already` gây sập toàn bộ dịch vụ.
* 🛠️ **Cách thực hiện**: Bổ sung `command` cấu hình trong file `docker-compose.prod.yml`:
  ```yaml
  services:
    postgres:
      image: postgres:16-alpine
      command: postgres -c max_connections=200 -c shared_buffers=256MB
  ```

---

### 2️⃣ Task 10: Thêm `depends_on` kèm Healthcheck trong Docker Compose
* 📍 **Tệp cấu hình**: `docker-compose.prod.yml`
* ❌ **Vấn đề**: Container `product-service` và `auth-service` thiếu khai báo phụ thuộc vào DB/Redis. Khi gõ `docker compose up -d`, service khởi chạy trước khi Postgres/Redis kịp ready, dẫn đến lỗi `CannotGetJdbcConnectionException` và bị **CrashLoopBackOff**.
* 🛠️ **Cách thực hiện**: Thêm khối `depends_on` vào từng business microservice:
  ```yaml
  depends_on:
    redis:
      condition: service_healthy
    postgres:
      condition: service_healthy
  ```

---

### 3️⃣ Task 11: Tạo Script sao lưu Database tự động (`pg_dump` Cron Job)
* 📍 **Vị trí**: Tạo tệp `scripts/backup-db.sh` trên Server VPS Linux.
* ❌ **Vấn đề**: Chưa có kịch bản sao lưu DB tự động. Nếu VPS bị hỏng ổ cứng SSD hoặc nhiễm ransomware, toàn bộ dữ liệu đơn hàng và hoa hồng Shopee sẽ bị **MẤT VĨNH VIỄN**.
* 🛠️ **Cách thực hiện**: 
  1. Tạo file `scripts/backup-db.sh`:
     ```bash
     #!/bin/bash
     BACKUP_DIR="/var/backups/dealwear"
     DATE=$(date +%Y%m%d_%H%M%S)
     mkdir -p $BACKUP_DIR
     docker exec -t postgres-db pg_dump -U postgres dealwear_db | gzip > $BACKUP_DIR/db_backup_$DATE.sql.gz
     # Xóa bản sao lưu cũ quá 30 ngày
     find $BACKUP_DIR -type f -name "*.sql.gz" -mtime +30 -delete
     ```
  2. Đăng ký `crontab -e`: `0 3 * * * /bin/bash /path/to/scripts/backup-db.sh`

---

### 4️⃣ Task 12: Giới hạn dung lượng Log Docker (`max-size: 10m`) cho 100% Container
* 📍 **Tệp cấu hình**: `docker-compose.prod.yml`
* ❌ **Vấn đề**: Một số container không cấu hình giới hạn dung lượng log. Khi service gặp sự cố và ném log liên tục trong 3-5 ngày, tệp log của Docker daemon sẽ phình to **30GB - 50GB**, làm tràn 100% SSD VPS (`No space left on device`).
* 🛠️ **Cách thực hiện**: Đảm bảo tất cả các service trong Docker Compose đều khai báo:
  ```yaml
  logging:
    driver: "json-file"
    options:
      max-size: "10m"
      max-file: "3"
  ```

---

### 5️⃣ Task 14: Cấu hình `spring.flyway.lock-retry-count=10` cho Kubernetes Multi-Pod
* 📍 **Tệp cấu hình**: `application.properties` / `application.yml` của các microservice.
* ❌ **Vấn đề**: Khi scale `product-service` hoặc `auth-service` lên > 1 Replicas Pod trên Kubernetes / Docker Swarm, các Pod khởi động đồng thời sẽ tranh giành Flyway Lock gây `FlywayException: Unable to obtain lock`.
* 🛠️ **Cách thực hiện**: Bổ sung dòng cấu hình vào file `application.properties`:
  ```properties
  spring.flyway.lock-retry-count=10
  ```

---

🎯 **Hướng dẫn bàn giao**: Bạn chỉ cần gửi duy nhất tệp **[DEVOPS_DEPLOYMENT_REMAINING_TASKS.md](file:///d:/Workspace/dealwear-platform/docs/DEVOPS_DEPLOYMENT_REMAINING_TASKS.md)** này cho bạn của bạn (người phụ trách Server/DevOps) để họ thực thi trên môi trường VPS Production!
