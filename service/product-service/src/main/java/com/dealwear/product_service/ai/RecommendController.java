package com.dealwear.product_service.ai;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * RecommendController — Gợi ý sản phẩm thông minh
 *
 * PENDING Sprint 2:
 *  - GET /ai/recommend/{userId}  → gợi ý cá nhân hóa theo user
 *  - GET /ai/deals/hot           → danh sách deal AI phát hiện trong 24h
 *  - GET /ai/recommend/trending  → sản phẩm trending toàn hệ thống
 */
@RestController
@RequestMapping("/v1/ai")
@RequiredArgsConstructor
public class RecommendController {

    // PENDING: inject RecommendationService, DealHunterService

    @GetMapping("/recommend/{userId}")
    public ResponseEntity<String> recommend(@PathVariable String userId) {
        return ResponseEntity.ok("PENDING: Recommendations for user " + userId);
    }

    @GetMapping("/deals/hot")
    public ResponseEntity<String> hotDeals() {
        return ResponseEntity.ok("PENDING: AI-detected hot deals coming soon");
    }

    @GetMapping("/recommend/trending")
    public ResponseEntity<String> trending() {
        return ResponseEntity.ok("PENDING: Trending products coming soon");
    }
}
