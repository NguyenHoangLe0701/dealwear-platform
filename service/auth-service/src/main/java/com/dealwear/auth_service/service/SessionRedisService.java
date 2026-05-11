package com.dealwear.auth_service.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBean;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;

/**
 * SessionRedisService — Quản lý Session và Refresh Token trong Redis.
 *
 * <p>Service này chỉ được khởi tạo khi {@link RedisTemplate} tồn tại.
 * Khi Redis không khả dụng (Test), hệ thống hoạt động bình thường
 * nhờ cơ chế {@code Optional} injection.</p>
 */
@Service
@RequiredArgsConstructor
@Slf4j
@ConditionalOnBean(RedisTemplate.class)
public class SessionRedisService {

    private final RedisTemplate<String, Object> redisTemplate;
    
    private static final String SESSION_PREFIX = "dealwear:auth:session:";
    private static final String REFRESH_TOKEN_PREFIX = "dealwear:auth:refresh:";

    /**
     * Mark a session as active in Redis with a TTL matching JWT expiration.
     */
    public void activateSession(String sessionId, long expirationTimeInMillis) {
        redisTemplate.opsForValue().set(
                SESSION_PREFIX + sessionId, 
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
