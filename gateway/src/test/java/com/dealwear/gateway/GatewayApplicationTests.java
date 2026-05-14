package com.dealwear.gateway;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.core.ReactiveRedisTemplate;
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
        // Nếu context lỗi, bài test này sẽ fail trước khi thực thi thân hàm.
	}

    @TestConfiguration
    static class RedisTestConfig {
        @Bean
        @Primary
        public RedisConnectionFactory redisConnectionFactory() {
            return mock(RedisConnectionFactory.class);
        }

        @Bean
        @Primary
        public RedissonClient redissonClient() {
            return mock(RedissonClient.class);
        }

        @Bean
        @Primary
        public RedisTemplate<String, Object> redisTemplate() {
            return mock(RedisTemplate.class);
        }

        @Bean
        @Primary
        public ReactiveRedisTemplate<String, String> reactiveRedisTemplate() {
            return mock(ReactiveRedisTemplate.class);
        }
    }
}
