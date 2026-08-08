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
            return Mono.just(resolveRemoteIp(exchange.getRequest().getRemoteAddress()));
        };
    }

    /**
     * Trích xuất IP từ remote address, xử lý an toàn null pointer.
     * Lưu ý: Spring Boot sẽ tự động parse X-Forwarded-For một cách an toàn
     * khi bật server.forward-headers-strategy=framework trong application.properties.
     */
    private String resolveRemoteIp(InetSocketAddress remoteAddress) {
        if (remoteAddress == null || remoteAddress.getAddress() == null) {
            return UNKNOWN_IP;
        }
        return remoteAddress.getAddress().getHostAddress();
    }
}
