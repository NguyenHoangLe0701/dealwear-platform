package com.dealwear.gateway;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.core.ReactiveRedisTemplate;
import org.springframework.data.redis.core.ReactiveStringRedisTemplate;
import org.springframework.data.redis.core.RedisTemplate;
import org.redisson.api.RedissonClient;

@SpringBootTest(properties = {
    "jwt.secret=test-secret-key-for-test-only-min-32-bytes-long-test-key-test-key",
    "spring.autoconfigure.exclude=" + 
        "org.redisson.spring.starter.RedissonAutoConfiguration," + 
        "org.springframework.boot.autoconfigure.data.redis.RedisAutoConfiguration," + 
        "org.springframework.boot.autoconfigure.data.redis.RedisReactiveAutoConfiguration"
})
class GatewayApplicationTests {

    @MockBean
    private RedisConnectionFactory redisConnectionFactory;

    @MockBean
    private RedissonClient redissonClient;

    @MockBean
    private RedisTemplate<String, Object> redisTemplate;

    @MockBean
    private ReactiveRedisTemplate<String, String> reactiveRedisTemplate;

    @MockBean
    private ReactiveStringRedisTemplate reactiveStringRedisTemplate;

	@Test
	void contextLoads() {
        // Kiểm tra xem Spring Context có khởi chạy thành công hay không.
        org.junit.jupiter.api.Assertions.assertTrue(true, "Context should load successfully");
	}
}
