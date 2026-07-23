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
 * - Mỗi IP client được cấp tối đa 300 requests / phút cho các API public.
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

        if (isRateLimitedEndpoint(httpRequest)) {
            boolean isBlocked = processRateLimit(httpRequest, httpResponse);
            if (isBlocked) {
                return;
            }
        }

        chain.doFilter(request, response);
    }

    private boolean isRateLimitedEndpoint(HttpServletRequest request) {
        String path = request.getRequestURI();
        return "GET".equalsIgnoreCase(request.getMethod())
                && path.contains("/affiliates/products")
                && !path.contains("/analytics")
                && !path.contains("/secure-go")
                && !path.contains("/generate-secure-link");
    }

    private boolean processRateLimit(HttpServletRequest httpRequest, HttpServletResponse httpResponse) throws IOException {
        String clientIp = getClientIp(httpRequest);
        String redisKey = RATE_LIMIT_PREFIX + clientIp;

        try {
            Long currentCount = redisTemplate.opsForValue().increment(redisKey);
            if (currentCount == null) {
                return false;
            }

            updateExpirationIfNeeded(redisKey, currentCount);

            if (currentCount > MAX_REQUESTS_PER_MINUTE) {
                log.warn(">>> [RATE LIMIT] IP {} exceeded {} req/min on path {}",
                        clientIp, MAX_REQUESTS_PER_MINUTE, httpRequest.getRequestURI());
                sendRateLimitResponse(httpResponse);
                return true;
            }

            setRateLimitHeaders(httpResponse, currentCount);
        } catch (Exception e) {
            log.error("[RATE LIMIT] Redis error, allowing request: {}", e.getMessage());
        }
        return false;
    }

    private void updateExpirationIfNeeded(String redisKey, Long currentCount) {
        if (currentCount == 1) {
            redisTemplate.expire(redisKey, 60, TimeUnit.SECONDS);
        } else {
            Long ttl = redisTemplate.getExpire(redisKey);
            if (ttl != null && ttl == -1) {
                redisTemplate.expire(redisKey, 60, TimeUnit.SECONDS);
            }
        }
    }

    private void sendRateLimitResponse(HttpServletResponse httpResponse) throws IOException {
        httpResponse.setStatus(429);
        httpResponse.setHeader("Retry-After", "60");
        httpResponse.setContentType("application/json");
        httpResponse.getWriter().write(
            "{\"code\":429,\"message\":\"Too Many Requests. Vui lòng thử lại sau 60 giây.\"}"
        );
    }

    private void setRateLimitHeaders(HttpServletResponse httpResponse, Long currentCount) {
        httpResponse.setHeader("X-RateLimit-Limit", String.valueOf(MAX_REQUESTS_PER_MINUTE));
        httpResponse.setHeader("X-RateLimit-Remaining",
                String.valueOf(Math.max(0, MAX_REQUESTS_PER_MINUTE - currentCount)));
    }

    private String getClientIp(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            return xForwardedFor.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
