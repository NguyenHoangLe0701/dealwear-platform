package com.dealwear.affiliate_service;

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
@DisplayName("Affiliate Service — Context Integration Test")
class AffiliateServiceApplicationTests {

    @MockBean
    private RedisConnectionFactory redisConnectionFactory;

    @MockBean
    private RedissonClient redissonClient;

    @MockBean
    private RedisTemplate<String, Object> redisTemplate;

    @Test
    @DisplayName("Spring Context khởi động thành công")
    void contextLoads() {
        // Kiểm tra xem toàn bộ các bean, cấu hình và bảo mật đã được nạp đúng vào Spring Context hay chưa.
        org.junit.jupiter.api.Assertions.assertTrue(true);
    }
}
