package com.dealwear.notification.scheduler;

import com.dealwear.notification.service.NotificationService;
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
    
    // @Scheduled(fixedRate = 30000) // ĐÃ VÔ HIỆU HOÁ
    public void scheduledWatch() {
        performScan();
    }

    public void manualScan() {
        performScan();
    }

    private void performScan() {
        log.warn("⚠️ ShopeeCrawlerService đã bị gỡ bỏ để bảo vệ IP. Chức năng tự động quét Flash Sale tạm ngưng.");
    }
}
