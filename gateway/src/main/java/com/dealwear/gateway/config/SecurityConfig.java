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
import org.springframework.security.web.server.util.matcher.NegatedServerWebExchangeMatcher;
import org.springframework.security.web.server.util.matcher.AndServerWebExchangeMatcher;
import org.springframework.security.web.server.util.matcher.OrServerWebExchangeMatcher;
import org.springframework.security.web.server.util.matcher.ServerWebExchangeMatcher;
import org.springframework.http.HttpMethod;
import org.springframework.security.authorization.AuthorizationDecision;
import org.springframework.web.server.WebFilter;
import reactor.core.publisher.Mono;
import java.net.InetAddress;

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

    @Value("${spring.profiles.active:dev}")
    private String activeProfile;

    @Value("${internal.token}")
    private String internalToken;

    @Bean
    @SuppressWarnings("java:S6418") // Fallback key for local development
    public SecretKey jwtSecretKey() {
        String secret = jwtSecret == null ? "" : jwtSecret.trim();
        boolean isProd = "prod".equalsIgnoreCase(activeProfile) || "production".equalsIgnoreCase(activeProfile);

        if (secret.isEmpty()) {
            if (isProd) {
                throw new IllegalStateException("CRITICAL: JWT_SECRET environment variable is missing on PRODUCTION!");
            }
            secret = Base64.getEncoder().encodeToString("dealwear-local-dev-jwt-secret-key-123456".getBytes());
            log.warn("[DEV MODE] JWT secret not configured in gateway, using fallback development key.");
        }

        byte[] decodedKey = Base64.getDecoder().decode(secret);
        if (isProd && decodedKey.length < 32) {
            throw new IllegalStateException("CRITICAL: JWT_SECRET must be at least 256 bits (32 bytes) on PRODUCTION!");
        }
        return Keys.hmacShaKeyFor(decodedKey);
    }

    @Bean
    public SecurityWebFilterChain springSecurityFilterChain(ServerHttpSecurity http) {
        // Cấu hình RequestAttributeHandler để bắt buộc sinh token trên tất cả request
        ServerCsrfTokenRequestAttributeHandler requestHandler = new ServerCsrfTokenRequestAttributeHandler();
        
        ServerWebExchangeMatcher requireCsrf = new OrServerWebExchangeMatcher(
                ServerWebExchangeMatchers.pathMatchers(HttpMethod.POST, "/**"),
                ServerWebExchangeMatchers.pathMatchers(HttpMethod.PUT, "/**"),
                ServerWebExchangeMatchers.pathMatchers(HttpMethod.PATCH, "/**"),
                ServerWebExchangeMatchers.pathMatchers(HttpMethod.DELETE, "/**")
        );
                
        ServerWebExchangeMatcher ignorePaths = new NegatedServerWebExchangeMatcher(
                ServerWebExchangeMatchers.pathMatchers(
                        // Vô hiệu hóa CSRF cho các API POST/PUT/DELETE đặc biệt cần thiết (Webhook, Auth)
                        "/api/v1/webhook/**",
                        "/api/v1/auth/login",
                        "/api/v1/auth/register",
                        "/api/v1/auth/refresh",
                        "/api/analytics/**",
                        "/api/v1/analytics/**"
                )
        );

        http
            .csrf(csrf -> csrf
                .csrfTokenRepository(CookieServerCsrfTokenRepository.withHttpOnlyFalse())
                .csrfTokenRequestHandler(requestHandler)
                .requireCsrfProtectionMatcher(new AndServerWebExchangeMatcher(requireCsrf, ignorePaths))
            )
            .cors(ServerHttpSecurity.CorsSpec::disable)
            .httpBasic(ServerHttpSecurity.HttpBasicSpec::disable)
            .formLogin(ServerHttpSecurity.FormLoginSpec::disable)
            .authorizeExchange(exchanges -> exchanges
                .pathMatchers("/actuator/**").access((mono, context) -> {
                    InetAddress address = context.getExchange().getRequest().getRemoteAddress().getAddress();
                    String ip = address.getHostAddress();
                    boolean isInternalIp = ip.startsWith("10.") || ip.startsWith("192.168.") || 
                                           ip.startsWith("172.") || ip.equals("127.0.0.1") || 
                                           ip.equals("0:0:0:0:0:0:0:1");
                                           
                    String requestToken = context.getExchange().getRequest().getHeaders().getFirst("X-Internal-Token");
                    boolean hasValidToken = internalToken != null && internalToken.equals(requestToken);

                    return Mono.just(new AuthorizationDecision(isInternalIp || hasValidToken));
                })
                .anyExchange().permitAll());
            
        return http.build();
    }
    
    // Đảm bảo Cookie CSRF được đẩy về ngay lập tức (dùng cho React Single Page App)
    @Bean
    @SuppressWarnings("unchecked")
    WebFilter csrfCookieWebFilter() {
        return (exchange, chain) -> {
            Mono<org.springframework.security.web.server.csrf.CsrfToken> csrfTokenMono = 
                (Mono<org.springframework.security.web.server.csrf.CsrfToken>) exchange.getAttribute(org.springframework.security.web.server.csrf.CsrfToken.class.getName());
            if (csrfTokenMono != null) {
                // Subscription trigger token generation and continue chain safely
                return csrfTokenMono
                        .flatMap(token -> chain.filter(exchange))
                        .switchIfEmpty(chain.filter(exchange))
                        .onErrorResume(e -> chain.filter(exchange));
            }
            return chain.filter(exchange);
        };
    }
}
