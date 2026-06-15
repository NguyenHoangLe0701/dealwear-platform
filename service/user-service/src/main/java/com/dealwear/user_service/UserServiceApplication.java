package com.dealwear.user_service;

import io.github.cdimascio.dotenv.Dotenv;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;
import org.springframework.cache.annotation.EnableCaching;

import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication(scanBasePackages = "com.dealwear")
@EnableDiscoveryClient
@EnableCaching
@EnableScheduling
public class UserServiceApplication {

	public static void main(String[] args) {
		// Load .env from workspace root or current directory
		Dotenv dotenv = Dotenv.configure()
				.directory("../../") // If running from service/user-service
				.ignoreIfMissing()
				.load();
		
		// If not found, try current directory (if running from root)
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

		SpringApplication.run(UserServiceApplication.class, args);
	}

}

