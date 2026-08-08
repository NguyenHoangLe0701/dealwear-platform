package com.dealwear.gateway.filter;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.data.redis.core.ReactiveStringRedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;

import lombok.RequiredArgsConstructor;

/**
 * GlobalFilter kiểm tra Chế độ Bảo trì Hệ thống (System Maintenance Mode).
 * <p>
 * Khi Redis key "system:maintenance_mode" = "true", ngắt toàn bộ request người dùng
 * và trả về HTTP 503 Service Unavailable. Ngoại lệ cho các API /api/admin/** và health check.
 * </p>
 */
@Component
@RequiredArgsConstructor
public class MaintenanceModeFilter implements GlobalFilter, Ordered {

    private static final Logger log = LoggerFactory.getLogger(MaintenanceModeFilter.class);
    public static final String MAINTENANCE_REDIS_KEY = "system:maintenance_mode";

    private final ReactiveStringRedisTemplate redisTemplate;

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String path = exchange.getRequest().getURI().getPath();

        // Bỏ qua các API Admin, Actuator, Health check và Auth login
        // để Admin có thể đăng nhập qua trang bảo trì và tắt chế độ bảo trì
        if (path.startsWith("/api/admin")
                || path.startsWith("/api/v1/admin")
                || path.contains("/admin/")
                || path.startsWith("/actuator")
                || path.startsWith("/nginx-health")
                || path.contains("/auth/login")
                || path.contains("/auth/system-settings")
                || path.contains("/auth/verify-reset-otp")
                || path.contains("/auth/otp/send")
                || path.contains("/auth/otp/verify")) {
            return chain.filter(exchange);
        }

        if (redisTemplate == null) {
            return chain.filter(exchange);
        }

        return redisTemplate.opsForValue().get(MAINTENANCE_REDIS_KEY)
                .defaultIfEmpty("false")
                .onErrorReturn("false")
                .flatMap(isMaintenance -> {
                    if ("true".equalsIgnoreCase(isMaintenance)) {
                        log.warn("[MAINTENANCE MODE] Intercepted user request to path: {}", path);
                        return handleMaintenanceResponse(exchange);
                    }
                    return chain.filter(exchange);
                });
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
            res.getHeaders().add("Retry-After", "900"); // Gợi ý thử lại sau 15 phút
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
        // Chạy đầu tiên (ORDER cao nhất) để ngắt sớm trước khi xử lý Auth/RBAC
        return -2;
    }
}
