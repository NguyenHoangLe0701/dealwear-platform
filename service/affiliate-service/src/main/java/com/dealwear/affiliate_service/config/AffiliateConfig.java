package com.dealwear.affiliate_service.config;

import org.springframework.cache.annotation.EnableCaching;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

import org.springframework.boot.autoconfigure.cache.RedisCacheManagerBuilderCustomizer;
import org.springframework.data.redis.cache.RedisCacheConfiguration;
import java.time.Duration;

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
        executor.setCorePoolSize(10);
        executor.setMaxPoolSize(30);
        executor.setQueueCapacity(500);
        executor.setThreadNamePrefix("click-track-");
        executor.setRejectedExecutionHandler(new java.util.concurrent.ThreadPoolExecutor.CallerRunsPolicy());
        executor.initialize();
        return executor;
    }

    /**
     * Cấu hình TTL cho các Cache cụ thể để tránh việc dữ liệu lưu vĩnh viễn
     * (Stale data problem).
     */
    @Bean
    public RedisCacheManagerBuilderCustomizer redisCacheManagerBuilderCustomizer() {
        return builder -> builder
                .withCacheConfiguration("affiliate_products",
                        RedisCacheConfiguration.defaultCacheConfig().entryTtl(Duration.ofMinutes(15)));
    }
}
