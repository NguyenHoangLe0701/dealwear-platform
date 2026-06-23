package com.dealwear.affiliate_service.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestTemplate;

@Configuration
public class HttpConfig {

    /**
     * RestTemplate with proper timeouts to prevent Thread Starvation
     */
    @Bean
    public RestTemplate restTemplate() {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(2000); // 2 seconds connect
        factory.setReadTimeout(5000);    // 5 seconds read
        return new RestTemplate(factory);
    }
}
