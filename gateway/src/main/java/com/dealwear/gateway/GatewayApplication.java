package com.dealwear.gateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import org.springframework.context.annotation.ComponentScan;
import org.springframework.context.annotation.FilterType;

@SpringBootApplication(
		exclude = {
				org.springframework.boot.autoconfigure.web.servlet.WebMvcAutoConfiguration.class
		}
)
@ComponentScan(
		basePackages = "com.dealwear",
		excludeFilters = {
				@ComponentScan.Filter(
						type = FilterType.ASSIGNABLE_TYPE,
						classes = com.dealwear.common_lib.exception.GlobalExceptionHandler.class
				)
		}
)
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
		
		// NOTE: onOperatorDebug() produces very verbose assembly traces in logs.
		// Disabled in production - re-enable temporarily for debugging only.
		SpringApplication.run(GatewayApplication.class, args);
	}

}
