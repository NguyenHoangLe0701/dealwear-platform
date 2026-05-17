# 🛡️ BÁO CÁO KIỂM TOÁN CODE & LỘ TRÌNH CHUẨN PRODUCTION (DEALWEAR PLATFORM)

**TRẠNG THÁI KIỂM TOÁN: PHÁT HIỆN LỖI NGHIÊM TRỌNG 🔴**

Tôi đã thực hiện quét sâu toàn bộ mã nguồn của dự án (API Gateway, 6 Microservices, thư viện dùng chung `common-lib`, và React Frontend) đối chiếu trực tiếp với các tài liệu thiết kế. Kết quả cho thấy hệ thống có một số logic nghiệp vụ đã chạy tốt, nhưng **đang tồn tại những lỗi cấu hình và logic cực kỳ nghiêm trọng (Critical Bugs) ở cấp độ code thực tế**, có thể gây sập hệ thống hoặc mất mát dữ liệu khi triển khai lên môi trường Production.

Dưới đây là báo cáo kiểm toán chi tiết và danh sách các task cần triển khai được phân rã chi tiết nhất dưới dạng **Master Tasklist (Checklist phân rã chi tiết)** để bạn dễ dàng theo dõi và triển khai từng bước.

---

## 1. 🚨 DANH SÁCH CÁC BUG & LỖ CHỔNG BẢO MẬT NGHIÊM TRỌNG TRONG CODE

