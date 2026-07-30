package com.dealwear.gateway.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;

import java.time.Instant;
import java.util.Map;

/**
 * Fallback Controller — trả response khi Circuit Breaker mở (service không khả dụng).
 * <p>
 * Đảm bảo client nhận được JSON chuẩn thay vì timeout/error ngẫu nhiên.
 * </p>
 */
@RestController
@RequestMapping("/fallback")
public class FallbackController {

    @RequestMapping(
            value = "/message", 
            method = {org.springframework.web.bind.annotation.RequestMethod.GET, org.springframework.web.bind.annotation.RequestMethod.POST, org.springframework.web.bind.annotation.RequestMethod.PUT, org.springframework.web.bind.annotation.RequestMethod.DELETE, org.springframework.web.bind.annotation.RequestMethod.PATCH},
            produces = MediaType.APPLICATION_JSON_VALUE
    )
    public Mono<Map<String, Object>> fallbackMessage() {
        return Mono.just(Map.of(
                "success", false,
                "code", HttpStatus.SERVICE_UNAVAILABLE.value(),
                "message", "Dịch vụ tạm thời không khả dụng. Vui lòng thử lại sau giây lát.",
                "timestamp", Instant.now(java.time.Clock.systemUTC()).toString()
        ));
    }
}
