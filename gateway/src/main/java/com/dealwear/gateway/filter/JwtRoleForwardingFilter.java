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
import org.springframework.data.redis.core.ReactiveRedisTemplate;
import org.springframework.http.HttpStatus;

@Slf4j
@Component
public class JwtRoleForwardingFilter implements GlobalFilter, Ordered {

    @Value("${jwt.secret}")
    private String jwtSecret;

    private final ReactiveRedisTemplate<String, String> redisTemplate;

    public JwtRoleForwardingFilter(ReactiveRedisTemplate<String, String> redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    private static final String BLACKLIST_PREFIX = "dealwear:auth-service:blacklist:";

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String jwt = extractJwt(exchange);

        if (jwt != null) {
            // Kiểm tra Token có trong Blacklist Redis hay không
            return redisTemplate.hasKey(BLACKLIST_PREFIX + jwt)
                    .flatMap(isBlacklisted -> {
                        if (Boolean.TRUE.equals(isBlacklisted)) {
                            log.warn(">>> [GW-JWT] Token is blacklisted! Rejecting request.");
                            exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
                            return exchange.getResponse().setComplete();
                        }

                        try {
                            Claims claims = parseJwt(jwt);
                            String userId = String.valueOf(claims.get("userId"));
                            String email = claims.getSubject();
                            String role = (String) claims.get("role");

                            // Sanitization: Xóa sạch các header mạo danh từ Client gửi lên
                            ServerHttpRequest mutatedRequest = exchange.getRequest().mutate()
                                    .header("X-User-Id", userId)
                                    .header("X-User-Email", email != null ? email : "")
                                    .header("X-User-Role", role != null ? role : "")
                                    // Đảm bảo không cho phép header cũ tồn tại nếu nó được gửi dưới dạng list
                                    .headers(headers -> {
                                        headers.remove("X-Proxy-User-Id"); // Ví dụ xóa thêm các proxy header khác nếu có
                                    })
                                    .build();

                            log.debug(">>> [GW-JWT] Forwarding user context: email={}, role={}", email, role);
                            return chain.filter(exchange.mutate().request(mutatedRequest).build());
                        } catch (Exception e) {
                            log.warn(">>> [GW-JWT] Invalid JWT, forwarding without user context: {}", e.getMessage());
                            return chain.filter(exchange);
                        }
                    });
        }

        // Không có JWT → forward bình thường (anonymous)
        return chain.filter(exchange);
    }

    /**
     * Lấy JWT từ Header "Authorization: Bearer " hoặc Cookie "dealwear_access_token".
     */
    private String extractJwt(ServerWebExchange exchange) {
        // Ưu tiên lấy từ Header (để Postman Automation hoạt động dễ dàng)
        String authHeader = exchange.getRequest().getHeaders().getFirst("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7);
        }

        // Lấy từ Cookie (Dùng cho Web Client)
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
