package com.dealwear.gateway.config;

import java.util.Base64;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.reactive.EnableWebFluxSecurity;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.web.server.SecurityWebFilterChain;

/**
 * Cấu hình Spring Security cho Gateway (WebFlux).
 * Vô hiệu hóa CSRF & Basic Auth để tránh từ chối request API từ Frontend.
 */
@Configuration
@EnableWebFluxSecurity
@RequiredArgsConstructor
@Slf4j
public class SecurityConfig {

    private final GatewayCsrfProperties csrfProperties;

    @Value("${jwt.secret:}")
    private String jwtSecret;

    private static final String[] CSRF_EXEMPT_AUTH_POST_PATHS = {
            "/api/v1/auth/login",
            "/api/v1/auth/register",
            "/api/v1/auth/send-otp",
            "/api/v1/auth/forgot-password",
            "/api/v1/auth/reset-password",
            "/api/v1/auth/verify-reset-otp",
            "/api/v1/auth/verify-2fa",
            "/api/auth/login",
            "/api/auth/register",
            "/api/auth/send-otp",
            "/api/auth/forgot-password",
            "/api/auth/reset-password",
            "/api/auth/verify-reset-otp",
            "/api/auth/verify-2fa"
    };

    @Bean
    public SecretKey jwtSecretKey() {
        String secret = jwtSecret == null ? "" : jwtSecret.trim();
        if (secret.isEmpty()) {
            secret = "MDEyMzQ1Njc4OTAxMjM0NTY3ODkwMTIzNDU2Nzg5MDE=";
            log.warn("JWT secret not configured in gateway, using fallback development key");
        }

        byte[] decodedKey = Base64.getDecoder().decode(secret);
        return Keys.hmacShaKeyFor(decodedKey);
    }

    @Bean
    public SecurityWebFilterChain springSecurityFilterChain(ServerHttpSecurity http) {
        http
            .csrf(ServerHttpSecurity.CsrfSpec::disable)
            .cors(ServerHttpSecurity.CorsSpec::disable)
            .httpBasic(ServerHttpSecurity.HttpBasicSpec::disable)
            .formLogin(ServerHttpSecurity.FormLoginSpec::disable)
            .authorizeExchange(exchanges -> exchanges.anyExchange().permitAll());
            
        return http.build();
    }

    private ServerWebExchangeMatcher csrfProtectionMatcher() {
        ServerWebExchangeMatcher exemptAuthPosts = ServerWebExchangeMatchers.pathMatchers(
                HttpMethod.POST, CSRF_EXEMPT_AUTH_POST_PATHS);

        ServerWebExchangeMatcher exemptWebSockets = ServerWebExchangeMatchers.pathMatchers(
                "/ws-notifications/**",
                "/api/ws-notifications/**");

        ServerWebExchangeMatcher exempt = new OrServerWebExchangeMatcher(exemptAuthPosts, exemptWebSockets);

        return new AndServerWebExchangeMatcher(
                CsrfWebFilter.DEFAULT_CSRF_MATCHER,
                new NegatedServerWebExchangeMatcher(exempt));
    }
}
