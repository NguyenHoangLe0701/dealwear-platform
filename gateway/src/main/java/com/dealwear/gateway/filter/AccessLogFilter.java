package com.dealwear.gateway.filter;

import lombok.extern.slf4j.Slf4j;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.net.InetSocketAddress;

/**
 * Global Wide Event Access Logger in Gateway.
 * Emits a single structured JSON Wide Event log line upon HTTP request completion,
 * containing duration, method, path, status, client IP, and correlation request ID.
 */
@Slf4j
@Component
public class AccessLogFilter implements GlobalFilter, Ordered {

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        long startTime = System.currentTimeMillis();

        return chain.filter(exchange).doFinally(signalType -> {
            long durationMs = System.currentTimeMillis() - startTime;
            ServerHttpRequest request = exchange.getRequest();
            
            String method = request.getMethod() != null ? request.getMethod().name() : "UNKNOWN";
            String path = request.getPath().value();
            String requestId = request.getHeaders().getFirst(RequestIdFilter.REQUEST_ID_HEADER);
            
            HttpStatusCode statusCode = exchange.getResponse().getStatusCode();
            int status = statusCode != null ? statusCode.value() : 500;

            InetSocketAddress remoteAddress = request.getRemoteAddress();
            String clientIp = remoteAddress != null ? remoteAddress.getHostString() : "unknown";

            // Emit single structured Wide Event log line
            if (status >= 500) {
                log.error("WIDE_EVENT | requestId={} | method={} | path={} | status={} | durationMs={} | clientIp={}",
                        requestId, method, path, status, durationMs, clientIp);
            } else if (status >= 400) {
                log.warn("WIDE_EVENT | requestId={} | method={} | path={} | status={} | durationMs={} | clientIp={}",
                        requestId, method, path, status, durationMs, clientIp);
            } else {
                log.info("WIDE_EVENT | requestId={} | method={} | path={} | status={} | durationMs={} | clientIp={}",
                        requestId, method, path, status, durationMs, clientIp);
            }
        });
    }

    @Override
    public int getOrder() {
        // Run near lowest precedence to record final response status and duration
        return Ordered.LOWEST_PRECEDENCE;
    }
}
