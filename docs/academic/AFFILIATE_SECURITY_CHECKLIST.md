# Affiliate Link Security Checklist (Advanced Production-Ready)

Tài liệu này mô tả kiến trúc bảo mật chuyên sâu cho module Affiliate (Tiếp thị liên kết), hướng đến việc chống lại các cuộc tấn công Hijacking và Scraping có chủ đích.

## Mô Hình Kiến Trúc Trực Quan

![Kiến trúc bảo vệ Affiliate Link](./images/affiliate_security_architecture.png)

## Sơ Đồ Luồng Xử Lý (Sequence Diagram)

```mermaid
sequenceDiagram
    participant Client as Client (IP/Browser)
    participant Gateway as API Gateway
    participant Interceptor as Security Interceptor
    participant Redis as Redis Cache (Rate Limit/Blacklist)
    participant Redirector as Secure Redirect Service
    
    Client->>Gateway: Click Affiliate Link (/go/{id}?sig=...&exp=...)
    Gateway->>Interceptor: Forward Request
    
    rect rgb(255, 230, 230)
        Note over Interceptor,Redis: Behavior-based Bot Detection
        Interceptor->>Redis: 1. Check IP in Blacklist?
        Redis-->>Interceptor: [Yes -> 403 Forbidden]
        
        Interceptor->>Interceptor: 2. Check Honey Pot route?
        opt Is Honey Pot
            Interceptor->>Redis: Add IP to Blacklist
            Interceptor-->>Client: 403 Forbidden
        end
        
        Interceptor->>Interceptor: 3. Integrity Headers (Referer, UA)
        
        Interceptor->>Redis: 4. Rate Limiting (Increment counter)
        Redis-->>Interceptor: [> Threshold -> 429 Too Many Requests]
    end
    
    Interceptor->>Redirector: Request is Clean
    
    rect rgb(230, 240, 255)
        Note over Redirector: Secure Redirect Service (HMAC)
        Redirector->>Redirector: 5. Verify HMAC Signature & Expiration
        Redirector-->>Client: 6. Response (HTTP 302 / JS Cloaking)
    end
```

---

## 1. Secure Redirect Service (Chống Hijacking & Cào Data)

### 1.1. Triển khai Signed URLs (HMAC)
- [x] **Trạng thái:** Lên kế hoạch / Đang triển khai.
- **Logic kỹ thuật:** Link affiliate không còn tĩnh (Static) mà là động (Dynamic). Frontend gọi API để lấy "Signed URL" (có chữ ký `sig` và hạn sử dụng `exp`) trước khi render hoặc khi user chuẩn bị click. Backend sử dụng thuật toán HMAC-SHA256 băm `(productId + expirationTime + secretKey)` để tạo chữ ký.
- **Tác dụng:**
  - Link chỉ sống trong thời gian ngắn (vd: 5 phút). Quá hạn sẽ bị từ chối `HTTP 410 Gone`.
  - Chống Replay Attacks: Dù đối thủ có lấy được link, họ cũng không thể tái sử dụng lâu dài trên web của họ.
  - Chống giả mạo tham số (Tampering).

### 1.2. Cloaking (Che giấu URL đích với Bot)
- [x] **Trạng thái:** Lên kế hoạch.
- **Logic kỹ thuật:** Thay vì trả về `HTTP 302 Found` với header `Location` (rất dễ bị thư viện HTTP cơ bản đọc được), server trả về `HTTP 200 OK` kèm theo một trang HTML chứa JavaScript tự động chuyển hướng (`window.location.replace`).
- **Tác dụng:** Các Crawler viết bằng Python (Requests) hoặc cURL không thực thi JavaScript sẽ không thể lấy được URL Shopee cuối cùng. Chỉ trình duyệt thật của người dùng mới chạy JS và bị chuyển hướng.

---

## 2. Behavior-based Bot Detection (Phát Hiện Bot Theo Hành Vi)

Thay vì đặt logic cồng kềnh trong Controller, chúng ta chuyển toàn bộ lớp giáp sang `HandlerInterceptor` hoặc `Gateway Filter`.

