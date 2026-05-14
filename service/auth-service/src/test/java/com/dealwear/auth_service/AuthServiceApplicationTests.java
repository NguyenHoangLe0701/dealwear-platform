package com.dealwear.auth_service;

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

/**
 * Integration Test — Kiểm tra toàn bộ Spring Context khởi động thành công.
 *
 * <p>Sử dụng profile "test" để tải cấu hình từ
 * {@code src/test/resources/application-test.properties}.</p>
 *
 * <p>Test này đảm bảo:</p>
 * <ul>
 *   <li>Tất cả Bean được inject đúng</li>
 *   <li>Không có circular dependency</li>
 *   <li>Cấu hình không bị thiếu property bắt buộc</li>
 * </ul>
 */
@SpringBootTest
@ActiveProfiles("test")
@DisplayName("Auth Service — Context Integration Test")
class AuthServiceApplicationTests {

    @Test
    @DisplayName("Spring Context khởi động thành công")
    void contextLoads() {
        // Nếu test này PASS → toàn bộ Bean, Config, Security đã wire đúng.
        // Phương thức trống có chủ đích để kiểm tra khả năng load context.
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
    }
}
