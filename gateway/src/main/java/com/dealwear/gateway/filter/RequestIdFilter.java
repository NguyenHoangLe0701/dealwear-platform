package com.dealwear.gateway.filter;

import lombok.extern.slf4j.Slf4j;
import org.slf4j.MDC;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.util.UUID;

/**
 * Production-grade Global Correlation Filter in Gateway.
 * Generates or extracts X-Request-ID for every incoming HTTP request,
 * attaches it to downstream microservice request headers, populates SLF4J MDC,
 * and emits X-Request-ID in the HTTP response headers for client-side tracing.
 */
@Slf4j
@Component
public class RequestIdFilter implements GlobalFilter, Ordered {

    public static final String REQUEST_ID_HEADER = "X-Request-ID";
    public static final String MDC_REQUEST_ID_KEY = "requestId";

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();

        // 1. Extract or generate Request ID
        String requestId = request.getHeaders().getFirst(REQUEST_ID_HEADER);
        if (!StringUtils.hasText(requestId)) {
            requestId = "req-" + UUID.randomUUID().toString().substring(0, 13);
        }

        final String finalRequestId = requestId;

        // 2. Attach X-Request-ID to downstream request headers
        ServerHttpRequest mutatedRequest = request.mutate()
                .header(REQUEST_ID_HEADER, finalRequestId)
                .build();

        // 3. Attach X-Request-ID to HTTP response headers via beforeCommit() to
        //    safely guard against UnsupportedOperationException when the Circuit
        //    Breaker resets a response that is already committed/ReadOnly.
        exchange.getResponse().beforeCommit(() -> {
            if (!exchange.getResponse().isCommitted()) {
                exchange.getResponse().getHeaders().set(REQUEST_ID_HEADER, finalRequestId);
            }
            return Mono.empty();
        });

        // 4. Inject into MDC for Gateway logging
        MDC.put(MDC_REQUEST_ID_KEY, finalRequestId);

        return chain.filter(exchange.mutate().request(mutatedRequest).build())
                .doFinally(signalType -> MDC.remove(MDC_REQUEST_ID_KEY));
    }

    @Override
    public int getOrder() {
        // Run BEFORE InternalTokenForwardingFilter to ensure Request-ID is initialized first
        return Ordered.HIGHEST_PRECEDENCE - 10;
    }
}
