package com.dealwear.auth_service.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;

@Service
@RequiredArgsConstructor
public class SessionRedisService {

    private final RedisTemplate<String, Object> redisTemplate;
    
    private static final String SESSION_PREFIX = "dealwear:auth-service:session:";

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
}
