package com.dealwear.gateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication(scanBasePackages = "com.dealwear")
public class GatewayApplication {

	public static void main(String[] args) {
		io.github.cdimascio.dotenv.Dotenv dotenv = io.github.cdimascio.dotenv.Dotenv.configure()
				.directory("../") // Thử tìm ở thư mục root project trước
				.ignoreIfMissing()
				.load();
		
		if (dotenv.get("JWT_SECRET") == null) {
			dotenv = io.github.cdimascio.dotenv.Dotenv.configure()
					.directory("./") // Fallback tìm ở thư mục hiện tại
					.ignoreIfMissing()
					.load();
		}
		
		dotenv.entries().forEach(entry -> {
			if (System.getProperty(entry.getKey()) == null) {
				System.setProperty(entry.getKey(), entry.getValue());
			}
		});
		
		reactor.core.publisher.Hooks.onOperatorDebug();
		SpringApplication.run(GatewayApplication.class, args);
	}

}
