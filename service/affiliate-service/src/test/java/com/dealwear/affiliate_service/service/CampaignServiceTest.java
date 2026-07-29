package com.dealwear.affiliate_service.service;

import com.dealwear.affiliate_service.AffiliateServiceApplication;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import org.redisson.api.RedissonClient;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;

@SpringBootTest(classes = AffiliateServiceApplication.class)
@ActiveProfiles("test")
class CampaignServiceTest {

    @MockitoBean
    private RedissonClient redissonClient;

    @MockitoBean
    private RedisConnectionFactory redisConnectionFactory;

    @Autowired
    private CampaignService campaignService;

    @Test
    void testGetAll() {
        assertDoesNotThrow(() -> campaignService.getAllCampaigns());
    }
}
