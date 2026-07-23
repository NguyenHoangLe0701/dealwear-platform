package com.dealwear.affiliate_service.config;

import jakarta.servlet.*;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.concurrent.TimeUnit;

/**
 * Rate Limiting Filter — Bảo vệ API Public khỏi Bot Data Scraping.
 *
 * Cơ chế hoạt động:
 * - Mỗi IP client được cấp tối đa 30 requests / phút cho các API public.
 * - Redis lưu bộ đếm theo key "rate_limit:public:{ip}" với TTL = 60 giây.
 * - Nếu vượt ngưỡng → Trả HTTP 429 Too Many Requests kèm header Retry-After.
 * - Chỉ áp dụng cho path "/affiliates/products" (GET public).
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class RateLimitFilter implements Filter {

    private final StringRedisTemplate redisTemplate;
    private static final int MAX_REQUESTS_PER_MINUTE = 300;
    private static final String RATE_LIMIT_PREFIX = "rate_limit:public:";

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {

        HttpServletRequest httpRequest = (HttpServletRequest) request;
        HttpServletResponse httpResponse = (HttpServletResponse) response;

        String path = httpRequest.getRequestURI();

        // Chỉ áp dụng Rate Limit cho API lấy danh sách sản phẩm (public endpoint)
        if ("GET".equalsIgnoreCase(httpRequest.getMethod())
                && path.contains("/affiliates/products")
                && !path.contains("/analytics")
                && !path.contains("/secure-go")
                && !path.contains("/generate-secure-link")) {

            String clientIp = getClientIp(httpRequest);
            String redisKey = RATE_LIMIT_PREFIX + clientIp;

            try {
                Long currentCount = redisTemplate.opsForValue().increment(redisKey);
                if (currentCount != null) {
                    if (currentCount == 1) {
                        // Lần đầu tiên gọi trong window → Đặt TTL = 60 giây
                        redisTemplate.expire(redisKey, 60, TimeUnit.SECONDS);
                    } else {
                        // Fallback an toàn: Nếu key bị kẹt không có TTL (trả về -1), hãy set TTL cho nó
                        Long ttl = redisTemplate.getExpire(redisKey);
                        if (ttl != null && ttl == -1) {
                            redisTemplate.expire(redisKey, 60, TimeUnit.SECONDS);
                        }
                    }
                }

                if (currentCount != null && currentCount > MAX_REQUESTS_PER_MINUTE) {
                    log.warn(">>> [RATE LIMIT] IP {} exceeded {} req/min on path {}",
                            clientIp, MAX_REQUESTS_PER_MINUTE, path);

                    httpResponse.setStatus(HttpServletResponse.SC_SERVICE_UNAVAILABLE + 20); // 429
                    httpResponse.setStatus(429);
                    httpResponse.setHeader("Retry-After", "60");
                    httpResponse.setContentType("application/json");
                    httpResponse.getWriter().write(
                        "{\"code\":429,\"message\":\"Too Many Requests. Vui lòng thử lại sau 60 giây.\"}"
                    );
                    return; // Chặn request, không cho đi tiếp
                }

                // Gắn header cho client biết còn bao nhiêu request được phép
                httpResponse.setHeader("X-RateLimit-Limit", String.valueOf(MAX_REQUESTS_PER_MINUTE));
                httpResponse.setHeader("X-RateLimit-Remaining",
                        String.valueOf(Math.max(0, MAX_REQUESTS_PER_MINUTE - currentCount)));

            } catch (Exception e) {
                // Nếu Redis die → cho request đi qua (fail-open) để không sập cả hệ thống
                log.error("[RATE LIMIT] Redis error, allowing request: {}", e.getMessage());
            }
        }

        chain.doFilter(request, response);
    }

    private String getClientIp(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            return xForwardedFor.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
