package com.dealwear.notification.controller;

import com.dealwear.notification.scheduler.ShopeeDealWatcher;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/shopee")
@RequiredArgsConstructor
public class ShopeeCrawlerController {

    private final ShopeeDealWatcher shopeeDealWatcher;

    @PostMapping("/scan")
    public ResponseEntity<String> triggerManualScan() {
        new Thread(shopeeDealWatcher::manualScan).start();
        return ResponseEntity.ok("Shopee scan triggered manually.");
    }

    @GetMapping("/latest-deals")
    public ResponseEntity<List<Map<String, Object>>> getLatestDeals() {
        return ResponseEntity.ok(shopeeDealWatcher.getLatestDeals());
    }
}
