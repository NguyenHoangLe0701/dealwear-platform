package com.dealwear.affiliate_service;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication
@EnableDiscoveryClient
public class AffiliateServiceApplication {

	public static void main(String[] args) {
		SpringApplication.run(AffiliateServiceApplication.class, args);
	}
	/* HH */
}
