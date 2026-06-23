package com.dealwear.affiliate_service.job;

import com.dealwear.affiliate_service.repository.AffiliateClickLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneId;

@Component
@RequiredArgsConstructor
@Slf4j
public class ClickLogCleanupJob {

    private static final ZoneId VN_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private final AffiliateClickLogRepository clickLogRepository;

    /**
     * Chạy vào lúc 04:00 sáng, ngày mùng 1 hàng tháng.
     * Xóa các lượt click rác (cũ hơn 90 ngày và không ra đơn hàng nào)
     * Giúp giảm tải cho Database (Data Retention Strategy).
     */
    @Scheduled(cron = "0 0 4 1 * ?")
    @Transactional
    public void cleanupOldClickLogs() {
        log.info(">>> [CRON JOB] Bắt đầu tiến trình dọn dẹp Click Logs rác...");

        try {
            LocalDateTime thresholdDate = LocalDateTime.now(VN_ZONE).minusDays(90);
            
            int deletedCount = clickLogRepository.deleteOldUnmappedClickLogs(thresholdDate);
            
            log.info(">>> [CRON JOB] Hoàn tất dọn dẹp. Đã xóa {} bản ghi rác trước ngày {}", deletedCount, thresholdDate);
        } catch (Exception e) {
            log.error(">>> [CRON JOB] Lỗi trong quá trình dọn dẹp Click Logs: {}", e.getMessage(), e);
        }
    }
}
