package com.dealwear.gateway.filter;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.data.redis.core.ReactiveStringRedisTemplate;
import org.springframework.http.HttpCookie;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;

import lombok.RequiredArgsConstructor;

/**
 * GlobalFilter kiểm tra Chế độ Bảo trì Hệ thống (System Maintenance Mode).
 * <p>
 * Khi Redis key "system:maintenance_mode" = "true":
 *   - Admin (ROLE_ADMIN trong JWT) → được phép qua bình thường
 *   - Các auth endpoint (login, OTP...) → được phép qua để admin có thể đăng nhập
 *   - Tất cả request còn lại → trả về HTTP 503 Service Unavailable
 * </p>
 */
@Component
@RequiredArgsConstructor
public class MaintenanceModeFilter implements GlobalFilter, Ordered {

    private static final Logger log = LoggerFactory.getLogger(MaintenanceModeFilter.class);
    public static final String MAINTENANCE_REDIS_KEY = "system:maintenance_mode";

    private final ReactiveStringRedisTemplate redisTemplate;
    private final SecretKey jwtSecretKey;

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String path = exchange.getRequest().getURI().getPath();

        // 1. Luôn cho phép các endpoint Auth (login, OTP...) và Admin/Actuator để
        //    admin có thể đăng nhập dù maintenance đang bật
        if (isAlwaysAllowedPath(path)) {
            return chain.filter(exchange);
        }

        if (redisTemplate == null) {
            return chain.filter(exchange);
        }

        return redisTemplate.opsForValue().get(MAINTENANCE_REDIS_KEY)
                .defaultIfEmpty("false")
                .onErrorReturn("false")
                .flatMap(isMaintenance -> {
                    if (!"true".equalsIgnoreCase(isMaintenance)) {
                        return chain.filter(exchange);
                    }

                    // 2. Maintenance đang BẬT — kiểm tra xem có phải Admin không
                    if (isAdminRequest(exchange)) {
                        log.debug("[MAINTENANCE MODE] Admin request allowed through: {}", path);
                        return chain.filter(exchange);
                    }

                    // 3. Không phải Admin → chặn 503
                    log.warn("[MAINTENANCE MODE] Blocked non-admin request to path: {}", path);
                    return handleMaintenanceResponse(exchange);
                });
    }

    /**
     * Các path luôn được phép đi qua bất kể maintenance mode.
     * Bao gồm auth endpoints để admin đăng nhập được qua trang bảo trì.
     */
    private boolean isAlwaysAllowedPath(String path) {
        return path.startsWith("/api/admin")
                || path.startsWith("/api/v1/admin")
                || path.contains("/admin/")
                || path.startsWith("/actuator")
                || path.startsWith("/nginx-health")
                || path.contains("/auth/login")
                || path.contains("/auth/system-settings")
                || path.contains("/auth/verify-reset-otp")
                || path.contains("/auth/otp/send")
                || path.contains("/auth/otp/verify")
                || path.contains("/auth/send-otp")
                || path.contains("/auth/verify-2fa")
                || path.startsWith("/fallback/");
    }

    /**
     * Kiểm tra xem request có mang JWT với role = ROLE_ADMIN không.
     * Parse trực tiếp JWT vì filter này chạy TRƯỚC JwtRoleForwardingFilter.
     */
    private boolean isAdminRequest(ServerWebExchange exchange) {
        try {
            String jwt = extractJwt(exchange);
            if (jwt == null) return false;

            Claims claims = Jwts.parser()
                    .verifyWith(jwtSecretKey)
                    .build()
                    .parseSignedClaims(jwt)
                    .getPayload();

            String role = (String) claims.get("role");
            return "ROLE_ADMIN".equalsIgnoreCase(role) || "ADMIN".equalsIgnoreCase(role);
        } catch (Exception e) {
            log.debug("[MAINTENANCE MODE] Failed to parse JWT for admin check: {}", e.getMessage());
            return false;
        }
    }

    private String extractJwt(ServerWebExchange exchange) {
        String authHeader = exchange.getRequest().getHeaders().getFirst("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7);
        }
        HttpCookie cookie = exchange.getRequest().getCookies().getFirst("dealwear_access_token");
        return cookie != null ? cookie.getValue() : null;
    }

    private Mono<Void> handleMaintenanceResponse(ServerWebExchange exchange) {
        String jsonResponse = """
                {
                    "timestamp": "%s",
                    "status": 503,
                    "error": "Service Unavailable",
                    "message": "Hệ thống DealWear đang thực hiện bảo trì nâng cấp định kỳ. Vui lòng quay lại sau 15 phút.",
                    "retryAfterSeconds": 900
                }
                """.formatted(java.time.Instant.now(java.time.Clock.systemUTC()).toString());

        exchange.getResponse().beforeCommit(() -> {
            ServerHttpResponse res = exchange.getResponse();
            res.setStatusCode(HttpStatus.SERVICE_UNAVAILABLE);
            res.getHeaders().setContentType(MediaType.APPLICATION_JSON);
            res.getHeaders().add("Retry-After", "900");
            res.getHeaders().add("Cache-Control", "no-store, no-cache, must-revalidate");
            res.getHeaders().add("Pragma", "no-cache");
            return Mono.empty();
        });

        byte[] bytes = jsonResponse.getBytes(StandardCharsets.UTF_8);
        DataBuffer buffer = exchange.getResponse().bufferFactory().wrap(bytes);
        return exchange.getResponse().writeWith(Mono.just(buffer));
    }

    @Override
    public int getOrder() {
        // Chạy đầu tiên (trước JwtRoleForwardingFilter ở -1)
        return -2;
    }
}
