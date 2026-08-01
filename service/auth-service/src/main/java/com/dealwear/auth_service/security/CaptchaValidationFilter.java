package com.dealwear.auth_service.security;

import jakarta.servlet.Filter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletRequest;
import jakarta.servlet.ServletResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.concurrent.TimeUnit;

/**
 * Pre-CAPTCHA rate limiting for login/register endpoints.
 * Blocks excessive attempts before CAPTCHA verification runs.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class CaptchaValidationFilter implements Filter {

    private final StringRedisTemplate redisTemplate;

    private static final String CAPTCHA_ATTEMPT_PREFIX = "captcha:attempt:";
    private static final int MAX_ATTEMPTS_PER_MINUTE = 5;

    @Override
    public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain)
            throws IOException, ServletException {

        HttpServletRequest httpRequest = (HttpServletRequest) request;
        HttpServletResponse httpResponse = (HttpServletResponse) response;

        String path = httpRequest.getRequestURI();

        if (isCaptchaProtectedPath(path) && "POST".equalsIgnoreCase(httpRequest.getMethod())) {
            String clientIp = getClientIp(httpRequest);
            String attemptKey = CAPTCHA_ATTEMPT_PREFIX + clientIp;

            try {
                Long attempts = redisTemplate.opsForValue().increment(attemptKey);
                if (attempts != null && attempts == 1) {
                    redisTemplate.expire(attemptKey, 60, TimeUnit.SECONDS);
                }

                if (attempts != null && attempts > MAX_ATTEMPTS_PER_MINUTE) {
                    log.warn(">>> [CAPTCHA] Rate limit exceeded for IP: {}", clientIp);
                    sendRateLimitError(httpResponse);
                    return;
                }
            } catch (Exception e) {
                log.error(">>> [CAPTCHA] Redis error in rate limiting", e);
            }
        }

        chain.doFilter(request, response);
    }

    private boolean isCaptchaProtectedPath(String path) {
        return path.contains("/auth/login") || path.contains("/auth/register");
    }

    private void sendRateLimitError(HttpServletResponse response) throws IOException {
        response.setStatus(429);
        response.setHeader("Retry-After", "60");
        response.setContentType("application/json;charset=UTF-8");
        response.setCharacterEncoding("UTF-8");
        response.getWriter().write(
                "{\"success\":false,\"code\":429,\"message\":\"Quá nhiều lần thử. Vui lòng thử lại sau 1 phút.\"}"
        );
    }

    private String getClientIp(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            return xForwardedFor.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
