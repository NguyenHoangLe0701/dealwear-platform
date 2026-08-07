package com.dealwear.gateway.exception;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.web.reactive.error.ErrorWebExceptionHandler;
import org.springframework.core.annotation.Order;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Production-Grade Global Reactive Error Handler for API Gateway.
 * Intercepts unhandled WebFlux and Spring Cloud Gateway exceptions and formats
 * them into secure, standardized JSON error responses.
 */
@Slf4j
@Component
@Order(-2) // Run before Spring Boot's DefaultErrorWebExceptionHandler (-1)
@RequiredArgsConstructor
public class GlobalErrorWebExceptionHandler implements ErrorWebExceptionHandler {

    private final ObjectMapper objectMapper;

    @Override
    public Mono<Void> handle(ServerWebExchange exchange, Throwable ex) {
        ServerHttpResponse response = exchange.getResponse();

        if (response.isCommitted()) {
            return Mono.error(ex);
        }

        HttpStatus status = determineHttpStatus(ex);
        response.setStatusCode(status);
        response.getHeaders().setContentType(MediaType.APPLICATION_JSON);

        String path = exchange.getRequest().getURI().getPath();
        log.error(">>> [GW-ERROR] Unhandled exception processing request {}: [{}] {}", path, ex.getClass().getSimpleName(), ex.getMessage());
        if (log.isDebugEnabled()) {
            log.debug("Trace for Gateway Error:", ex);
        }

        Map<String, Object> errorDetails = new LinkedHashMap<>();
        errorDetails.put("success", false);
        errorDetails.put("code", status.value());
        errorDetails.put("error", status.getReasonPhrase());
        errorDetails.put("message", resolveUserFriendlyMessage(status, ex));
        errorDetails.put("timestamp", Instant.now(java.time.Clock.systemUTC()).toString());
        errorDetails.put("path", path);

        byte[] bytes;
        try {
            bytes = objectMapper.writeValueAsBytes(errorDetails);
        } catch (JsonProcessingException e) {
            String fallback = "{\"success\":false,\"code\":500,\"message\":\"Lỗi hệ thống Gateway.\"}";
            bytes = fallback.getBytes(StandardCharsets.UTF_8);
        }

        DataBuffer buffer = response.bufferFactory().wrap(bytes);
        return response.writeWith(Mono.just(buffer));
    }

    private HttpStatus determineHttpStatus(Throwable ex) {
        if (ex instanceof ResponseStatusException rse) {
            return HttpStatus.valueOf(rse.getStatusCode().value());
        }
        
        String exClassName = ex.getClass().getName();
        if (exClassName.contains("NotFound")) {
            return HttpStatus.NOT_FOUND;
        }
        if (exClassName.contains("ConnectException") || exClassName.contains("ClosedChannelException")) {
            return HttpStatus.BAD_GATEWAY;
        }
        if (exClassName.contains("TimeoutException")) {
            return HttpStatus.GATEWAY_TIMEOUT;
        }

        return HttpStatus.INTERNAL_SERVER_ERROR;
    }

    private String resolveUserFriendlyMessage(HttpStatus status, Throwable ex) {
        if (status == HttpStatus.NOT_FOUND) {
            return "Đường dẫn API không tồn tại hoặc dịch vụ chưa sẵn sàng.";
        }
        if (status == HttpStatus.BAD_GATEWAY) {
            return "Không thể kết nối tới dịch vụ xử lý. Vui lòng thử lại sau.";
        }
        if (status == HttpStatus.GATEWAY_TIMEOUT) {
            return "Thời gian chờ phản hồi từ dịch vụ quá hạn.";
        }
        if (status == HttpStatus.UNAUTHORIZED) {
            return "Phiên làm việc hết hạn hoặc không hợp lệ.";
        }
        if (status == HttpStatus.FORBIDDEN) {
            return "Bạn không có quyền thực hiện thao tác này.";
        }
        return "Hệ thống tạm thời gặp sự cố. Vui lòng thử lại sau.";
    }
}
