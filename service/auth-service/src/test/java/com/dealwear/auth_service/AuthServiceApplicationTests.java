package com.dealwear.auth_service;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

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
        // Nếu test này PASS → toàn bộ Bean, Config, Security đã wire đúng
    }
}
