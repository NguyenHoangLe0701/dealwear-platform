package com.dealwear.affiliate_service;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication(scanBasePackages = "com.dealwear")
@EnableDiscoveryClient
public class AffiliateServiceApplication {

	public static void main(String[] args) {
		// Load .env from workspace root or current directory
		io.github.cdimascio.dotenv.Dotenv dotenv = io.github.cdimascio.dotenv.Dotenv.configure()
				.directory("../../") // If running from service/affiliate-service
				.ignoreIfMissing()
				.load();
		
		// If not found, try current directory (if running from root)
		if (dotenv.get("DB_URL") == null) {
			dotenv = io.github.cdimascio.dotenv.Dotenv.configure()
				.directory("./")
				.ignoreIfMissing()
				.load();
		}

		dotenv.entries().forEach(entry -> {
			if (System.getProperty(entry.getKey()) == null) {
				System.setProperty(entry.getKey(), entry.getValue());
			}
		});

		SpringApplication.run(AffiliateServiceApplication.class, args);
	}
	/* HH */
}
