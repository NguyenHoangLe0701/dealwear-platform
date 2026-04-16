package com.dealwear.affiliate_service.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI affiliateServiceOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Affiliate Service API")
                        .description("API documentation for Affiliate Service")
                        .version("1.0.0"));
    }
}
