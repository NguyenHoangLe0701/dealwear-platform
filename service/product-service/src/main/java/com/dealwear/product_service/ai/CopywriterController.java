package com.dealwear.product_service.ai;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * CopywriterController — AI sinh nội dung marketing
 *
 *  Sprint 1:
 *  - POST /ai/copy/generate  → sinh caption từ tên sản phẩm
 *  - POST /ai/seo/generate   → sinh meta title + description
 *  - GET  /ai/hashtags       → gợi ý hashtag theo category
 */
@RestController
@RequestMapping("/v1/ai")
@RequiredArgsConstructor
public class CopywriterController {

    // PENDING: inject CopywriterService

    /** Placeholder — sẽ implement ở Sprint 1 */
    @PostMapping("/copy/generate")
    public ResponseEntity<String> generateCopy() {
        return ResponseEntity.ok("PENDING: AI copy generation coming soon");
    }

    @PostMapping("/seo/generate")
    public ResponseEntity<String> generateSeo() {
        return ResponseEntity.ok("PENDING: SEO meta generation coming soon");
    }

    @GetMapping("/hashtags")
    public ResponseEntity<String> suggestHashtags() {
        return ResponseEntity.ok("PENDING: Hashtag suggestions coming soon");
    }
}
