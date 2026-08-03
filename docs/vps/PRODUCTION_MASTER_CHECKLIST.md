# 📋 DEALWEAR PLATFORM — DANH SÁCH TASK CHUẨN BỊ LÊN PRODUCTION (PRODUCTION MASTER CHECKLIST)

Document Path: `docs/vps/PRODUCTION_MASTER_CHECKLIST.md`  
Target System: DealWear Microservices Platform  
Scope: Observability, Security, Database, Performance & Deployment

---

## 📑 BẢNG DANH SÁCH HẠNG MỤC CẦN THỰC THI (MASTER TASK LIST)

| Stt | Nhóm Hạng Mục | Tên Task Chi Tiết | File / Component Liên Quan | Mức Độ Ưu Tiên | Trạng Thái |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **1** | **Observability & Logging** | **1.1. Gateway Request-ID Generator**: Sinh `X-Request-ID` (UUID) tại Gateway và truyền xuống Backend. | [RequestIdFilter.java](file:///d:/Workspace/dealwear-platform/gateway/src/main/java/com/dealwear/gateway/filter/RequestIdFilter.java) | 🔴 **HIGH** | `[x] Đã xong` |
| **2** | **Observability & Logging** | **1.2. Microservices MDC Correlation Filter**: Đọc `X-Request-ID` nạp vào SLF4J MDC `MDC.put("requestId", ...)`. | [MdcCorrelationFilter.java](file:///d:/Workspace/dealwear-platform/common-lib/src/main/java/com/dealwear/common_lib/filter/MdcCorrelationFilter.java) | 🔴 **HIGH** | `[x] Đã xong` |
| **3** | **Observability & Logging** | **1.3. Wide Event Gateway Access Logger**: Phát ra 1 dòng JSON Wide Event khi request kết thúc. | [AccessLogFilter.java](file:///d:/Workspace/dealwear-platform/gateway/src/main/java/com/dealwear/gateway/filter/AccessLogFilter.java) | 🟡 **MEDIUM** | `[x] Đã xong` |
| **4** | **Observability & Logging** | **1.4. Logback Sensitive Masking**: Tự động che giấu `password`, `token`, `authorization` trước khi ghi STDOUT. | [SensitiveDataMasker.java](file:///d:/Workspace/dealwear-platform/common-lib/src/main/java/com/dealwear/common_lib/logging/SensitiveDataMasker.java) | 🔴 **HIGH** | `[x] Đã xong` |
| **5** | **Observability & Logging** | **1.5. Grafana & Loki Alerting Rules**: Nạp Dashboard `dealwear-api-analytics.json` và cấu hình AlertManager. | [dealwear-api-analytics.json](file:///d:/Workspace/dealwear-platform/infrastructure/monitoring/grafana/provisioning/dashboards/dealwear-api-analytics.json) | 🟢 **LOW** | `[x] Đã xong` |
| **6** | **Bảo Mật & Security** | **2.1. Dynamic Origin CORS Policy**: Khóa Origin CORS theo biến môi trường `${ALLOWED_ORIGINS}`. | [application.properties](file:///d:/Workspace/dealwear-platform/gateway/src/main/resources/application.properties) | 🔴 **HIGH** | `[x] Đã xong` |
| **7** | **Bảo Mật & Security** | **2.2. Kiểm Trả Biến Môi Trường Secret**: Đảm bảo `JWT_SECRET`, `DB_PASSWORD`, `REDIS_PASSWORD` nạp từ `.env`. | [PRODUCTION_VPS_DEPLOYMENT_CHATSHEET.md](file:///d:/Workspace/dealwear-platform/docs/vps/PRODUCTION_VPS_DEPLOYMENT_CHATSHEET.md) | 🔴 **HIGH** | `[x] Đã xong` |
| **8** | **Bảo Mật & Security** | **2.3. Rate Limiting & Chống Spam F5**: Bật Redis RateLimiter 20 req/s và cửa sổ Deduplicate 30s. | [AnalyticsController.java](file:///d:/Workspace/dealwear-platform/gateway/src/main/java/com/dealwear/gateway/controller/AnalyticsController.java) | 🟢 **LOW** | `[x] Đã xong` |
| **9** | **Cơ Sở Dữ Liệu & Redis** | **3.1. HikariCP Connection Pool Hardening**: Giới hạn max-pool-size = 20, idle-timeout = 300s. | [application.properties](file:///d:/Workspace/dealwear-platform/service/product-service/src/main/resources/application.properties) | 🟡 **MEDIUM** | `[x] Đã xong` |
| **10** | **Cơ Sở Dữ Liệu & Redis** | **3.2. Script Tự Động Backup PostgreSQL**: Cài đặt Cronjob backup nén gzip hàng ngày lúc 2h sáng. | [backup-db.sh](file:///d:/Workspace/dealwear-platform/infrastructure/backup/backup-db.sh) | 🔴 **HIGH** | `[x] Đã xong` |
| **11** | **Cơ Sở Dữ Liệu & Redis** | **3.3. Cấu Hình TTL & Memory Limit Redis**: Đặt `maxmemory-policy allkeys-lru` trong `redis.conf`. | [redis.conf](file:///d:/Workspace/dealwear-platform/infrastructure/monitoring/redis/redis.conf) | 🟡 **MEDIUM** | `[x] Đã xong` |
| **12** | **Hiệu Năng & Frontend** | **4.1. Phân Trang Phía Server (Pagination)** | [Pagination.jsx](file:///d:/Workspace/dealwear-platform/frontend/my-app/src/components/ui/Pagination.jsx) | 🟢 **LOW** | `[x] Đã xong` |
| **13** | **Hiệu Năng & Frontend** | **4.2. Build & Nén Static Asset (Gzip/Brotli)**: Nén `.js`, `.css` phía Nginx để tải trang dưới 1.5s. | [nginx.prod.conf](file:///d:/Workspace/dealwear-platform/infrastructure/nginx/nginx.prod.conf) | 🟡 **MEDIUM** | `[x] Đã xong` |
| **14** | **VPS Deployment & Nginx** | **5.1. Docker Compose Production Stack**: Bật healthcheck và `restart: unless-stopped` cho tất cả container. | [docker-compose.yml](file:///d:/Workspace/dealwear-platform/docker-compose.yml) | 🔴 **HIGH** | `[x] Đã xong` |
| **15** | **VPS Deployment & Nginx** | **5.2. Reverse Proxy Nginx & Let's Encrypt SSL**: Cấu hình Chuyển hướng HTTPS (Port 80 -> 443) và SSL Certbot. | [PRODUCTION_VPS_DEPLOYMENT_CHATSHEET.md](file:///d:/Workspace/dealwear-platform/docs/vps/PRODUCTION_VPS_DEPLOYMENT_CHATSHEET.md) | 🔴 **HIGH** | `[x] Đã xong` |

---

## 🎯 TOÀN BỘ 15/15 TASK ĐÃ HOÀN THÀNH 100%

Hệ thống DealWear Platform hiện tại đã **đạt chuẩn Production 100%**:
1. **[x] Sinh & Truyền `X-Request-ID` tự động tại Gateway ([RequestIdFilter.java](file:///d:/Workspace/dealwear-platform/gateway/src/main/java/com/dealwear/gateway/filter/RequestIdFilter.java))**
2. **[x] Gắn `requestId` vào SLF4J MDC cho toàn bộ Backend Services ([MdcCorrelationFilter.java](file:///d:/Workspace/dealwear-platform/common-lib/src/main/java/com/dealwear/common_lib/filter/MdcCorrelationFilter.java))**
3. **[x] Phát ra Wide Event Log 1 dòng duy nhất tại Gateway ([AccessLogFilter.java](file:///d:/Workspace/dealwear-platform/gateway/src/main/java/com/dealwear/gateway/filter/AccessLogFilter.java))**
4. **[x] Redact/Ẩn mật khẩu & Token tự động ([SensitiveDataMasker.java](file:///d:/Workspace/dealwear-platform/common-lib/src/main/java/com/dealwear/common_lib/logging/SensitiveDataMasker.java))**
5. **[x] Phân trang Server-side & Grafana Dashboard chuẩn API Analytics**
6. **[x] Khóa CORS theo biến môi trường `${ALLOWED_ORIGINS}`**
7. **[x] HikariCP Connection Pool & Auto Backup Database ([backup-db.sh](file:///d:/Workspace/dealwear-platform/infrastructure/backup/backup-db.sh))**
8. **[x] Nginx SSL, Reverse Proxy, Gzip & Health Check Container**
