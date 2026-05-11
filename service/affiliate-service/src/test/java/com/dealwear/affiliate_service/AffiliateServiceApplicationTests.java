package com.dealwear.affiliate_service;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
@DisplayName("Affiliate Service — Context Integration Test")
class AffiliateServiceApplicationTests {

    @Test
    @DisplayName("Spring Context khởi động thành công")
    void contextLoads() {
    }
}
