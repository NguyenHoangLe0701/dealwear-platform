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
        // Kiểm tra xem toàn bộ các bean, cấu hình và bảo mật đã được nạp đúng vào Spring Context hay chưa.
        // Nếu phương thức này chạy thành công mà không ném ra exception, nghĩa là hệ thống đã sẵn sàng.
    }
}
