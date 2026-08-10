package com.dealwear.affiliate_service.config;

import com.dealwear.common_lib.security.InternalTokenValidationFilter;
import com.dealwear.common_lib.security.RoleHeaderAuthenticationFilter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

/**
 * Cấu hình bảo mật nội bộ cho Microservice.
 */
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class InternalSecurityConfig {

    private static final String CAMPAIGNS_ALL = "/v1/campaigns/**";
    private static final String ROLE_ADMIN = "ADMIN";

    @Value("${internal.token}")
    private String internalToken;

    private final RateLimitFilter rateLimitFilter;

    public InternalSecurityConfig(RateLimitFilter rateLimitFilter) {
        this.rateLimitFilter = rateLimitFilter;
    }

    @Bean
    @SuppressWarnings("java:S4502") // CSRF is disabled because this is a stateless REST API using JWT
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.disable())
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/actuator/**", "/health", "/api-docs/**", "/swagger-ui/**").permitAll()
                .requestMatchers("/v1/webhook-logs/shopee-receive").permitAll()
                .requestMatchers(org.springframework.http.HttpMethod.GET, "/v1/affiliates/products/**", "/v1/affiliates/products", "/v1/campaigns", CAMPAIGNS_ALL).permitAll()
                .requestMatchers(org.springframework.http.HttpMethod.POST, "/v1/campaigns", CAMPAIGNS_ALL).hasRole(ROLE_ADMIN)
                .requestMatchers(org.springframework.http.HttpMethod.PUT, CAMPAIGNS_ALL).hasRole(ROLE_ADMIN)
                .requestMatchers(org.springframework.http.HttpMethod.PATCH, CAMPAIGNS_ALL).hasRole(ROLE_ADMIN)
                .requestMatchers(org.springframework.http.HttpMethod.DELETE, CAMPAIGNS_ALL).hasRole(ROLE_ADMIN)
                .anyRequest().authenticated()
            )
            // Rate Limit Filter chạy trước → chặn bot trước khi vào logic xác thực
            .addFilterBefore(rateLimitFilter, UsernamePasswordAuthenticationFilter.class)
            .addFilterBefore(new InternalTokenValidationFilter(internalToken), UsernamePasswordAuthenticationFilter.class)
            .addFilterBefore(new RoleHeaderAuthenticationFilter(), UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
