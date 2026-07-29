package com.dealwear.affiliate_service.service;

import com.dealwear.affiliate_service.AffiliateServiceApplication;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest(classes = AffiliateServiceApplication.class)
@ActiveProfiles("test")
class CampaignServiceTest {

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
