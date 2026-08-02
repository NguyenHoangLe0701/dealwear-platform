# 🚀 VPS Production Deployment Cheat Sheet — DealWear Platform

> **Thư mục**: `docs/vps/`  
> **Phiên bản**: 1.0  
> **Mục tiêu**: Bảng tra cứu nhanh các biến môi trường, file code và vị trí dòng cần đổi khi triển khai DealWear Platform lên VPS Production.

---

## 1. 🔴 Bảng Biến Môi Trường Bắt Buộc Khai Báo Trên VPS (`.env`)

> Tạo file `.env` tại thư mục gốc dự án trên VPS và khai báo các biến sau:

| STT | Tên Biến Môi Trường | Khai báo dưới Local Dev | Khai báo BẮT BUỘC trên VPS Production | Tác dụng bảo mật & vận hành |
|:---:|---|---|---|---|
| 1 | `SPRING_PROFILES_ACTIVE` | `dev` | **`prod`** | Kích hoạt Fail-Fast (ngắt app nếu thiếu secret), tự động ẩn token khỏi URL OAuth2, bật Cookie Security. |
| 2 | `NODE_ENV` | `development` | **`production`** | Siết chặt xác thực Internal Token cho Crawler Node.js. |
| 3 | `JWT_SECRET` | *(Trống / Key dev)* | **`<Chuỗi_Base64_>=32_bytes>`** | Khóa ký JWT token chuẩn Prod. *Tạo nhanh:* `openssl rand -base64 32`. |
| 4 | `INTERNAL_TOKEN` | `dealwear_local_secret_token` | **`<Chuỗi_Bí_Mật_Nội_Bộ>`** | Token bảo mật giao tiếp giữa Gateway $\leftrightarrow$ Microservices nội bộ. |
| 5 | `ALLOWED_ORIGINS` | `http://localhost:5173` | **`https://dealwear.vn`** | Domain chính thức của trang web Frontend (chống lỗi CORS). |
| 6 | `VITE_API_URL` | `http://localhost:8080/api/v1` | **`https://dealwear.vn/api/v1`** | API Gateway Endpoint công khai để Frontend gọi xuống. |
| 7 | `VITE_OAUTH2_REDIRECT_URI` | `http://localhost:5173/oauth2/redirect` | **`https://dealwear.vn/oauth2/redirect`** | URL Callback sau khi đăng nhập Google OAuth2 thành công. |
| 8 | `DB_URL` | `jdbc:postgresql://localhost:5432/...` | **`jdbc:postgresql://<vps-db-host>:5432/dealwear`** | URL kết nối Database Postgres trên VPS. |
| 9 | `DB_USERNAME` | `postgres` | **`<vps-db-username>`** | Username truy cập Database VPS. |
| 10 | `DB_PASSWORD` | `postgres` | **`<vps-db-password>`** | Mật khẩu Database VPS. |
| 11 | `SPRING_DATA_REDIS_HOST` | `localhost` | **`<vps-redis-host>`** | Host kết nối Redis instance trên VPS. |
| 12 | `SPRING_KAFKA_BOOTSTRAP_SERVERS` | `localhost:9092` | **`<vps-kafka-host>:9092`** | Server Kafka cluster trên VPS. |

---

## 2. ☕ Bảng Rà Soát Chi Tiết File Code & Dòng Cần Đổi

