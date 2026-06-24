package com.dealwear.notification.controller;

import com.dealwear.notification.service.GeminiService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/v1/ai")
@RequiredArgsConstructor
@Slf4j
public class AiController {

    private final GeminiService geminiService;

    @PostMapping("/generate-caption")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> generateCaption(@RequestBody Map<String, String> payload) {
        String productName = payload.getOrDefault("productName", "");
        String platform = payload.getOrDefault("platform", "Facebook");
        String tone = payload.getOrDefault("tone", "Hấp dẫn, chuyên nghiệp");

        log.info("Generating caption for product: {}, platform: {}, tone: {}", productName, platform, tone);

        String result = geminiService.generateSocialContent(productName, platform, tone);
        return ResponseEntity.ok(Map.of("content", result));
    }
}
