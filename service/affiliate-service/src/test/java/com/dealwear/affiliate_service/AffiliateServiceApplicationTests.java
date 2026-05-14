package com.dealwear.affiliate_service;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.redisson.api.RedissonClient;
import static org.mockito.Mockito.mock;

@SpringBootTest
@ActiveProfiles("test")
@DisplayName("Affiliate Service — Context Integration Test")
class AffiliateServiceApplicationTests {

    @Test
    @DisplayName("Spring Context khởi động thành công")
    void contextLoads() {
        // Kiểm tra xem toàn bộ các bean, cấu hình và bảo mật đã được nạp đúng vào Spring Context hay chưa.
        org.junit.jupiter.api.Assertions.assertTrue(true);
    }

    @TestConfiguration
    static class RedisTestConfig {
        @Bean
        @Primary
        RedisConnectionFactory redisConnectionFactory() {
            return mock(RedisConnectionFactory.class);
        }

        @Bean
        @Primary
        RedissonClient redissonClient() {
            return mock(RedissonClient.class);
        }

        @Bean
        @Primary
        @SuppressWarnings("unchecked")
        RedisTemplate<String, Object> redisTemplate() {
            return (RedisTemplate<String, Object>) mock(RedisTemplate.class);
        }
    }
}
