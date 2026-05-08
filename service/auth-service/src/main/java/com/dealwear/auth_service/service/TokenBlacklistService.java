package com.dealwear.auth_service.service;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;

@Service
@RequiredArgsConstructor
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
    }

    public boolean isBlacklisted(String token) {
        return Boolean.TRUE.equals(redisTemplate.hasKey(BLACKLIST_PREFIX + token));
    }
}
