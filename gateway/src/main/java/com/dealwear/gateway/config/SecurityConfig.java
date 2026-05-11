package com.dealwear.gateway.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.reactive.EnableWebFluxSecurity;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.web.server.SecurityWebFilterChain;

/**
 * Cấu hình Spring Security cho Gateway (WebFlux).
 * Vô hiệu hóa Basic Auth mặc định để tránh hiển thị popup đăng nhập của trình duyệt.
 * Việc phân quyền và xác thực được xử lý qua JwtRoleForwardingFilter và RbacFilter.
 */
@Configuration
@EnableWebFluxSecurity
public class SecurityConfig {

    @Bean
    public SecurityWebFilterChain springSecurityFilterChain(ServerHttpSecurity http) {
        http
            // Tắt CSRF vì hệ thống dùng JWT
            .csrf(ServerHttpSecurity.CsrfSpec::disable)
            // Tắt CORS của Spring Security để nhường quyền xử lý cho Spring Cloud Gateway (trong application.properties)
            .cors(ServerHttpSecurity.CorsSpec::disable)
            // Tắt Basic Auth (popup đăng nhập mặc định của trình duyệt mà bạn đang gặp phải)
            .httpBasic(ServerHttpSecurity.HttpBasicSpec::disable)
            // Tắt form login mặc định
            .formLogin(ServerHttpSecurity.FormLoginSpec::disable)
            // Cho phép tất cả các request đi qua Security mặc định. 
            // Các filter tùy chỉnh của Gateway sẽ tự động kiểm tra token JWT sau.
            .authorizeExchange(exchanges -> exchanges.anyExchange().permitAll());
            
        return http.build();
    }
}
