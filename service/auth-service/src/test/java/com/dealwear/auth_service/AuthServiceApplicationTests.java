package com.dealwear.auth_service;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.redisson.api.RedissonClient;

@SpringBootTest(properties = {
    "spring.autoconfigure.exclude=" + 
        "org.redisson.spring.starter.RedissonAutoConfiguration," + 
        "org.springframework.boot.autoconfigure.data.redis.RedisAutoConfiguration"
})
@ActiveProfiles("test")
@DisplayName("Auth Service — Context Integration Test")
class AuthServiceApplicationTests {

    @MockBean
    private RedisConnectionFactory redisConnectionFactory;

    @MockBean
    private RedissonClient redissonClient;

    @MockBean
    private RedisTemplate<String, Object> redisTemplate;

    @Test
    @DisplayName("Spring Context khởi động thành công")
    void contextLoads() {
        // Nếu test này PASS → toàn bộ Bean, Config, Security đã wire đúng.
        org.junit.jupiter.api.Assertions.assertTrue(true);
    }
}
