package com.dealwear.auth_service.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;

/**
 * SessionRedisService — Quản lý Session và Refresh Token trong Redis.
 *
 * <p>Service này chỉ được khởi tạo khi {@link StringRedisTemplate} tồn tại.
 * Sử dụng StringRedisTemplate để đảm bảo key/value được lưu dạng plain UTF-8 String,
 * tương thích với ReactiveRedisTemplate&lt;String, String&gt; của Gateway.</p>
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class SessionRedisService {

    private final StringRedisTemplate redisTemplate;

    private static final String SESSION_PREFIX = "dealwear:auth:session:";
    private static final String REFRESH_TOKEN_PREFIX = "dealwear:auth:refresh:";

    @jakarta.annotation.PostConstruct
    public void init() {
        log.info("🚀 [SessionRedisService] Initialized with prefix: {}", SESSION_PREFIX);
    }

    /**
     * Mark a session as active in Redis with a TTL matching JWT expiration.
     */
    public void activateSession(String sessionId, long expirationTimeInMillis) {
        String key = SESSION_PREFIX + sessionId;
        log.info("💾 [SessionRedisService] Activating session in Redis: {}", key);
        redisTemplate.opsForValue().set(
                key,
                "active",
                Duration.ofMillis(expirationTimeInMillis)
        );
    }

    /**
     * Remove session from Redis (Instant Revocation).
     */
    public void deactivateSession(String sessionId) {
        redisTemplate.delete(SESSION_PREFIX + sessionId);
    }

    /**
     * Check if session is active in Redis.
     */
    public boolean isSessionActive(String sessionId) {
        return Boolean.TRUE.equals(redisTemplate.hasKey(SESSION_PREFIX + sessionId));
    }

    /**
     * Store Refresh Token in Redis with TTL.
     */
    public void saveRefreshToken(String token, long expirationMillis) {
        redisTemplate.opsForValue().set(
                REFRESH_TOKEN_PREFIX + token,
                "valid",
                Duration.ofMillis(expirationMillis)
        );
    }

    /**
     * Revoke Refresh Token from Redis.
     */
    public void revokeRefreshToken(String token) {
        redisTemplate.delete(REFRESH_TOKEN_PREFIX + token);
    }

    /**
     * Check if Refresh Token is valid in Redis.
     */
    public boolean isRefreshTokenValid(String token) {
        return Boolean.TRUE.equals(redisTemplate.hasKey(REFRESH_TOKEN_PREFIX + token));
    }
}