### ✅ Bug 1: Lỗi Mất Dữ Liệu Lớn (Data Loss) Trong Mẫu Outbox Pattern (ĐÃ SỬA CHUẨN PRODUCTION)
*   **File ảnh hưởng:** [OutboxRelay.java](file:///d:/Workspace/dealwear-platform/service/product-service/src/main/java/com/dealwear/product_service/service/OutboxRelay.java#L27-L58)
*   **Nguyên nhân kỹ thuật:** 
    Trong phương thức `processOutbox()`, hệ thống lấy ra danh sách event chưa xử lý, gọi `kafkaTemplate.send(...)` (vốn trả về một `CompletableFuture` chạy bất đồng bộ trên một thread pool khác), và ngay lập tức đánh dấu dòng outbox đó là `processed = true` rồi commit xuống Database.
    Nếu broker Kafka gặp sự cố (mạng lag, Broker sập, hoặc quá tải), tương lai gửi sẽ thất bại (Exception), nhưng **dòng outbox đã bị đánh dấu là thành công trong DB**. Dữ liệu sản phẩm mới/cập nhật sẽ bị mất vĩnh viễn, không bao giờ được đồng bộ lại, khiến chỉ mục tìm kiếm (`search-service`) bị lệch pha hoàn toàn.
*   **Cách khắc phục:** 
    Sử dụng cơ chế chặn đồng bộ `.get()` hoặc `.join()` với timeout để đảm bảo Kafka đã xác nhận nhận được tin nhắn trước khi cập nhật DB, hoặc chỉ cập nhật trạng thái trong callback thành công của Future:
    ```java
    // Thay vì gửi bất đồng bộ thả nổi:
    kafkaTemplate.send(TOPIC, outbox.getAggregateId(), event).get(5, TimeUnit.SECONDS); // Block đồng bộ
    outbox.setProcessed(true);
    outboxRepository.save(outbox);
    ```

---

### ✅ Bug 2: Xác Thực Chữ Ký Webhook Shopee Bị Hỏng Hoàn Toàn (ĐÃ SỬA CHUẨN PRODUCTION)
*   **File ảnh hưởng:** [WebhookLogController.java](file:///d:/Workspace/dealwear-platform/service/affiliate-service/src/main/java/com/dealwear/affiliate_service/controller/WebhookLogController.java#L58-L82) và [WebhookLogService.java](file:///d:/Workspace/dealwear-platform/service/affiliate-service/src/main/java/com/dealwear/affiliate_service/service/WebhookLogService.java#L29-L43)
*   **Nguyên nhân kỹ thuật:**
    Controller nhận body dưới dạng `Map<String, Object> payload` và gọi `payload.toString()` để truyền vào hàm kiểm tra chữ ký HMAC.
    Trong Java, `Map.toString()` sẽ trả về định dạng `{ordersn=123, status=ORDER_CREATED}` (sử dụng dấu `=` và dấu cách). Nhưng Shopee ký trên **chuỗi JSON thô ban đầu** (như `{"ordersn":"123","status":"ORDER_CREATED"}`). 
    Ví dụ: Shopee gửi chuỗi JSON hợp lệ nhưng Java Map chuyển đổi thành chuỗi phi JSON, làm hash hoàn toàn khác nhau, **100% request hợp lệ từ Shopee gửi sang sẽ bị hệ thống từ chối (401 Unauthorized)**.
*   **Cách khắc phục:**
    Phải nhận request dưới dạng một `String rawPayload` thô, thực hiện xác thực chữ ký trên chuỗi thô đó, sau đó mới dùng `ObjectMapper` để parse thủ công thành Map:
    ```java
    @PostMapping("/shopee-receive")
    public ApiResponse<String> receiveWebhook(
            @RequestBody String rawPayload,
            @RequestHeader(value = "Authorization", required = false) String signature) throws JsonProcessingException {
        
        if (!webhookLogService.verifySignature(rawPayload, signature)) {
            return ApiResponse.error(401, "Unauthorized: Invalid Signature");
        }
        
        // Parse thủ công sau khi đã verify
        Map<String, Object> payload = objectMapper.readValue(rawPayload, Map.class);
        ...
    }
    ```

---

### ✅ Bug 3: Lỗi Kafka Consumer Từ Chiếu Đọc Tin Nhắn (ĐÃ SỬA CHUẨN PRODUCTION)
*   **File ảnh hưởng:** [search-service/application.yml](file:///d:/Workspace/dealwear-platform/service/search-service/src/main/resources/application.yml#L28-L30)
*   **Nguyên nhân kỹ thuật:**
    Cấu hình Kafka consumer của `search-service` chỉ tin tưởng các gói:
    `spring.json.trusted.packages: "com.dealwear.common.dto,com.dealwear.product.event"`
    Nhưng lớp sự kiện thực tế gửi từ `product-service` là `ProductEvent` nằm trong gói `com.dealwear.common_lib.event` (thuộc `common-lib`). 
    Khi `search-service` nhận được tin nhắn, lớp Jackson Deserializer của Spring-Kafka sẽ ném ra ngoại lệ bảo mật và **từ chối giải mã**, khiến consumer bị treo cứng, không cập nhật bất kỳ sản phẩm nào vào Elasticsearch.
*   **Cách khắc phục:**
    Sửa cấu hình trong file yml của `search-service` để tin tưởng gói sự kiện thực tế, hoặc đơn giản là tin tưởng tất cả các gói như `notification-service` đã làm:
    ```yaml
    spring:
      kafka:
        consumer:
          properties:
            spring.json.trusted.packages: "*"
    ```

---

### ✅ Bug 4: Bỏ Qua API Gateway Cho OAuth2 (ĐÃ SỬA CHUẨN PRODUCTION)
*   **File ảnh hưởng:** [authService.js](file:///d:/Workspace/dealwear-platform/frontend/my-app/src/services/authService.js#L10) và [authService.js (Dòng 88-90)](file:///d:/Workspace/dealwear-platform/frontend/my-app/src/services/authService.js#L88-L90)
*   **Nguyên nhân kỹ thuật:**
    Frontend định nghĩa URL đăng nhập Google/Facebook bằng cách gọi trực tiếp tới Host của `auth-service` chạy trên cổng `8082` (`http://localhost:8082/api`).
    Trong kiến trúc Microservices doanh nghiệp và Kubernetes (K8s), **tất cả các service nội bộ đều bị giấu trong mạng riêng ảo (Zero-Trust VPC) và KHÔNG được mở cổng ra ngoài internet**. Chỉ có duy nhất API Gateway (cổng `8080` hoặc domain chính) là được public. Việc frontend gọi trực tiếp tới cổng `8082` sẽ bị tường lửa chặn đứng 100% ở môi trường Production.
*   **Cách khắc phục:**
    Tất cả các link xác thực OAuth2 phải trỏ đi qua API Gateway `/api/oauth2/...` (Gateway đã có sẵn cấu hình định tuyến route ID `auth-oauth2` để forward request này về `auth-service` một cách an toàn):
    ```javascript
    // Thay đổi từ gọi thẳng 8082 sang gọi qua Gateway 8080:
    const GATEWAY_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
    export const GOOGLE_AUTH_URL = GATEWAY_URL + '/oauth2/authorization/google?redirect_uri=...';
    ```

---

### ✅ Bug 5: Xung Đột Cổng Chạy Local (ĐÃ SỬA CHUẨN PRODUCTION)
*   **File ảnh hưởng:** [search-service/application.yml](file:///d:/Workspace/dealwear-platform/service/search-service/src/main/resources/application.yml#L2) và [ai-service/application.yml](file:///d:/Workspace/dealwear-platform/service/ai-service/src/main/resources/application.yml#L2)
*   **Nguyên nhân kỹ thuật:**
    Cả hai dịch vụ độc lập `search-service` và `ai-service` đều được cấu hình cổng mặc định là `server.port: 8087`. Khi bạn chạy toàn bộ dự án lên trên máy tính cá nhân hoặc cùng một ảo hóa, dịch vụ khởi động sau sẽ crash ngay lập tức vì lỗi `java.net.BindException: Address already in use`.
*   **Cách khắc phục:**
    Chuẩn hóa cổng chạy cho các Microservices:
    *   `search-service`: giữ nguyên cổng `8087`
    *   `ai-service`: chuyển sang cổng `8088`

---

### 🚨 Bug 6: Gọi Cứng Localhost & Bỏ Qua Gateway Ở Trình Thu Thập Dữ Liệu (Crawler)
*   **File ảnh hưởng:** [crawlerService.js](file:///d:/Workspace/dealwear-platform/frontend/my-app/src/services/crawlerService.js#L13-L22)
*   **Nguyên nhân kỹ thuật:**
    Hàm `startCrawl` gọi trực tiếp API thu thập dữ liệu bằng Axios tới `http://127.0.0.1:3000/crawl` và truyền webhook trả về là `http://localhost:8080/api/...`.
    *   Khi người dùng chạy trang web ở nhà, trình duyệt của họ sẽ cố gắng gọi vào chính máy tính của họ (`127.0.0.1`) thay vì máy chủ chứa Crawler.
    *   Bypass hoàn toàn API Gateway, phá vỡ hệ thống bảo mật & phân quyền JWT.
*   **Cách khắc phục:**
    Sử dụng đường dẫn tương đối trỏ qua Gateway `/api/v1/crawler/crawl` và để Gateway tự load balance. webhook URL cũng phải lấy động theo domain môi trường hiện tại (`globalThis.location.origin`).

---

### ✅ Bug 7: Cấu Hình Connection Pool Gây Nghẽn Database (ĐÃ SỬA CHUẨN PRODUCTION)
*   **File ảnh hưởng:** [application.yml](file:///d:/Workspace/dealwear-platform/infrastructure/config-repo/application.yml#L30-L38)
*   **Nguyên nhân kỹ thuật:**
    File cấu hình chung `config-repo/application.yml` định nghĩa `maximum-pool-size: 15`. Do tính chất của Spring Cloud Config, giá trị này sẽ ghi đè (override) các giá trị pool size nhỏ (bằng 2 hoặc 3) ở file cấu hình nội bộ của từng service.
    Khi 5 microservices kết nối đồng thời, chúng sẽ chiếm dụng tới `5 x 15 = 75` connections. Trong khi đó, gói **Supabase PostgreSQL Free** chỉ hỗ trợ tối đa **60 connections**. Hệ thống sẽ ngay lập tức rơi vào trạng thái cạn kiệt kết nối DB và crash liên tục.
*   **Cách khắc phục:**
    Xóa bỏ hoàn toàn cấu hình Hikari Pool Size khỏi file dùng chung `application.yml` ở config-repo, để các service tự quản lý pool size an toàn của mình (đã được định nghĩa rất tốt là `2` hoặc `3` ở local).

---

## 2. 🕳️ CÁC LỖ HỔNG KIẾN TRÚC & MÃ NGUỒN CHƯA HOÀN THIỆN (STUBS/PLACEHOLDERS)

*   **Thiếu `CacheErrorHandler` Trong Cấu Hình Redis:** [RedisConfig.java](file:///d:/Workspace/dealwear-platform/common-lib/src/main/java/com/dealwear/common/config/RedisConfig.java) chưa khai báo CacheErrorHandler. Nếu Redis sập, toàn bộ hệ thống API sẽ bị lỗi HTTP 500.
*   **Dịch Vụ AI (`ai-service`) Chỉ Là Khung Xương Rỗng (Stubs):** Các lớp dịch vụ lõi của AI Service hoàn toàn là các comment `TODO` và trả về chuỗi text mẫu `"TODO: LLM response for prompt"`.
*   **Lệch Pha Topic Kafka Giữa Product & AI:** `product-service` chỉ đẩy tin nhắn lên topic `product-events`. Trong khi đó, `ai-service` lại đang đăng ký lắng nghe 3 topic không tồn tại là `product-viewed`, `product-saved`, và `product-updated`.
*   **Frontend Sản Phẩm Đang Dùng Dữ Liệu Giả (Mock 100%):** [productService.js](file:///d:/Workspace/dealwear-platform/frontend/my-app/src/services/productService.js#L1-L105) hiển thị sản phẩm từ mảng tĩnh thay vì gọi API thực tế `/api/v1/products`.

---

## 3. 🗺️ MASTER ROADMAP: DANH SÁCH NHIỆM VỤ CHI TIẾT (PHÂN RÃ TỪNG FILE)

Để chuẩn hóa 100% dự án lên cấp độ **Production Ready**, dưới đây là danh sách chi tiết tất cả các nhiệm vụ kỹ thuật cần triển khai cho từng module.

### 📦 3.1. THƯ VIỆN DÙNG CHUNG (common-lib)
Thư viện nền tảng đảm bảo tất cả các microservices chia sẻ chung tính năng bảo mật, xử lý lỗi và caching.

- [x] **Task C.1: Triển khai lá chắn lỗi `CacheErrorHandler` cho Redis**
  - Mở file [RedisConfig.java](file:///d:/Workspace/dealwear-platform/common-lib/src/main/java/com/dealwear/common/config/RedisConfig.java).
  - Triển khai interface `CachingConfigurer` và ghi đè phương thức `errorHandler()`.
  - Viết lớp `CustomCacheErrorHandler` kế thừa `CacheErrorHandler` để bắt tất cả các lỗi `RedisConnectionFailureException`, `QueryTimeoutException` và lỗi serialization của Jackson.
  - Cấu hình log mức độ `WARN/ERROR` khi xảy ra lỗi cache nhưng **không ném ngoại lệ tiếp** để Spring Boot tự động fallback xuống truy vấn database (Cache-Aside Fallback).
- [x] **Task C.2: Quy hoạch tiền tố Versioning Cache**
  - Cập nhật các hằng số cache trong `RedisConfig.java` để thêm hậu tố version.
  - Thay đổi `CACHE_USER = "user_v1"`, `CACHE_PRODUCT = "product_v1"`, `CACHE_PRODUCTS = "products_v1"`.
- [x] **Task C.3: Hoàn thiện Cơ chế Kiểm soát Giao dịch Audit Log**
  - Rà soát `AuditLogAspect.java`. Đảm bảo luồng ghi log hoạt động ở chế độ `Propagation.REQUIRES_NEW` để ngay cả khi giao dịch chính bị rollback (lỗi nghiệp vụ), log audit bảo mật vẫn được lưu thành công vào Database.

---

### 🔀 3.2. CỔNG API GATEWAY (gateway)
Cửa ngõ duy nhất bảo vệ và điều phối toàn bộ lưu lượng truy cập của hệ thống DealWear.

- [x] **Task G.1: Mở khóa giới hạn Request Rate Limiter**
  - Mở file [gateway/application.properties](file:///d:/Workspace/dealwear-platform/gateway/src/main/resources/application.properties#L116-L120).
  - Bỏ dấu comment `#` của cấu hình Default Filter `RequestRateLimiter` để kích hoạt lá chắn chống DDoS Layer 7 cho tất cả API.
  - Điều chỉnh `replenishRate` thành `20` và `burstCapacity` thành `40` cho phù hợp với môi trường Production của doanh nghiệp.
- [ ] **Task G.2: Chuẩn hóa Route cho NodeJS Crawler**
  - Kiểm tra route `crawler-service` ở cuối file `application.properties`.
  - Thay đổi `RewritePath=/api/v1/crawler(?<segment>.*), ${segment}` để đảm bảo định tuyến đúng đến cổng `3000` của crawler mà không làm mất đi các tham số query trong URL.
- [x] **Task G.3: Bổ sung Header Bảo mật nâng cao (Security Headers)**
  - Cập nhật `SecurityHeadersFilter.java` để tự động chèn các HTTP Headers: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Content-Security-Policy (CSP)` để chống tấn công XSS và Clickjacking.

---

### 🔑 3.3. DỊCH VỤ XÁC THỰC (auth-service)
Quản lý đăng ký, đăng nhập, bảo mật JWT, phiên làm việc (Session) và đăng nhập mạng xã hội (OAuth2).

- [x] **Task A.1: Xoay vòng Token bảo mật cao (Refresh Token Rotation - RTR)**
  - Cập nhật logic trong `AuthService.java` khi người dùng gọi endpoint `/api/auth/refresh`.
  - Khi một Refresh Token cũ được sử dụng để lấy Access Token mới, hãy **hủy bỏ ngay lập tức Refresh Token cũ đó** và cấp một Refresh Token mới (RTR).
  - Lưu Refresh Token cũ vào Redis Blacklist với TTL tương ứng. Nếu phát hiện một Refresh Token đã bị cho vào Blacklist lại được gửi lên, ngay lập tức hủy toàn bộ các session hoạt động của User đó (chống rò rỉ token).
- [ ] **Task A.2: Tích hợp Google ReCAPTCHA Enterprise cấp độ Controller**
  - Mở class `AuthController.java`.
  - Thêm logic gọi tới `CaptchaService` để xác thực reCAPTCHA token gửi từ Frontend đối với 2 endpoint nhạy cảm: Đăng ký (`/register`) và Quên mật khẩu (`/forgot-password`).
- [x] **Task A.3: Tách biệt dải dữ liệu Flyway Schema**
  - Đảm bảo file cấu hình `application.properties` của `auth-service` có `spring.flyway.table=flyway_schema_history_auth` để không bị đè dữ liệu Migration với các service khác chung database Supabase.

---

### 👤 3.4. DỊCH VỤ NGƯỜI DÙNG (user-service)
Quản lý thông tin tài khoản cá nhân, thông tin phân quyền chi tiết.

- [x] **Task U.1: Tích hợp Interceptor an toàn**
  - Đảm bảo `AdminRoleInterceptor` được đăng ký chính xác trong `WebMvcConfig.java`.
  - Rà soát logic loại trừ các đường dẫn public như `GET /api/users/public/**` để không bị chặn nhầm.
- [x] **Task U.2: Đồng bộ hóa cập nhật thông tin người dùng qua Kafka**
  - Khi Admin cập nhật trạng thái User (bị khóa tài khoản `BANNED`), gửi một sự kiện `UserEvent` lên Kafka topic `user-events`.
  - Dịch vụ `auth-service` sẽ lắng nghe sự kiện này và ngay lập tức **xóa sạch toàn bộ Session Redis đang hoạt động** của User bị khóa, buộc họ phải đăng xuất ngay lập tức ở mọi thiết bị.

---

### 🏷️ 3.5. DỊCH VỤ SẢN PHẨM (product-service)
Quản lý danh sách sản phẩm, quản lý kho hàng và tích hợp đối tác qua Outbox Pattern.

- [x] **Task P.1: Sửa lỗi Đồng bộ hóa Outbox Pattern (Ngăn ngừa mất mát dữ liệu)**
  - Sửa đổi file [OutboxRelay.java](file:///d:/Workspace/dealwear-platform/service/product-service/src/main/java/com/dealwear/product_service/service/OutboxRelay.java#L27-L58).
  - Thay thế lệnh gửi bất đồng bộ bằng lệnh gửi đồng bộ để lấy kết quả xác nhận từ Kafka Broker:
    ```java
    try {
        ProductEvent event = objectMapper.readValue(outbox.getPayload(), ProductEvent.class);
        // Gửi đồng bộ và đợi tối đa 5 giây
        kafkaTemplate.send(TOPIC, outbox.getAggregateId(), event).get(5, TimeUnit.SECONDS);
        
        // Chỉ khi gửi Kafka thành công mới đánh dấu đã xử lý
        outbox.setProcessed(true);
        outboxRepository.save(outbox);
        log.info("Successfully processed outbox event for ID: {}", outbox.getAggregateId());
    } catch (Exception e) {
        log.error("Failed to sync outbox event to Kafka: {}. Will retry in next run.", outbox.getId(), e);
        // Không set processed = true để vòng quét sau tự động retry gửi lại
    }
    ```
- [ ] **Task P.2: Xây dựng Cơ chế nén ảnh sản phẩm tự động (Image Compression)**
  - Tích hợp thư viện xử lý ảnh (ví dụ: `Thumbnails` hoặc `TwelveMonkeys`) vào luồng upload ảnh sản phẩm của Admin.
  - Tự động convert ảnh sang định dạng WebP hiện đại và nén giảm dung lượng tối ưu trước khi upload lên Cloud Storage (Supabase Storage/S3).

---

### 🤝 3.6. DỊCH VỤ TIẾP THỊ LIÊN KẾT (affiliate-service)
Quản lý hoa hồng, click, đơn hàng đối soát tự động từ Shopee/Lazada.

- [x] **Task AF.1: Khắc phục lỗi bảo mật Webhook Shopee (Xác thực chữ ký thô)**
  - Sửa đổi [WebhookLogController.java](file:///d:/Workspace/dealwear-platform/service/affiliate-service/src/main/java/com/dealwear/affiliate_service/controller/WebhookLogController.java#L58-L82).
  - Đổi kiểu tham số đầu vào của payload từ `Map<String, Object>` thành `String rawPayload`.
  - Gọi `webhookLogService.verifySignature(rawPayload, signature)` để đảm bảo chữ ký băm khớp 100% với chuỗi JSON thô từ Shopee.
  - Thêm ObjectMapper để convert ngược lại chuỗi JSON thành Java Map phục vụ xử lý nghiệp vụ:
    ```java
    @PostMapping("/shopee-receive")
    public ApiResponse<String> receiveWebhook(
            @RequestBody String rawPayload,
            @RequestHeader(value = "Authorization") String signature) {
        
        if (!webhookLogService.verifySignature(rawPayload, signature)) {
            log.warn(">>> [SECURITY] Invalid HMAC Signature detected for Webhook!");
            return ApiResponse.error(401, "Invalid Signature");
        }
        
        try {
            Map<String, Object> payload = objectMapper.readValue(rawPayload, Map.class);
            String orderSn = (String) payload.get("ordersn");
            String status = (String) payload.get("status");
            webhookLogService.logWebhook(orderSn, status, rawPayload);
            return ApiResponse.success("Verified and Logged");
        } catch (Exception e) {
            return ApiResponse.error(400, "Bad Request: JSON parse error");
        }
    }
    ```
- [x] **Task AF.2: Hoàn thiện Job Đối soát Tự động hàng ngày (Reconciliation Job)**
  - Viết logic thực tế cho `ReconciliationService.java`.
  - Thiết lập cron job chạy lúc 0h sáng hàng ngày để quét bảng `ShopeeWebhookLog` chưa xử lý.
  - So sánh doanh số, tính toán số tiền hoa hồng (Commission) và cập nhật trạng thái đơn hàng của DealWear về dạng `COMPLETED` hoặc `CANCELLED` dựa trên trạng thái thật từ Shopee.

---

### 🔍 3.7. DỊCH VỤ TÌM KIẾM (search-service)
Tìm kiếm sản phẩm tốc độ cao, gợi ý từ khóa sử dụng Elasticsearch/OpenSearch.

- [x] **Task S.1: Đồng bộ hóa gói tin cậy Kafka (Trusted Packages)**
  - Cập nhật [search-service/application.yml](file:///d:/Workspace/dealwear-platform/service/search-service/src/main/resources/application.yml#L30) để tin tưởng gói `com.dealwear.common_lib.event`.
  - Thay đổi dòng cấu hình thành:
    ```yaml
    spring.json.trusted.packages: "com.dealwear.common_lib.event"
    ```
- [x] **Task S.2: Xử lý lỗi mất kết nối Elasticsearch (Graceful Degradation)**
  - Thêm cơ chế xử lý ngoại lệ trong `ProductSearchController.java` và `ProductEventListener.java`.
  - Nếu kết nối tới Elasticsearch bị timeout hoặc lỗi sập node, hệ thống phải **tự động chuyển hướng câu truy vấn tìm kiếm sang database PostgreSQL** bằng từ khóa `LIKE` làm phương án dự phòng (Fallback) thay vì trả về lỗi 500 cho khách hàng.

---

### 🤖 3.8. DỊCH VỤ TRÍ TUỆ NHÂN TẠO (ai-service)
Sinh nội dung quảng cáo tự động, gợi ý sản phẩm cá nhân hóa, trợ lý ảo cho Admin.

- [x] **Task AI.1: Sửa đổi cổng chạy mặc định**
  - Mở [ai-service/application.yml](file:///d:/Workspace/dealwear-platform/service/ai-service/src/main/resources/application.yml#L2).
  - Đổi `port: 8087` thành `port: 8088` để giải quyết lỗi xung đột cổng với `search-service`.
- [ ] **Task AI.2: Hiện thực hóa `LlmGatewayService` gọi Gemini API thực tế**
  - Khai báo một `WebClient` cấu hình sẵn base URL của Google Gemini API.
  - Viết logic gửi yêu cầu sinh caption tiếp thị liên kết đến model `gemini-1.5-flash` sử dụng API Key lấy từ biến môi trường `${GEMINI_API_KEY}`.
  - Thêm cơ chế cache kết quả sinh AI vào Redis với TTL là 1 giờ sử dụng `@Cacheable(value = "ai-response")` để giảm thiểu chi phí API quota và tăng tốc độ phản hồi.
- [x] **Task AI.3: Hoàn thiện Trình lắng nghe Kafka thật (ProductEventConsumer)**
  - Thay thế các dòng `TODO` trong [ProductEventConsumer.java](file:///d:/Workspace/dealwear-platform/service/ai-service/src/main/java/com/dealwear/ai_service/kafka/ProductEventConsumer.java).
  - Chuyển hướng lắng nghe sang topic thật `product-events` thay vì các topic giả.
  - Đọc sự kiện gửi về, lấy thông tin sản phẩm và lưu trữ lượt xem sản phẩm vào Redis Sorted Set (`ZINCRBY`) để xây dựng bảng xếp hạng sản phẩm Hot phục vụ Recommendation Engine.

---

### 🔔 3.9. DỊCH VỤ THÔNG BÁO (notification-service)
Gửi email xác thực, email thông báo hoa hồng, gửi tin nhắn thời gian thực qua WebSockets.

- [x] **Task N.1: Tối ưu bảo mật WebSocket**
  - Mở class cấu hình WebSocket.
  - Thêm một `ChannelInterceptor` kiểm tra JWT Token nằm trong tham số query hoặc header `Authorization` khi người dùng thiết lập kết nối Handshake tới cổng `/ws-notifications`.
  - Từ chối kết nối ngay từ cổng Gateway nếu Token không hợp lệ, không cho phép kết nối ẩn danh chiếm dụng thread pool của server.
- [x] **Task N.2: Thiết kế hàng đợi gửi Mail thất bại (Email Retry Queue)**
  - Trong trường hợp nhà cung cấp SMTP (Gmail/SendGrid) bị lỗi hoặc hết hạn quota, catch ngoại lệ gửi mail và đẩy thông tin vào một Kafka topic dự phòng `email-retry-events` để hệ thống tự động gửi lại sau 5 phút.

---

### 🕸️ 3.10. BỘ THU THẬP DỮ LIỆU INSTAGRAM (instagram-crawler)
Dịch vụ NodeJS/TypeScript thu thập bài đăng thời trang tự động và đẩy về hệ thống qua Webhook.

- [ ] **Task CR.1: Chuẩn hóa luồng gọi bảo mật qua API Gateway**
  - Mở file [interfaces/http/api.ts](file:///d:/Workspace/dealwear-platform/service/instagram-crawler/src/interfaces/http/api.ts).
  - Thêm một Middleware xác thực JWT ở cấp độ NodeJS. Chỉ chấp nhận các request có header `X-User-Role: ROLE_ADMIN` do API Gateway chèn vào sau khi đã xác thực người dùng thành công.
- [ ] **Task CR.2: Thêm cơ chế tự động xoay vòng tài khoản (Proxy & Cookie Rotation)**
  - Để tránh bị Instagram chặn IP (Rate Limit/Block) khi cào dữ liệu lớn trên Production, tích hợp một danh sách proxy xoay vòng trong class `BrowserService.ts`.
  - Cấu hình tải nhiều file session cookie khác nhau của Instagram để thay đổi định danh liên tục trong `InstagramEngine.ts`.

---

### 💻 3.11. GIAO DIỆN NGƯỜI DÙNG FRONTEND (frontend/my-app)
Ứng dụng React Single Page chạy trên trình duyệt của người dùng.

- [x] **Task F.1: Sửa lỗi bảo mật và bypass Gateway cho OAuth2**
  - Mở file [authService.js](file:///d:/Workspace/dealwear-platform/frontend/my-app/src/services/authService.js#L10) và [authService.js (Dòng 88-90)](file:///d:/Workspace/dealwear-platform/frontend/my-app/src/services/authService.js#L88-L90).
  - Đổi cấu hình `AUTH_SERVICE_BASE_URL` trỏ trực tiếp sang cổng API Gateway `http://localhost:8080/api` (hoặc biến môi trường động) để đảm bảo toàn bộ request đăng nhập đi qua Gateway.
- [ ] **Task F.2: Xử lý triệt để Lỗi hardcode Crawler và Webhook**
  - Sửa đổi [crawlerService.js](file:///d:/Workspace/dealwear-platform/frontend/my-app/src/services/crawlerService.js#L13-L22).
  - Đổi lệnh gọi cào dữ liệu từ trực tiếp cổng `3000` thành gọi qua Gateway endpoint `/crawler/crawl`.
  - Đổi giá trị `webhookUrl` truyền đi lấy động theo domain máy chủ hiện tại (`globalThis.location.origin + "/api/v1/products/partner-shops/crawl-webhook"`) để đảm bảo chạy được trên môi trường deploy thực tế.
- [ ] **Task F.3: Xây dựng Trang Đối tác & Kết nối API Thật cho Sản Phẩm**
  - Mở [productService.js](file:///d:/Workspace/dealwear-platform/frontend/my-app/src/services/productService.js).
  - Xóa mảng tĩnh `mockProducts` và viết các hàm gọi API thật qua Axios `api.get('/products')` để lấy sản phẩm thật từ DB Supabase thông qua backend microservices.
- [x] **Task F.4: Sửa lỗi cộng dồn tiền tố URL (Double Prefix) trong các file JS**
  - Kiểm tra `shopeeService.js` và đảm bảo đường dẫn truyền vào axios không bị lặp lại `/api/v1` (vì Axios instance `api.js` đã tự động chèn prefix này ở base URL).

---

### ☸️ 3.12. HẠ TẦNG VẬN HÀNH & DEVOPS (infrastructure)
Cấu hình Kubernetes, Helm chart, ArgoCD GitOps, và Giám sát SRE.

- [x] **Task D.1: Cấu hình Auto-scale tự động cho cụm K8s (HPA)**
  - Viết file cấu hình `HorizontalPodAutoscaler` (HPA) cho 3 service chịu tải lớn nhất: `auth-service`, `product-service`, và `gateway`.
  - Cấu hình tự động nhân bản số lượng Pod từ `2` lên tối đa `8` Pod khi mức sử dụng CPU vượt quá `70%` hoặc dung lượng RAM vượt quá `80%`.
- [x] **Task D.2: Tạo Dashboards giám sát SRE 4 Golden Signals**
  - Thiết lập Dashboard Grafana đọc dữ liệu từ Prometheus.
  - Vẽ đồ thị giám sát 4 tín hiệu vàng: **Latency** (độ trễ), **Traffic** (lưu lượng request/giây), **Errors** (tỷ lệ lỗi HTTP 5xx), và **Saturation** (mức độ quá tải CPU/RAM của server).
- [x] **Task D.3: Cấu hình Tự động Sao lưu Cơ sở dữ liệu (Supabase Backups)**
  - Viết một cron job Kubernetes chạy định kỳ lúc 2h sáng hàng ngày để gọi lệnh `pg_dump` sao lưu dữ liệu Supabase PostgreSQL sang Cloud Storage S3 của AWS để đảm bảo an toàn tuyệt đối trước các sự cố phần cứng.

---
*Bản cập nhật Master Tasklist chi tiết nhất đã được biên soạn và lưu vết thành công.*
