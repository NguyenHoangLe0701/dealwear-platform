package com.dealwear.gateway.filter;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpCookie;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import javax.crypto.SecretKey;

/**
 * Gateway Global Filter: decode JWT từ cookie → inject headers cho downstream services.
 *
 * Headers được thêm:
 * - X-User-Id: ID của user
 * - X-User-Email: Email của user
 * - X-User-Role: Role (ROLE_ADMIN, ROLE_AFFILIATE, ...)
 *
 * Downstream services (user-service, product-service...) đọc headers này
 * để kiểm tra quyền mà không cần JWT dependency riêng.
 */
@Slf4j
@Component
public class JwtRoleForwardingFilter implements GlobalFilter, Ordered {

    @Value("${jwt.secret}")
    private String jwtSecret;

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String jwt = extractJwtFromCookie(exchange);

        if (jwt != null) {
            try {
                Claims claims = parseJwt(jwt);
                String userId = String.valueOf(claims.get("userId"));
                String email = claims.getSubject();
                String role = (String) claims.get("role");

                // Inject headers cho downstream services
                ServerHttpRequest mutatedRequest = exchange.getRequest().mutate()
                        .header("X-User-Id", userId)
                        .header("X-User-Email", email != null ? email : "")
                        .header("X-User-Role", role != null ? role : "")
                        .build();

                log.debug(">>> [GW-JWT] Forwarding user context: email={}, role={}", email, role);
                return chain.filter(exchange.mutate().request(mutatedRequest).build());
            } catch (Exception e) {
                log.warn(">>> [GW-JWT] Invalid JWT, forwarding without user context: {}", e.getMessage());
            }
        }

        // Không có JWT hoặc JWT lỗi → forward bình thường (anonymous)
        return chain.filter(exchange);
    }

    /**
     * Lấy JWT từ cookie "dealwear_access_token".
     */
    private String extractJwtFromCookie(ServerWebExchange exchange) {
        HttpCookie cookie = exchange.getRequest().getCookies().getFirst("dealwear_access_token");
        return cookie != null ? cookie.getValue() : null;
    }

    /**
     * Parse và validate JWT token.
     */
    private Claims parseJwt(String token) {
        SecretKey key = Keys.hmacShaKeyFor(Decoders.BASE64.decode(jwtSecret));
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    @Override
    public int getOrder() {
        // Chạy sớm nhất, trước các filter khác
        return -1;
    }
}
