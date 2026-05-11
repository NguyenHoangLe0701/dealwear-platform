package com.dealwear.auth_service.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBean;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;

/**
 * TokenBlacklistService — Quản lý blacklist JWT token trong Redis.
 *
 * <p>Service này chỉ được khởi tạo khi {@link RedisTemplate} tồn tại (Redis khả dụng).
 * Nếu Redis không có (ví dụ: môi trường Test), hệ thống sẽ fallback sang
 * mode "no-op" thông qua {@code Optional} injection trong AuthService.</p>
 */
@Service
@RequiredArgsConstructor
@Slf4j
@ConditionalOnBean(RedisTemplate.class)
public class TokenBlacklistService {

    private final RedisTemplate<String, Object> redisTemplate;
    
    // Áp dụng Naming Convention như trong Kế hoạch đã lập
    private static final String BLACKLIST_PREFIX = "dealwear:auth-service:blacklist:";

    public void blacklistToken(String token, long expirationTimeInMillis) {
        // Lưu token vào Redis, tự động xóa (TTL) khi token gốc hết hạn
        redisTemplate.opsForValue().set(
                BLACKLIST_PREFIX + token, 
                "blacklisted", 
                Duration.ofMillis(expirationTimeInMillis)
        );
        log.debug("Token blacklisted, TTL={}ms", expirationTimeInMillis);
    }

    public boolean isBlacklisted(String token) {
        return Boolean.TRUE.equals(redisTemplate.hasKey(BLACKLIST_PREFIX + token));
    }
}
