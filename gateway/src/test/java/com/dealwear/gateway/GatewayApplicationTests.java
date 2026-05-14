package com.dealwear.gateway;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.core.ReactiveRedisTemplate;
import org.springframework.data.redis.core.ReactiveStringRedisTemplate;
import org.springframework.data.redis.core.RedisTemplate;
import org.redisson.api.RedissonClient;
import static org.mockito.Mockito.mock;

@SpringBootTest(properties = {
    "jwt.secret=test-secret-key-for-test-only-min-32-bytes-long-test-key-test-key"
})
class GatewayApplicationTests {

	@Test
	void contextLoads() {
        // Kiểm tra xem Spring Context có khởi chạy thành công hay không.
        org.junit.jupiter.api.Assertions.assertTrue(true, "Context should load successfully");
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

        @Bean
        @Primary
        @SuppressWarnings("unchecked")
        ReactiveRedisTemplate<String, String> reactiveRedisTemplate() {
            return (ReactiveRedisTemplate<String, String>) mock(ReactiveRedisTemplate.class);
        }

        @Bean
        @Primary
        ReactiveStringRedisTemplate reactiveStringRedisTemplate() {
            // Mock chính xác lớp ReactiveStringRedisTemplate mà GatewayRateLimiter yêu cầu
            return mock(ReactiveStringRedisTemplate.class);
        }
    }
}
