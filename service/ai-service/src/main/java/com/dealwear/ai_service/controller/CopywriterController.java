package com.dealwear.ai_service.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * CopywriterController — AI sinh nội dung marketing
 *
 * TODO Sprint 1:
 *  - POST /ai/copy/generate  → sinh caption từ tên sản phẩm
 *  - POST /ai/seo/generate   → sinh meta title + description
 *  - GET  /ai/hashtags       → gợi ý hashtag theo category
 */
@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class CopywriterController {

    // TODO: inject CopywriterService

    /** Placeholder — sẽ implement ở Sprint 1 */
    @PostMapping("/copy/generate")
    public ResponseEntity<String> generateCopy() {
        return ResponseEntity.ok("TODO: AI copy generation coming soon");
    }

    @PostMapping("/seo/generate")
    public ResponseEntity<String> generateSeo() {
        return ResponseEntity.ok("TODO: SEO meta generation coming soon");
    }

    @GetMapping("/hashtags")
    public ResponseEntity<String> suggestHashtags() {
        return ResponseEntity.ok("TODO: Hashtag suggestions coming soon");
    }
}