| STT | Module | File Path | Vị trí Dòng | Khai báo Local Dev | Thay đổi khi lên VPS Production |
|:---:|---|---|---|---|---|
| **GW-1** | Gateway | [gateway/SecurityConfig.java](file:///d:/Workspace/dealwear-platform/gateway/src/main/java/com/dealwear/gateway/config/SecurityConfig.java#L41) | Dòng 41 | `@Value("${spring.profiles.active:dev}")` | Tự động kích hoạt khi VPS set `SPRING_PROFILES_ACTIVE=prod`. *(Không cần sửa code)* |
| **GW-2** | Gateway | [gateway/application.properties](file:///d:/Workspace/dealwear-platform/gateway/src/main/resources/application.properties#L105-L115) | Dòng 105–115 | `http://localhost:808x` | Đổi URL internal services sang tên Docker container: `http://auth-service:8082`, `http://product-service:8085`... |
| **AU-1** | Auth Service | [auth-service/AuthServiceApplication.java](file:///d:/Workspace/dealwear-platform/service/auth-service/src/main/java/com/dealwear/auth_service/AuthServiceApplication.java#L54) | Dòng 54 | Fallback dev key | Đã có code tự động Fail-Fast dừng app nếu thiếu `JWT_SECRET` trên Prod. |
| **AU-2** | Auth Service | [auth-service/OAuth2SuccessHandler.java](file:///d:/Workspace/dealwear-platform/service/auth-service/src/main/java/com/dealwear/auth_service/oauth/OAuth2SuccessHandler.java#L60) | Dòng 60 | Gắn `?token=` trên URL | Tự động **ẨN 100% TOKEN KHỎI URL** khi `activeProfile=prod`. |
| **AU-3** | Auth Service | [auth-service/application.properties](file:///d:/Workspace/dealwear-platform/service/auth-service/src/main/resources/application.properties#L45) | Dòng 45 | `frontend.url=http://localhost:5173` | Đổi thành `frontend.url=https://dealwear.vn`. |
| **CR-1** | Crawler | [instagram-crawler/api.ts](file:///d:/Workspace/dealwear-platform/service/instagram-crawler/src/interfaces/http/api.ts#L33) | Dòng 33 | `isProd = process.env.NODE_ENV === 'production'` | Tự siết `X-Internal-Token` khi container chạy `NODE_ENV=production`. |
| **CR-2** | Crawler | [instagram-crawler/.env](file:///d:/Workspace/dealwear-platform/service/instagram-crawler/.env.example#L21) | Dòng 21 | `CORS_ALLOWED_ORIGINS=http://localhost:3000` | Đổi thành `CORS_ALLOWED_ORIGINS=https://dealwear.vn`. |
| **FE-1** | Frontend | [frontend/src/services/api.js](file:///d:/Workspace/dealwear-platform/frontend/my-app/src/services/api.js#L8) | Dòng 8 | `baseURL: import.meta.env.VITE_API_URL || '/api/v1'` | Nếu chạy chung domain Nginx, giữ nguyên `/api/v1`. Nếu khác domain set `VITE_API_URL=https://dealwear.vn/api/v1`. |
| **FE-2** | Frontend | [frontend/src/services/authService.js](file:///d:/Workspace/dealwear-platform/frontend/my-app/src/services/authService.js#L98) | Dòng 98 | `http://localhost:5173/...` | Tự đọc từ `import.meta.env.VITE_OAUTH2_REDIRECT_URI`. |

---

## 3. 🌐 Bảng Cấu Hình Domain & SSL trên Nginx VPS (`nginx.prod.conf`)

| STT | File Path | Vị trí Dòng | Khai báo Local Dev | Khai báo lại khi lên VPS Production |
|:---:|---|---|---|---|
| **NG-1** | `infrastructure/nginx/nginx.prod.conf` | Server Name | `server_name localhost;` | Đổi thành `server_name dealwear.vn www.dealwear.vn;` |
| **NG-2** | `infrastructure/nginx/nginx.prod.conf` | SSL Cert Path | Path cert giả lập | Trỏ tới cert SSL thật của Certbot:<br>`ssl_certificate /etc/letsencrypt/live/dealwear.vn/fullchain.pem;` |
| **NG-3** | `infrastructure/nginx/nginx.prod.conf` | SSL Key Path | Path key giả lập | Trỏ tới key SSL thật:<br>`ssl_certificate_key /etc/letsencrypt/live/dealwear.vn/privkey.pem;` |

---

## ⚡ 4. Quy Trình 3 Bước Lên VPS Nhanh Gọn

```bash
# Bước 1: SSH vào VPS và Clone / Pull code mới nhất
git pull origin main

# Bước 2: Tạo file .env từ bảng Mục 1 trên VPS
nano .env

# Bước 3: Khởi chạy toàn bộ hệ thống bằng Docker Compose trên VPS
docker compose -f docker-compose.prod.yml up -d --build
```
