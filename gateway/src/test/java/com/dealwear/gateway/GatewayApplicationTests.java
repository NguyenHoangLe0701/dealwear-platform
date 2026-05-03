package com.dealwear.gateway;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = {
    "jwt.secret=test-secret-key-for-test-only-min-32-bytes-long-test-key-test-key"
})
class GatewayApplicationTests {

	@Test
	void contextLoads() {
	}

}
