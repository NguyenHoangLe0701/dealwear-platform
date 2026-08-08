package com.dealwear.gateway.filter;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

/**
 * Global filter in API Gateway to append the cryptographically secure internal token
 * to every downstream microservice request (Zero-Trust security).
 */
@Component
public class InternalTokenForwardingFilter implements GlobalFilter, Ordered {

    @Value("${internal.token}")
    private String internalToken;

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest mutatedRequest = exchange.getRequest().mutate()
                .headers(headers -> headers.set("X-Internal-Token", internalToken))
                .build();
        return chain.filter(exchange.mutate().request(mutatedRequest).build());
    }

    @Override
    public int getOrder() {
        // Run at the absolute highest precedence to ensure X-Internal-Token is always injected first
        return Ordered.HIGHEST_PRECEDENCE;
    }
}
