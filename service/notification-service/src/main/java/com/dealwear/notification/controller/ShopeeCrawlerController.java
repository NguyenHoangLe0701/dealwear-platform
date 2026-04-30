package com.dealwear.notification.controller;

import com.dealwear.common_lib.dto.ApiResponse;
import com.dealwear.notification.scheduler.ShopeeDealWatcher;
import lombok.RequiredArgsConstructor;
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
    public ApiResponse<String> triggerManualScan() {
        new Thread(shopeeDealWatcher::manualScan).start();
        return ApiResponse.success("Shopee scan triggered manually.");
    }

    @GetMapping("/latest-deals")
    public ApiResponse<List<Map<String, Object>>> getLatestDeals() {
        return ApiResponse.success(shopeeDealWatcher.getLatestDeals());
    }
}
