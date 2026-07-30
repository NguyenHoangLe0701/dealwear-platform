package com.dealwear.auth_service.scheduler;

import com.dealwear.auth_service.repository.RefreshTokenRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

/**
 * Task P3 — Scheduled job dọn dẹp Refresh Tokens hết hạn.
 *
 * Chạy mỗi đêm lúc 2:00 AM để tránh ảnh hưởng giờ cao điểm.
 * Xóa hàng loạt thay vì từng dòng (Batch DELETE) → tối ưu I/O.
 */
@Component
@Slf4j
@RequiredArgsConstructor
public class TokenCleanupScheduler {

    private final RefreshTokenRepository refreshTokenRepository;

    /**
     * Chạy mỗi ngày lúc 2:00 AM (cron: 0 0 2 * * *)
     */
    @Scheduled(cron = "0 0 2 * * *")
    @Transactional
    public void cleanupExpiredTokens() {
        log.info(">>> [TokenCleanup] Bắt đầu dọn dẹp refresh tokens hết hạn...");
        int deletedExpired = refreshTokenRepository.deleteAllExpired(Instant.now(java.time.Clock.systemUTC()));
        int deletedRevoked = refreshTokenRepository.deleteAllRevoked();
        log.info(">>> [TokenCleanup] Đã xóa {} tokens hết hạn, {} tokens đã bị revoke.", deletedExpired, deletedRevoked);
    }
}
