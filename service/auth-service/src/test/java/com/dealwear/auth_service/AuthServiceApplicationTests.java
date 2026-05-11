package com.dealwear.auth_service;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = {
    "spring.datasource.url=jdbc:h2:mem:testdb;DB_CLOSE_DELAY=-1;MODE=PostgreSQL",
    "spring.datasource.username=sa",
    "spring.datasource.password=sa",
    "spring.datasource.driver-class-name=org.h2.Driver",
    "jwt.secret=test-secret-key-for-test-only-min-32-bytes-long-test-key-test-key",
    "spring.jpa.hibernate.ddl-auto=create-drop",
    "spring.flyway.enabled=false"
})
class AuthServiceApplicationTests {

    @Test
    void contextLoads() {
        // Spring context loads successfully
    }

}
