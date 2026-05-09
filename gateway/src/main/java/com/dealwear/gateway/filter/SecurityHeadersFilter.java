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
        HttpHeaders headers = exchange.getResponse().getHeaders();

        // Chống MIME sniffing
        headers.add(HEADER_X_CONTENT_TYPE_OPTIONS, "nosniff");
        // Chống Clickjacking
        headers.add(HEADER_X_FRAME_OPTIONS, "DENY");
        // Chống XSS reflection (legacy browsers)
        headers.add(HEADER_X_XSS_PROTECTION, "1; mode=block");
        // HSTS — Bật khi có HTTPS. Hiện tại giữ max-age ngắn để dễ debug.
        headers.add(HEADER_STRICT_TRANSPORT_SECURITY, "max-age=31536000; includeSubDomains");
        // Không leak Referer header sang external sites
        headers.add(HEADER_REFERRER_POLICY, "strict-origin-when-cross-origin");
        // Tắt các browser API không cần thiết
        headers.add(HEADER_PERMISSIONS_POLICY, "camera=(), microphone=(), geolocation=()");
        // Content Security Policy — Chỉ cho phép load resource từ cùng origin và Vite dev
        headers.add(HEADER_CONTENT_SECURITY_POLICY,
                "default-src 'self'; " +
                "script-src 'self' 'unsafe-inline' https://www.google.com https://www.gstatic.com; " +
                "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
                "font-src 'self' https://fonts.gstatic.com; " +
                "img-src 'self' data: https:; " +
                "connect-src 'self' https://api.shopee.vn; " +
                "frame-src https://www.google.com;");

        return chain.filter(exchange);
    }

    @Override
    public int getOrder() {
        // Chạy sau JwtRoleForwardingFilter (-1), trước các filter khác
        return 0;
    }
}
