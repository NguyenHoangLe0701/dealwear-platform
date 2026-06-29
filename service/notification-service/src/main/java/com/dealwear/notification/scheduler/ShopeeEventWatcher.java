package com.dealwear.notification.scheduler;

import com.dealwear.notification.service.NotificationService;
import com.dealwear.notification.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import jakarta.annotation.PostConstruct;

@Component
@Slf4j
@RequiredArgsConstructor
public class ShopeeEventWatcher {

    private final NotificationService notificationService;
    private final NotificationRepository notificationRepository;

    @PostConstruct
    public void cleanUpSpamNotifications() {
        try {
            log.info("🧹 Cleaning up pre-set spam/mock notifications from database...");
            java.util.List<com.dealwear.notification.model.Notification> all = notificationRepository.findAll();
            for (com.dealwear.notification.model.Notification n : all) {
                if (n.getTitle() != null && (n.getTitle().contains("PAYDAY") || n.getTitle().contains("Hệ thống bảo mật") || n.getTitle().contains("SIÊU SALE") || n.getTitle().contains("SALE GIỮA THÁNG"))) {
                    notificationRepository.delete(n);
                }
            }
            log.info("✅ Successfully removed all spam notifications.");
        } catch (Exception e) {
            log.error("Error cleaning up spam notifications: {}", e.getMessage());
        }
    }

    // Chạy mỗi tiếng một lần để kiểm tra các sự kiện khuyến mãi
    @Scheduled(fixedRate = 3600000)
    public void checkShopeeEvents() {
        // Đã vô hiệu hóa việc tạo thông báo rác tự động theo yêu cầu của người dùng
        log.info("🔒 ShopeeEventWatcher check completed (Spam notifications disabled).");
    }
}