### 2.1. Rate Limiting & Blacklisting (Redis)
- [x] **Trạng thái:** Đã hoàn thành mô hình cơ bản.
- **Logic kỹ thuật:** 
  - Sử dụng Redis `StringRedisTemplate` để thiết lập Sliding Window hoặc Fixed Window Rate Limiting.
  - Tự động cấm (Blacklist) IP nếu vi phạm Rate Limit quá nhiều lần liên tiếp (`opsForValue().set("blacklist:" + ip, true, 24, TimeUnit.HOURS)`).

### 2.2. Integrity Headers Checking
- [x] **Trạng thái:** Lên kế hoạch / Đang triển khai.
- **Logic kỹ thuật:** Trình duyệt thật luôn gửi Header theo một thứ tự và định dạng chuẩn. Bot thường lười mô phỏng điều này.
  - Kiểm tra `Referer` (Phải bắt nguồn từ domain hệ thống).
  - Kiểm tra `Sec-Fetch-Site` (Bắt buộc là `same-origin`).

### 2.3. Cơ chế Honey Pot
- [x] **Trạng thái:** Lên kế hoạch.
- **Logic kỹ thuật:** Tạo một endpoint giả `/api/v1/affiliates/products/go/honeypot-trap`. Trên Frontend, tạo một thẻ `<a>` chứa link này nhưng ẩn đi bằng CSS (`display: none` hoặc `opacity: 0`).
- **Tác dụng:** Người thật không bao giờ click vào link ẩn. Nếu có request gọi vào endpoint này, 100% đó là Bot đang cào toàn bộ thẻ `<a>` trên trang. Interceptor sẽ bắt sự kiện này và tống IP đó vào Blacklist của Redis vĩnh viễn.

---

## 3. Hướng Dẫn Triển Khai Code Mẫu (Best Practices)

Dưới đây là thiết kế `HandlerInterceptor` gọn gàng cho Spring Boot thực hiện các cơ chế Bot Detection:

```java
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;
import java.util.concurrent.TimeUnit;

@Slf4j
@Component
@RequiredArgsConstructor
public class BotDetectionInterceptor implements HandlerInterceptor {

    private final StringRedisTemplate redisTemplate;
    private static final String HONEYPOT_PATH = "/go/9999999"; // ID giả định

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        String clientIp = request.getRemoteAddr();
        String path = request.getRequestURI();

        // 1. Kiểm tra Blacklist
        if (Boolean.TRUE.equals(redisTemplate.hasKey("blacklist:" + clientIp))) {
            response.sendError(HttpStatus.FORBIDDEN.value(), "IP Banned");
            return false;
        }

        // 2. Kiểm tra Honey Pot
        if (path.contains(HONEYPOT_PATH)) {
            log.warn("[HONEYPOT] Cought bot at IP: {}", clientIp);
            redisTemplate.opsForValue().set("blacklist:" + clientIp, "banned", 24, TimeUnit.HOURS);
            response.sendError(HttpStatus.FORBIDDEN.value(), "Trap Triggered");
            return false;
        }

        // 3. Integrity Headers Check
        String referer = request.getHeader("Referer");
        if (referer == null || !referer.contains("dealwear")) { // Cần cấu hình linh hoạt cho Môi trường Dev
            response.sendError(HttpStatus.FORBIDDEN.value(), "Invalid Origin");
            return false;
        }

        // 4. Rate Limiting
        String rateKey = "rate_limit:" + clientIp;
        Long clicks = redisTemplate.opsForValue().increment(rateKey);
        if (clicks != null && clicks == 1) {
            redisTemplate.expire(rateKey, 1, TimeUnit.MINUTES);
        }
        if (clicks != null && clicks > 20) {
            response.sendError(HttpStatus.TOO_MANY_REQUESTS.value(), "Too Many Requests");
            return false;
        }

        return true; // Request hợp lệ
    }
}
```

*Lưu ý: Interceptor này cần được đăng ký trong `WebMvcConfigurer` bằng cách `registry.addInterceptor(...)` và chỉ map với đường dẫn `/affiliates/products/go/**`.*
