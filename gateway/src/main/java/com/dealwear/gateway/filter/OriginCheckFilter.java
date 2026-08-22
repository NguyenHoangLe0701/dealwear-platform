package com.dealwear.gateway.filter;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.net.URI;
import java.util.List;

/**
 * Filter kiểm tra Header Origin và Referer để ngăn chặn request từ domain lạ.
 */
@Component
@Slf4j
public class OriginCheckFilter implements GlobalFilter, Ordered {

    @Value("${gateway.security.allowed-origins:https://dealwear.online,https://www.dealwear.online,http://localhost:5173,http://localhost:3000}")
    private List<String> allowedOrigins;

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        String path = exchange.getRequest().getURI().getPath();

        // Bỏ qua kiểm tra Origin cho các webhook hoặc OAuth2 callback từ bên thứ 3
        if (isExemptPath(path)) {
            return chain.filter(exchange);
        }

        String origin = exchange.getRequest().getHeaders().getOrigin();
        String referer = exchange.getRequest().getHeaders().getFirst("Referer");

        // Nếu có Origin, kiểm tra Origin
        if (origin != null && !isAllowed(origin)) {
            log.warn(">>> [SECURITY] Blocked request from unauthorized Origin: {}", origin);
            return handleError(exchange);
        }

        // Nếu không có Origin nhưng có Referer (thường là link click trực tiếp hoặc browser cũ)
        if (origin == null && referer != null && !isAllowed(referer)) {
            log.warn(">>> [SECURITY] Blocked request from unauthorized Referer: {}", referer);
            return handleError(exchange);
        }

        return chain.filter(exchange);
    }

    private boolean isAllowed(String url) {
        try {
            // Chỉ lấy base URL (schema + host + port) để so sánh
            URI uri = new URI(url);
            String baseUrl = uri.getScheme() + "://" + uri.getHost() + (uri.getPort() != -1 ? ":" + uri.getPort() : "");
            
            return allowedOrigins.stream().map(String::trim).anyMatch(allowed -> allowed.equalsIgnoreCase(baseUrl));
        } catch (Exception e) {
            return false;
        }
    }

    private boolean isExemptPath(String path) {
        // Các đường dẫn callback từ bên ngoài (OAuth2, Webhook, Payment) không thể có Origin của frontend được
        return path.startsWith("/api/login/oauth2/") || 
               path.startsWith("/api/oauth2/") ||
               path.startsWith("/api/v1/webhook") ||
               path.startsWith("/api/v1/payment/callback");
    }

    private Mono<Void> handleError(ServerWebExchange exchange) {
        exchange.getResponse().setStatusCode(HttpStatus.FORBIDDEN);
        return exchange.getResponse().setComplete();
    }

    @Override
    public int getOrder() {
        // Chạy sớm nhất để chặn request lạ trước khi xử lý logic khác
        return -100;
    }
}
