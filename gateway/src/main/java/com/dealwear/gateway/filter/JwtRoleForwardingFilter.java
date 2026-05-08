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
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import org.springframework.data.redis.core.ReactiveRedisTemplate;
import reactor.core.publisher.Mono;

import javax.crypto.SecretKey;

@Slf4j
@Component
public class JwtRoleForwardingFilter implements GlobalFilter, Ordered {

    @Value("${jwt.secret}")
    private String jwtSecret;

    private final ReactiveRedisTemplate<String, String> redisTemplate;

    private static final String BLACKLIST_PREFIX = "dealwear:auth-service:blacklist:";
    private static final String SESSION_PREFIX = "dealwear:auth-service:session:";

    public JwtRoleForwardingFilter(ReactiveRedisTemplate<String, String> redisTemplate) {
        this.redisTemplate = redisTemplate;
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String jwt = extractJwt(exchange);
        if (jwt == null) {
            return chain.filter(exchange);
        }

        return checkBlacklist(jwt)
                .flatMap(isBlacklisted -> {
                    if (Boolean.TRUE.equals(isBlacklisted)) {
                        return handleError(exchange, "Token is blacklisted");
                    }
                    return processJwt(exchange, chain, jwt);
                });
    }

    private Mono<Boolean> checkBlacklist(String jwt) {
        return redisTemplate.hasKey(BLACKLIST_PREFIX + jwt);
    }

    private Mono<Void> processJwt(ServerWebExchange exchange, GatewayFilterChain chain, String jwt) {
        try {
            Claims claims = parseJwt(jwt);
            String sessionId = claims.get("sessionId", String.class);
            
            return checkSession(sessionId)
                    .flatMap(isActive -> {
                        if (Boolean.FALSE.equals(isActive)) {
                            return handleError(exchange, "Session " + sessionId + " is not active");
                        }
                        return forwardRequest(exchange, chain, claims, sessionId);
                    });
        } catch (Exception e) {
            log.warn(">>> [GW-JWT] Invalid JWT: {}", e.getMessage());
            return handleError(exchange, "Invalid JWT");
        }
    }

    private Mono<Boolean> checkSession(String sessionId) {
        if (sessionId == null) return Mono.just(false);
        return redisTemplate.hasKey(SESSION_PREFIX + sessionId);
    }

    private Mono<Void> forwardRequest(ServerWebExchange exchange, GatewayFilterChain chain, Claims claims, String sessionId) {
        String userId = String.valueOf(claims.get("userId"));
        String email = claims.getSubject();
        String role = (String) claims.get("role");

        ServerHttpRequest mutatedRequest = exchange.getRequest().mutate()
                .header("X-User-Id", userId)
                .header("X-User-Email", email != null ? email : "")
                .header("X-User-Role", role != null ? role : "")
                .build();

        log.debug(">>> [GW-JWT] Forwarding session: {}, role={}", sessionId, role);
        return chain.filter(exchange.mutate().request(mutatedRequest).build());
    }

    private Mono<Void> handleError(ServerWebExchange exchange, String message) {
        log.warn(">>> [GW-JWT] Rejecting request: {}", message);
        exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
        return exchange.getResponse().setComplete();
    }

    private String extractJwt(ServerWebExchange exchange) {
        String authHeader = exchange.getRequest().getHeaders().getFirst("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7);
        }

        HttpCookie cookie = exchange.getRequest().getCookies().getFirst("dealwear_access_token");
        return cookie != null ? cookie.getValue() : null;
    }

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
        return -1;
    }
}
