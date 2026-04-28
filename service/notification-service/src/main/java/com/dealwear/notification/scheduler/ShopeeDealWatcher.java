package com.dealwear.notification.scheduler;

import com.dealwear.notification.service.NotificationService;
import com.dealwear.notification.service.ShopeeCrawlerService;
import com.dealwear.notification.service.GeminiService;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Component
@Slf4j
@RequiredArgsConstructor
public class ShopeeDealWatcher {

    private final ShopeeCrawlerService crawlerService;
    private final NotificationService notificationService;
    private final GeminiService geminiService;
    private final ObjectMapper objectMapper;
    
    // BỘ LỌC THÔNG MINH (LRU Cache): 
    // Tự động xóa các tiêu đề cũ nhất khi vượt quá 1000 items. 
    // Đảm bảo không bao giờ làm phình bộ nhớ (Memory leak).
    private final Set<String> notifiedDeals = Collections.newSetFromMap(new LinkedHashMap<String, Boolean>() {
        protected boolean removeEldestEntry(Map.Entry<String, Boolean> eldest) {
            return size() > 1000; 
        }
    });
    
    // DANH SÁCH HIỂN THỊ: Luôn được giới hạn ở 20 item mới nhất
    @Getter
    private final List<Map<String, Object>> latestDeals = Collections.synchronizedList(new ArrayList<>());
    
    @Scheduled(fixedRate = 30000)
    public void scheduledWatch() {
        performScan();
    }

    public void manualScan() {
        performScan();
    }

    private void performScan() {
        String rawData = crawlerService.getFlashSaleDealsRaw();
        if (rawData == null || rawData.isEmpty()) return;

        String jsonResult;
        if (rawData.startsWith("EXTRACTED_JSON:")) {
            jsonResult = rawData.substring("EXTRACTED_JSON:".length());
        } else {
            jsonResult = geminiService.analyzeFlashSaleDeals(rawData);
        }
        
        try {
            List<Map<String, Object>> deals = objectMapper.readValue(jsonResult, new TypeReference<>() {});
            
            if (deals.isEmpty()) return;

            // CHIẾN THUẬT CỬA SỔ TRƯỢT: Chỉ giữ 20 deal mới nhất cho giao diện
            synchronized (latestDeals) {
                latestDeals.clear();
                latestDeals.addAll(deals.subList(0, Math.min(deals.size(), 20)));
            }

            for (Map<String, Object> deal : deals) {
                String title = (String) deal.get("title");
                if (title == null || title.isEmpty() || notifiedDeals.contains(title)) continue;

                String discount = String.valueOf(deal.get("discountPercentage"));
                String price = String.valueOf(deal.get("price"));
                
                String message = String.format("🔥 KÈO THƠM: %s giảm %s chỉ còn %s! Xem ngay tại Shopee.", 
                        title, discount, price);
                
                notificationService.processNotification(com.dealwear.notification.dto.NotificationRequest.builder()
                        .type(com.dealwear.notification.dto.NotificationRequest.Type.PUSH)
                        .recipient("ALL_USERS")
                        .subject("Hot Deal Shopee!")
                        .message(message)
                        .build());
                
                notifiedDeals.add(title);
            }
            log.info("✅ Watcher: Scan success. Memory usage optimized.");
            
        } catch (Exception e) {
            log.error("Watcher Error: {}", e.getMessage());
        }
    }
}
