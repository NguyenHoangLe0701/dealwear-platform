# 🤖 BÁO CÁO RÀ SOÁT TỐI THƯỢNG GIAI ĐOẠN 6: TRÍ TUỆ NHÂN TẠO AI, KUBERNETES & HẠ TẦNG CDN (ULTIMATE PHASE 6 AUDIT)

**Hệ thống phân tích:** DealWear Platform Enterprise Scalability (Google Gemini LLM Integration, Kubernetes Multi-Instance Scaling, Flyway Migration Locks, Nginx CDN Cache Headers)  
**Mục tiêu:** Nhận diện các nguyên nhân rủi ro gây **NỔI BÃỜ LỖI AI BLOCKING**, **CRASH KUBERNETES PODS KHI SCALE REPLICAS** và **TỐI ƯU BĂNG THÔNG SERVER**.

---

## 📌 Executive Summary (Tóm Tắt Rủi Ro Giai Đoạn 6)

```mermaid
graph TD
    A[Rủi ro mở rộng Phase 6] --> B[1. AI Gemini Blocking: Lỗi .block() trên WebClient gây phong tỏa Tomcat Thread]
    A --> C[2. Kubernetes Lock Crash: Xung đột Flyway Migration khi Scale > 1 Pod Replicas]
    A --> D[3. Tốn 10x Băng thông VPS: Nginx thiếu Cache-Control Immutable cho Frontend Bundle]
```

---

## 🚨 NHÓM RỦI RO TRÍ TUỆ NHÂN TẠO AI & KUBERNETES SCALING

### 🔴 1. Phong Tỏa Luồng Khi Gọi AI Gemini API (`LlmGatewayService.block()`)
* **Vị trí trong mã nguồn**:
  - [LlmGatewayService.java](file:///d:/Workspace/dealwear-platform/service/product-service/src/main/java/com/dealwear/product_service/ai/LlmGatewayService.java#L60) (`product-service`).
* **Cơ chế gây lỗi**:
  - Lệnh `.block()` ép luồng xử lý đứng chờ kết quả từ Google Gemini API đồng bộ.
  - Khi Gemini API bị trễ 20s hoặc bị dính Rate Limit HTTP 429, luồng Tomcat bị chiếm giữ hoàn toàn.
  - Nếu gọi từ Reactive Netty Thread (Gateway), Java ném thẳng lỗi `java.lang.IllegalStateException: block()/blockFirst()/blockLast() are blocking, which is not supported in thread reactor-http-nio-1`.
* **Giải pháp khắc phục**:
  - Chuyển `generateText` trả về non-blocking `Mono<String>` hoặc bọc trong CompletableFuture có Fallback Regex Parser khi Gemini bị sập.

---

### 🔴 2. Crash Pods Khi Scale Đa Instance Trên Kubernetes (`Flyway Migration Lock`)
* **Vị trí trong mã nguồn**:
  - Cấu hình Flyway trên `auth-service`, `product-service`, `affiliate-service`.
* **Cơ chế gây lỗi**:
  - Khi scale `product-service` lên 3 Replicas trên Kubernetes/Swarm, cả 3 Pod khởi động cùng lúc và tranh giành thực thi Flyway Database Migration.
  - Một Pod khóa bảng `flyway_schema_history` khiến 2 Pod còn lại ném lỗi `FlywayException: Unable to obtain lock for table`, dẫn đến **Pod CrashLoopBackOff**.
* **Giải pháp khắc phục**:
  - Khai báo `spring.flyway.lock-retry-count=10` để các Pod phụ kiên nhẫn chờ Pod chính migrate xong.

---

### 🟠 3. Tốn Gấp 10 Lần Băng Thông VPS Do Thiếu Nginx Static Asset Cache
* **Vị trí trong mã nguồn**:
  - `infrastructure/nginx/nginx.prod.conf`
* **Cơ chế gây trễ**:
  - Nginx phục vụ các tệp JS, CSS, Font và hình ảnh mà thiếu header `Cache-Control: public, max-age=31536000, immutable`.
  - Mỗi lần người dùng F5 hoặc chuyển trang, trình duyệt buộc phải nạp lại toàn bộ tệp bundle JS 2MB từ VPS.
* **Giải pháp khắc phục**:
  - Thêm block location static asset trong Nginx: `location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff2)$ { expires 1y; add_header Cache-Control "public, no-transform"; }`.

---

## 🛠️ BẢNG TỔNG HỢP PHASE 6 (AI & HIGH AVAILABILITY)

| STT | Rủi ro Phase 6 | Mức độ | Phương án xử lý chuẩn Enterprise |
| :-: | :--- | :-: | :--- |
| **1** | WebClient `.block()` AI Crash | 🔴 **CRITICAL** | Chuyển sang Reactive `Mono<String>` hoặc `@Async` CompletableFuture với Fallback Regex. |
| **2** | Flyway Migration K8s Lock | 🔴 **CRITICAL** | Cấu hình `spring.flyway.lock-retry-count=10` cho tất cả Microservices. |
| **3** | Tốn Băng thông Nginx | 🟠 **HIGH** | Thêm header `Cache-Control: immutable` và `expires 1y` cho Frontend Bundle. |
