package com.dealwear.affiliate_service.service;

import com.dealwear.affiliate_service.AffiliateServiceApplication;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import org.redisson.api.RedissonClient;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.data.redis.connection.RedisConnectionFactory;

@SpringBootTest(classes = AffiliateServiceApplication.class)
@ActiveProfiles("test")
class CampaignServiceTest {

    @MockBean
    private RedissonClient redissonClient;

    @MockBean
    private RedisConnectionFactory redisConnectionFactory;

    @Autowired
    private CampaignService campaignService;

    @Test
    void testGetAll() {
        try {
            System.out.println("TESTING getAllCampaigns...");
            campaignService.getAllCampaigns();
            System.out.println("SUCCESS!");
        } catch (Exception e) {
            System.out.println("EXCEPTION CAUGHT: " + e.getMessage());
            e.printStackTrace();
        }
    }
}
