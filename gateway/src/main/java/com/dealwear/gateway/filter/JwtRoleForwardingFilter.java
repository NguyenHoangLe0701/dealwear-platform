package com.dealwear.gateway.filter;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.data.redis.core.ReactiveRedisTemplate;
import org.springframework.http.HttpCookie;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import javax.crypto.SecretKey;

@Slf4j
@Component
@RequiredArgsConstructor
public class JwtRoleForwardingFilter implements GlobalFilter, Ordered {

    private final SecretKey jwtSecretKey;
    private final ReactiveRedisTemplate<String, String> redisTemplate;

    private static final String BLACKLIST_PREFIX = "dealwear:auth-service:blacklist:";
    private static final String SESSION_PREFIX = "dealwear:auth:session:";
    private static final String X_USER_ID = "X-User-Id";
    private static final String X_USER_EMAIL = "X-User-Email";
    private static final String X_USER_ROLE = "X-User-Role";

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String path = exchange.getRequest().getURI().getPath();
        
        // SECURITY: Strip incoming X-User-* headers to prevent spoofing on public paths
        ServerHttpRequest cleanRequest = exchange.getRequest().mutate()
                .headers(httpHeaders -> {
                    httpHeaders.remove(X_USER_ID);
                    httpHeaders.remove(X_USER_EMAIL);
                    httpHeaders.remove(X_USER_ROLE);
                })
                .build();
        ServerWebExchange cleanExchange = exchange.mutate().request(cleanRequest).build();

        String jwt = extractJwt(cleanExchange);
        if (jwt == null) {
            if (isPublicPath(path)) {
                return chain.filter(cleanExchange);
            }
            return handleError(cleanExchange, "Missing JWT");
        }

