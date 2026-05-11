package com.dealwear.product_service;

import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication(
		scanBasePackages = "com.dealwear",
		exclude = {
				org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration.class,
				org.springframework.boot.actuate.autoconfigure.security.servlet.ManagementWebSecurityAutoConfiguration.class
		}
)
@EnableDiscoveryClient
@org.springframework.scheduling.annotation.EnableScheduling
public class ProductServiceApplication {

	public static void main(String[] args) {
		// Load .env from workspace root
		Dotenv dotenv = Dotenv.configure()
				.directory("../../")
				.ignoreIfMissing()
				.load();

		if (dotenv.get("DB_URL") == null) {
			dotenv = Dotenv.configure()
				.directory("./")
				.ignoreIfMissing()
				.load();
		}

		dotenv.entries().forEach(entry -> {
			if (System.getProperty(entry.getKey()) == null) {
				System.setProperty(entry.getKey(), entry.getValue());
			}
		});

		SpringApplication.run(ProductServiceApplication.class, args);
	}
}
