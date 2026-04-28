package com.dealwear.notification.scheduler;

import com.dealwear.notification.dto.NotificationRequest;
import com.dealwear.notification.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;

@Component
@Slf4j
@RequiredArgsConstructor
public class ShopeeEventWatcher {

    private final NotificationService notificationService;

    // Chạy mỗi tiếng một lần để kiểm tra các sự kiện khuyến mãi
    @Scheduled(fixedRate = 3600000)
    public void checkShopeeEvents() {
        LocalDateTime now = LocalDateTime.now();
        int day = now.getDayOfMonth();
        int month = now.getMonthValue();

        // 1. Kiểm tra ngày đôi (Double Day Sale)
        if (day == month) {
            sendEventNotification(
                "🔥 SIÊU SALE NGÀY ĐÔI " + day + "." + month,
                "Đại tiệc siêu sale đã bắt đầu! Hàng ngàn mã Freeship và Voucher 50% đang chờ bạn."
            );
        }

        // 2. Kiểm tra ngày giữa tháng (Sale giữa tháng - 15 hàng tháng)
        if (day == 15) {
            sendEventNotification(
                "🛍️ SALE GIỮA THÁNG - CHỐT ĐƠN NGAY",
                "Cơ hội sở hữu những món đồ yêu thích với giá cực hời chỉ trong hôm nay."
            );
        }

        // 3. Kiểm tra ngày lương về (Payday Sale - 25 hàng tháng)
        if (day == 25) {
            sendEventNotification(
                "💰 PAYDAY SALE - LƯƠNG VỀ QUẨY HẾT MÌNH",
                "Lương đã về, Shopee khao mã giảm giá đến 500k. Đừng bỏ lỡ!"
            );
        }
        
        // 4. Các sự kiện hệ thống giả định (để UI trông sinh động)
        if (now.getHour() == 10) { // Mỗi ngày vào lúc 10h sáng
            sendEventNotification(
                "🛡️ Hệ thống bảo mật",
                "Tài khoản của bạn đã được quét bảo mật định kỳ. Mọi thứ đều an toàn."
            );
        }
    }

    private void sendEventNotification(String subject, String message) {
        log.info("📢 Generating real-time event notification: {}", subject);
        notificationService.processNotification(NotificationRequest.builder()
                .type(NotificationRequest.Type.PUSH)
                .recipient("ALL_USERS")
                .subject(subject)
                .message(message)
                .build());
    }
}
