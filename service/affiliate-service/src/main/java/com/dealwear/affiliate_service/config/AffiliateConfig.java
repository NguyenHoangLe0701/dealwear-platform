package com.dealwear.affiliate_service.config;

import org.springframework.cache.annotation.EnableCaching;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

import java.util.concurrent.Executor;

@Configuration
@EnableScheduling
@EnableCaching
@EnableAsync
public class AffiliateConfig {

    /**
     * Thread pool riêng cho việc ghi Click Log bất đồng bộ.
     * Core = 2: Luôn sẵn 2 luồng chờ xử lý.
     * Max = 5: Tối đa 5 luồng khi traffic cao.
     * Queue = 500: Hàng đợi 500 task. Nếu đầy, task bị reject (có log).
     */
    @Bean(name = "clickTrackingExecutor")
    public Executor clickTrackingExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(2);
        executor.setMaxPoolSize(5);
        executor.setQueueCapacity(500);
        executor.setThreadNamePrefix("click-track-");
        executor.initialize();
        return executor;
    }
}