        return checkBlacklist(jwt)
                .flatMap(isBlacklisted -> {
                    if (Boolean.TRUE.equals(isBlacklisted)) {
                        return handleError(cleanExchange, "Token is blacklisted");
                    }
                    return processJwt(cleanExchange, chain, jwt, path);
                });
    }


    private Mono<Boolean> checkBlacklist(String jwt) {
        try {
            Claims claims = parseJwt(jwt);
            String jti = claims.getId();
            if (jti != null && !jti.isBlank()) {
                return redisTemplate.hasKey(BLACKLIST_PREFIX + jti)
                        .flatMap(isJtiBlacklisted -> {
                            if (Boolean.TRUE.equals(isJtiBlacklisted)) {
                                return Mono.just(true);
                            }
                            return redisTemplate.hasKey(BLACKLIST_PREFIX + jwt);
                        })
                        .onErrorReturn(false);
            }
        } catch (Exception e) {
            // Ignore parse errors here; processJwt will handle invalid tokens
        }
        return redisTemplate.hasKey(BLACKLIST_PREFIX + jwt)
                .onErrorReturn(false);
    }

    private Mono<Void> processJwt(ServerWebExchange exchange, GatewayFilterChain chain, String jwt, String path) {
        try {
            Claims claims = parseJwt(jwt);
            String sessionId = claims.get("sessionId", String.class);
            
            return checkSession(sessionId)
                    .flatMap(isActive -> {
                        if (Boolean.TRUE.equals(isActive)) {
                            return forwardRequest(exchange, chain, claims, sessionId);
                        }
                        
                        if (isPublicPath(path)) {
                            log.debug(">>> [GW-JWT] Session invalid but public path, proceeding: {}", path);
                            return chain.filter(exchange);
                        }
                        
                        return handleError(exchange, "Session " + sessionId + " is not active");
                    });
        } catch (Exception e) {
            log.warn(">>> [GW-JWT] Invalid JWT");
            if (log.isDebugEnabled()) {
                log.debug("JWT validation error", e);
            }
            if (isPublicPath(path)) {
                return chain.filter(exchange);
            }
            return handleError(exchange, "Invalid JWT");
        }
    }

    private Mono<Boolean> checkSession(String sessionId) {
        if (sessionId == null) return Mono.just(false);
        return redisTemplate.hasKey(SESSION_PREFIX + sessionId)
                .onErrorReturn(false);
    }

    private Mono<Void> forwardRequest(ServerWebExchange exchange, GatewayFilterChain chain, Claims claims, String sessionId) {
        String userId = String.valueOf(claims.get("userId"));
        String email = claims.getSubject();
        String role = (String) claims.get("role");

        // SECURITY: Must use .headers(h -> h.set(...)) to overwrite, and must strip any spoofed headers!
        ServerHttpRequest mutatedRequest = exchange.getRequest().mutate()
                .headers(httpHeaders -> {
                    httpHeaders.remove(X_USER_ID);
                    httpHeaders.remove(X_USER_EMAIL);
                    httpHeaders.remove(X_USER_ROLE);
                    httpHeaders.set(X_USER_ID, userId);
                    httpHeaders.set(X_USER_EMAIL, email != null ? email : "");
                    httpHeaders.set(X_USER_ROLE, role != null ? role : "");
                })
                .build();

        log.debug(">>> [GW-JWT] Forwarding session: {}, role={}", sessionId, role);
        return chain.filter(exchange.mutate().request(mutatedRequest).build());
    }

    private Mono<Void> handleError(ServerWebExchange exchange, String message) {
        String path = exchange.getRequest().getURI().getPath();
        log.debug(">>> [GW-JWT] Rejecting request to {}: {}", path, message);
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
        return Jwts.parser()
                .verifyWith(jwtSecretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    private boolean isPublicPath(String path) {
        return path.equals("/api/auth/login") || path.equals("/api/v1/auth/login") ||
               path.equals("/api/auth/register") || path.equals("/api/v1/auth/register") ||
               path.equals("/api/auth/send-otp") || path.equals("/api/v1/auth/send-otp") ||
               path.equals("/api/auth/forgot-password") || path.equals("/api/v1/auth/forgot-password") ||
               path.equals("/api/auth/reset-password") || path.equals("/api/v1/auth/reset-password") ||
               path.equals("/api/auth/verify-reset-otp") || path.equals("/api/v1/auth/verify-reset-otp") ||
               path.equals("/api/auth/verify-2fa") || path.equals("/api/v1/auth/verify-2fa") ||
               path.equals("/api/auth/refresh") || path.equals("/api/v1/auth/refresh") ||
               path.startsWith("/api/auth/public/") || path.startsWith("/api/v1/auth/public/") ||
               path.startsWith("/api/auth/system-settings/") || path.startsWith("/api/v1/auth/system-settings/") ||
               isPublicProductPath(path) ||
               path.startsWith("/api/oauth2/") || path.startsWith("/api/v1/oauth2/") ||
               path.startsWith("/api/login/") || path.startsWith("/api/v1/login/") ||
               path.startsWith("/api/campaigns/") || path.startsWith("/api/v1/campaigns") ||
               path.startsWith("/api/affiliates/products") || path.startsWith("/api/v1/affiliates/products") ||
               path.startsWith("/ws-notifications/") ||
               path.startsWith("/fallback/");
    }

    /**
     * Public product endpoints: chỉ cho phép GET.
     * Partner-shops WRITE (POST/PUT/DELETE) và sync-ai cần xác thực.
     * Để an toàn, kiểm tra path pattern thay vì HTTP method ở đây;
     * RbacFilter sẽ kiểm tra method sau.
     */
    private boolean isPublicProductPath(String path) {
        // Affiliate products (GET only - public catalogue)
        if (path.startsWith("/api/products/affiliates") || path.startsWith("/api/v1/products/affiliates")) {
            return true;
        }
        // Partner shop public browsing endpoints
        if (path.startsWith("/api/products/partner-shops") || path.startsWith("/api/v1/products/partner-shops") ||
            path.startsWith("/api/partner-shops") || path.startsWith("/api/v1/partner-shops")) {
            // sync-ai webhook — NOT public, requires internal token
            return !path.contains("/sync-ai");
        }
        // Other product catalogue endpoints (secondhand, categories, etc.)
        return path.startsWith("/api/products/") || path.startsWith("/api/v1/products/");
    }

    @Override
    public int getOrder() {
        return -1;
    }
}
