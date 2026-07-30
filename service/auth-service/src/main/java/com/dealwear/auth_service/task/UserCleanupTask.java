package com.dealwear.auth_service.task;

import com.dealwear.auth_service.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
@Slf4j
public class UserCleanupTask {

    private final UserRepository userRepository;

    @Scheduled(cron = "0 0 2 * * ?") // Chạy lúc 2h sáng mỗi ngày
    @Transactional
    public void cleanupDeletedUsers() {
        log.info(">>> [USER-SERVICE] Starting scheduled task: Cleanup soft-deleted users older than 60 days");
        LocalDateTime thresholdDate = LocalDateTime.now(java.time.ZoneId.systemDefault()).minusDays(60);
        userRepository.deleteByDeletedAtBefore(thresholdDate);
        log.info(">>> [USER-SERVICE] Completed scheduled task: Cleanup soft-deleted users");
    }
}
