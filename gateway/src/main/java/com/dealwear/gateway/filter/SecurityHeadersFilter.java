package com.dealwear.gateway.filter;

import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

/**
 * Global filter thêm các security headers vào mọi response từ Gateway.
 * <p>
 * Bảo vệ chống:
 * - Clickjacking (X-Frame-Options)
 * - MIME-type sniffing (X-Content-Type-Options)
 * - XSS reflection (X-XSS-Protection)
 * - Protocol downgrade (Strict-Transport-Security)
 * - Information leakage (Referrer-Policy, Permissions-Policy)
 * </p>
 */
@Component
public class SecurityHeadersFilter implements GlobalFilter, Ordered {

    private static final String HEADER_X_CONTENT_TYPE_OPTIONS = "X-Content-Type-Options";
    private static final String HEADER_X_FRAME_OPTIONS = "X-Frame-Options";
    private static final String HEADER_X_XSS_PROTECTION = "X-XSS-Protection";
    private static final String HEADER_STRICT_TRANSPORT_SECURITY = "Strict-Transport-Security";
    private static final String HEADER_REFERRER_POLICY = "Referrer-Policy";
    private static final String HEADER_PERMISSIONS_POLICY = "Permissions-Policy";

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        return chain.filter(exchange).then(Mono.fromRunnable(() -> {
            HttpHeaders headers = exchange.getResponse().getHeaders();

            headers.add(HEADER_X_CONTENT_TYPE_OPTIONS, "nosniff");
            headers.add(HEADER_X_FRAME_OPTIONS, "DENY");
            headers.add(HEADER_X_XSS_PROTECTION, "1; mode=block");
            headers.add(HEADER_STRICT_TRANSPORT_SECURITY, "max-age=31536000; includeSubDomains");
            headers.add(HEADER_REFERRER_POLICY, "strict-origin-when-cross-origin");
            headers.add(HEADER_PERMISSIONS_POLICY, "camera=(), microphone=(), geolocation=()");
        }));
    }

    @Override
    public int getOrder() {
        // Chạy sau JwtRoleForwardingFilter (-1), trước các filter khác
        return 0;
    }
}
