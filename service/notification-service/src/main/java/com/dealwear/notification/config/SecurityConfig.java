package com.dealwear.notification.config;

import com.dealwear.common_lib.security.InternalTokenValidationFilter;
import com.dealwear.common_lib.security.RoleHeaderAuthenticationFilter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

/**
 * SecurityConfig — Cấu hình bảo mật cho Notification Service.
 * Cho phép các request đã đi qua Gateway (có Internal Token).
 */
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    @Value("${internal.token}")
    private String internalToken;

    @Value("${jwt.secret:}")
    private String jwtSecret;

    @Bean
    public javax.crypto.SecretKey jwtSecretKey() {
        if (jwtSecret == null || jwtSecret.trim().isEmpty()) {
            throw new IllegalStateException("JWT_SECRET environment variable is not set");
        }
        byte[] decodedKey = java.util.Base64.getDecoder().decode(jwtSecret);
        return io.jsonwebtoken.security.Keys.hmacShaKeyFor(decodedKey);
    }

    @Bean
    @SuppressWarnings("java:S4502") // CSRF is intentionally disabled for this stateless API
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            // Disable CSRF as this is a stateless REST API behind a Gateway
            // Authentication is token-based, not session-cookie based.
            .csrf(AbstractHttpConfigurer::disable)
            .authorizeHttpRequests(auth -> auth
                .anyRequest().permitAll()
            )
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            .addFilterBefore(new InternalTokenValidationFilter(internalToken), UsernamePasswordAuthenticationFilter.class)
            .addFilterBefore(new RoleHeaderAuthenticationFilter(), UsernamePasswordAuthenticationFilter.class);
        
        return http.build();
    }
}
