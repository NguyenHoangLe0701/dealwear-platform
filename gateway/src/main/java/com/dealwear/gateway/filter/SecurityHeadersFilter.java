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
 * - Protocol downgrade (Strict-Transport-Security) — Kích hoạt đầy đủ khi có HTTPS
 * - Information leakage (Referrer-Policy, Permissions-Policy)
 * - Script injection (Content-Security-Policy)
 * </p>
 */
@Component
public class SecurityHeadersFilter implements GlobalFilter, Ordered {

    private static final String HEADER_X_CONTENT_TYPE_OPTIONS      = "X-Content-Type-Options";
    private static final String HEADER_X_FRAME_OPTIONS              = "X-Frame-Options";
    private static final String HEADER_X_XSS_PROTECTION            = "X-XSS-Protection";
    private static final String HEADER_STRICT_TRANSPORT_SECURITY   = "Strict-Transport-Security";
    private static final String HEADER_REFERRER_POLICY             = "Referrer-Policy";
    private static final String HEADER_PERMISSIONS_POLICY          = "Permissions-Policy";
    private static final String HEADER_CONTENT_SECURITY_POLICY     = "Content-Security-Policy";

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        exchange.getResponse().beforeCommit(() -> {
            HttpHeaders headers = exchange.getResponse().getHeaders();
            if (!headers.containsKey(HEADER_X_CONTENT_TYPE_OPTIONS)) {
                headers.add(HEADER_X_CONTENT_TYPE_OPTIONS, "nosniff");
                headers.add(HEADER_X_FRAME_OPTIONS, "DENY");
                headers.add(HEADER_X_XSS_PROTECTION, "1; mode=block");
                headers.add(HEADER_STRICT_TRANSPORT_SECURITY, "max-age=31536000; includeSubDomains; preload");
                headers.add(HEADER_REFERRER_POLICY, "strict-origin-when-cross-origin");
                headers.add(HEADER_PERMISSIONS_POLICY, "camera=(), microphone=(), geolocation=()");
                headers.add(HEADER_CONTENT_SECURITY_POLICY,
                        "default-src 'self'; " +
                        "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://www.google.com https://www.gstatic.com https://cdnjs.cloudflare.com; " +
                        "worker-src 'self' blob:; " +
                        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
                        "font-src 'self' https://fonts.gstatic.com https://fonts.googleapis.com; " +
                        "img-src 'self' data: https: blob:; " +
                        "connect-src 'self' https: wss: blob: data: https://lottie.host https://*.lottiefiles.com; " +
                        "frame-src https://www.google.com; " +
                        "frame-ancestors 'none'");
                headers.remove("Server");
                headers.add("Server", "DealWear-API");
            }
            return Mono.empty();
        });
        return chain.filter(exchange);
    }

    @Override
    public int getOrder() {
        return -10;
    }
}
