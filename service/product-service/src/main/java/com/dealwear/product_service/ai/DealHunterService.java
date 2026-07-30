package com.dealwear.product_service.ai;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

/**
 * DealHunterService — Phát hiện deal tốt tự động
 *
 * PENDING Sprint 2:
 *  - detectPriceDrops() → so sánh giá hôm nay vs hôm qua
 *  - getHotDeals() → trả về danh sách top deals
 *  - notifyWatchlist(String productId, double newPrice) → gọi notification-service
 *
 * Logic:
 *  - Mỗi 6h, job quét toàn bộ sản phẩm, lưu snapshot giá vào Redis
 *  - Khi phát hiện giảm >= 10%, tự động gắn badge "🔥 HOT DEAL"
 *  - Push notification cho users đã lưu sản phẩm đó
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class DealHunterService {

    // PENDING: inject RedisTemplate, NotificationServiceClient, ProductServiceClient

    // Scheduled job — PENDING Sprint 2: thêm @Scheduled(cron = "0 0 *[slash]6 * * *")
    // Cron pattern: mỗi 6 tiếng chạy 1 lần
    public void scanForDeals() {
        log.info("[Deal Hunter] Scanning for price drops...");
        // PENDING: implement price comparison logic
    }

    public Object getHotDeals() {
        log.info("[Deal Hunter] Getting hot deals");
        // PENDING: return cached hot deals from Redis
        return null;
    }
}
