package com.dealwear.gateway.config;

import org.springframework.cloud.gateway.filter.ratelimit.KeyResolver;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import reactor.core.publisher.Mono;

import java.net.InetSocketAddress;

/**
 * RateLimiterConfig — Cấu hình Rate Limiting cho Gateway dùng Redis
 *
 * Theo Security Architecture docs:
 *   - Giới hạn mỗi IP chỉ được gọi N request/giây
 *   - Chặn Brute Force (dò mật khẩu) và Spam API
 *
 * Theo Scalability Architecture docs:
 *   - Bảo vệ hệ thống khi có 1 triệu users
 *   - Chống DDoS layer 7
 *
 * Key Strategy: dùng IP của client làm key để rate limit
 */
@Configuration
public class RateLimiterConfig {

    private static final String UNKNOWN_IP = "unknown";
    private static final String X_FORWARDED_FOR = "X-Forwarded-For";

    /**
     * KeyResolver theo IP address.
     * Key pattern trong Redis: dealwear:gateway:ratelimit:{ip}
     *
     * Nếu client đi qua proxy/load balancer, dùng X-Forwarded-For header.
     * Nếu không có, fallback về remote address.
     */
    @Bean
    public KeyResolver ipKeyResolver() {
        return exchange -> {
            String forwardedFor = exchange.getRequest().getHeaders().getFirst(X_FORWARDED_FOR);

            if (forwardedFor != null && !forwardedFor.isEmpty()) {
                // X-Forwarded-For có thể chứa nhiều IP (client, proxy1, proxy2)
                // Lấy cái đầu tiên = IP thật của client
                return Mono.just(forwardedFor.split(",")[0].trim());
            }

            return Mono.just(resolveRemoteIp(exchange.getRequest().getRemoteAddress()));
        };
    }

    /**
     * Trích xuất IP từ remote address, xử lý an toàn null pointer.
     */
    private String resolveRemoteIp(InetSocketAddress remoteAddress) {
        if (remoteAddress == null || remoteAddress.getAddress() == null) {
            return UNKNOWN_IP;
        }
        return remoteAddress.getAddress().getHostAddress();
    }
}
