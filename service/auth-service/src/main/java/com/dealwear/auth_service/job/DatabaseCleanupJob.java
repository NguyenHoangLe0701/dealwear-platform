package com.dealwear.auth_service.job;

import com.dealwear.auth_service.repository.RefreshTokenRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.Instant;

/**
 * PRODUCTION HARDENING: Tự động dọn dẹp dữ liệu rác trong Database.
 * Tránh việc bảng refresh_tokens phình to gây chậm truy vấn (Bottleneck).
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DatabaseCleanupJob {

    private final RefreshTokenRepository refreshTokenRepository;

    /**
     * Chạy vào 2:00 AM mỗi ngày.
     * Cron expression: "0 0 2 * * ?"
     */
    @Scheduled(cron = "0 0 2 * * ?")
    public void cleanupExpiredTokens() {
        log.info("[SCHEDULED TASK] Bắt đầu dọn dẹp Refresh Tokens hết hạn...");
        
        try {
            int deletedExpired = refreshTokenRepository.deleteAllExpired(Instant.now(java.time.Clock.systemUTC()));
            log.info("- Đã xóa {} token hết hạn.", deletedExpired);
            
            int deletedRevoked = refreshTokenRepository.deleteAllRevoked();
            log.info("- Đã xóa {} token bị vô hiệu hóa (revoked).", deletedRevoked);
            
            log.info("[SCHEDULED TASK] Hoàn tất dọn dẹp Database.");
        } catch (Exception e) {
            log.error("[SCHEDULED TASK] Lỗi khi dọn dẹp Database: ", e);
        }
    }
}
