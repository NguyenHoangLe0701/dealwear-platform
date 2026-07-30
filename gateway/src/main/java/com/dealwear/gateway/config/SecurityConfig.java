package com.dealwear.gateway.config;

import java.util.Base64;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.reactive.EnableWebFluxSecurity;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.web.server.SecurityWebFilterChain;
import org.springframework.security.web.server.csrf.CookieServerCsrfTokenRepository;
import org.springframework.security.web.server.csrf.ServerCsrfTokenRequestAttributeHandler;
import org.springframework.security.web.server.util.matcher.ServerWebExchangeMatchers;
import org.springframework.web.server.WebFilter;

import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;

/**
 * Cấu hình Spring Security cho Gateway (WebFlux).
 * Vô hiệu hóa CSRF & Basic Auth để tránh từ chối request API từ Frontend.
 */
@Configuration
@EnableWebFluxSecurity
@Slf4j
public class SecurityConfig {

    @Value("${jwt.secret:}")
    private String jwtSecret;

    @Bean
    @SuppressWarnings("java:S6418") // Fallback key for local development
    public SecretKey jwtSecretKey() {
        String secret = jwtSecret == null ? "" : jwtSecret.trim();
        if (secret.isEmpty()) {
            secret = Base64.getEncoder().encodeToString("dealwear-local-dev-jwt-secret-key-123456".getBytes());
            log.warn("JWT secret not configured in gateway, using fallback development key");
        }

        byte[] decodedKey = Base64.getDecoder().decode(secret);
        return Keys.hmacShaKeyFor(decodedKey);
    }

    @Bean
    public SecurityWebFilterChain springSecurityFilterChain(ServerHttpSecurity http) {
        // Cấu hình RequestAttributeHandler để bắt buộc sinh token trên tất cả request
        ServerCsrfTokenRequestAttributeHandler requestHandler = new ServerCsrfTokenRequestAttributeHandler();
        
        http
            .csrf(csrf -> csrf
                .csrfTokenRepository(CookieServerCsrfTokenRepository.withHttpOnlyFalse())
                .csrfTokenRequestHandler(requestHandler)
                .requireCsrfProtectionMatcher(ServerWebExchangeMatchers.pathMatchers(
                        // Vô hiệu hóa CSRF cho các API POST/PUT/DELETE đặc biệt cần thiết (Webhook, Auth)
                        "/api/v1/webhook/**",
                        "/api/v1/auth/login",
                        "/api/v1/auth/register",
                        "/api/v1/auth/refresh"
                ).negate())
            )
            .cors(ServerHttpSecurity.CorsSpec::disable)
            .httpBasic(ServerHttpSecurity.HttpBasicSpec::disable)
            .formLogin(ServerHttpSecurity.FormLoginSpec::disable)
            .authorizeExchange(exchanges -> exchanges.anyExchange().permitAll());
            
        return http.build();
    }
    
    // Đảm bảo Cookie CSRF được đẩy về ngay lập tức (dùng cho React Single Page App)
    @Bean
    WebFilter csrfCookieWebFilter() {
        return (exchange, chain) -> {
            org.springframework.security.web.server.csrf.CsrfToken csrfToken = 
                exchange.getAttribute(org.springframework.security.web.server.csrf.CsrfToken.class.getName());
            if (csrfToken != null) {
                // Subscription trigger token generation
                return csrfToken.doOnSuccess(token -> {}).then(chain.filter(exchange));
            }
            return chain.filter(exchange);
        };
    }
}
