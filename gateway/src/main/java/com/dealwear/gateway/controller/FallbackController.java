package com.dealwear.gateway.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;

@RestController
public class FallbackController {

    @GetMapping("/fallback/message")
    public Mono<String> fallbackMessage() {
        return Mono.just("Hệ thống hiện đang quá tải hoặc dịch vụ đang gặp sự cố. Vui lòng thử lại sau giây lát!");
    }
}
