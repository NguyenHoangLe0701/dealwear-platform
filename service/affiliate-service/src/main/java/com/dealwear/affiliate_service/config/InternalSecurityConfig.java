package com.dealwear.affiliate_service.config;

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
 * Service này tin tưởng Gateway đã xác thực JWT và chỉ kiểm tra Role từ Header.
 */
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class InternalSecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.disable())
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // Các endpoint public nội bộ
                .requestMatchers("/actuator/**", "/health", "/api-docs/**", "/swagger-ui/**").permitAll()
                // Webhook Shopee: Cần được permit vì đã có logic xác thực Signature riêng trong Controller
                .requestMatchers("/webhook-logs/shopee-receive").permitAll()
                // Tất cả các request khác yêu cầu phải được định danh (authenticated)
                .anyRequest().authenticated()
            )
            // Thêm filter để đọc Role từ Gateway gửi xuống
            .addFilterBefore(new RoleHeaderAuthenticationFilter(), UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
