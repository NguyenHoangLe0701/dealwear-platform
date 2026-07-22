package com.dealwear.common_lib.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.redisson.api.RLock;
import org.redisson.api.RedissonClient;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.Optional;
import java.util.concurrent.TimeUnit;
import java.util.function.Supplier;

/**
 * BaseRedisService — Lớp dịch vụ cơ sở cung cấp các thao tác Redis an toàn (Resilience).
 * 
 * Các tính năng chính:
 * 1. Tự động xử lý ngoại lệ Deserialization (nếu dữ liệu rác/lỗi format).
 * 2. Cơ chế Cache-Aside pattern (get or fetch từ DB).
 * 3. Log cảnh báo chi tiết khi gặp sự cố.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class BaseRedisService {

    private final RedisTemplate<String, Object> redisTemplate;
    private final RedissonClient redissonClient;

    /**
     * Thực hiện logic bên trong một Distributed Lock (Redisson)
     * 
     * @param lockKey Tên lock (prefix dw:lock: sẽ được tự động thêm)
     * @param waitTime Thời gian chờ tối đa để lấy lock
     * @param leaseTime Thời gian giữ lock tối đa trước khi tự động giải phóng
     * @param action Logic cần thực hiện
     */
    public <T> T executeWithLock(String lockKey, long waitTime, long leaseTime, Supplier<T> action) {
        String fullLockKey = "dw:lock:" + lockKey;
        RLock lock = redissonClient.getLock(fullLockKey);
        try {
            boolean isLocked = lock.tryLock(waitTime, leaseTime, TimeUnit.SECONDS);
            if (isLocked) {
                log.debug(">>> [REDIS-LOCK] Acquired lock: {}", fullLockKey);
                return action.get();
            } else {
                log.warn(">>> [REDIS-LOCK] Could not acquire lock: {}. Timeout reached.", fullLockKey);
                throw new IllegalStateException("Could not acquire distributed lock for " + fullLockKey);
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Lock acquisition interrupted", e);
        } finally {
            if (lock.isHeldByCurrentThread()) {
                lock.unlock();
                log.debug(">>> [REDIS-LOCK] Released lock: {}", fullLockKey);
            }
        }
    }

    /**
     * Lưu dữ liệu vào Redis an toàn
     */
    public void set(String key, Object value, Duration timeout) {
        try {
            redisTemplate.opsForValue().set(key, value, timeout);
        } catch (Exception e) {
            log.error(">>> [REDIS-ERROR] Failed to set key: {}. Error: {}", key, e.getMessage());
        }
    }

    /**
     * Lấy dữ liệu từ Redis với cơ chế bảo vệ Deserialization
     */
    public <T> Optional<T> get(String key, Class<T> clazz) {
        try {
            Object value = redisTemplate.opsForValue().get(key);
            if (value == null) {
                return Optional.empty();
            }
            return Optional.of(clazz.cast(value));
        } catch (Exception e) {
            // Đây là nơi xử lý lỗi MismatchedInputException (lỗi vừa gặp)
            log.warn(">>> [REDIS-RESILIENCE] Corrupted data found for key: {}. Deleting it. Error: {}", key, e.getMessage());
            delete(key); // Xóa dữ liệu lỗi để lần sau fetch lại sạch sẽ
            return Optional.empty();
        }
    }

    /**
     * Cache-Aside Pattern: Thử lấy từ Redis, nếu không có thì gọi Supplier (DB) và lưu lại.
     */
    public <T> T getOrFetch(String key, Class<T> clazz, Supplier<T> dbSupplier, Duration timeout) {
        return get(key, clazz).orElseGet(() -> {
            log.debug(">>> [REDIS-MISS] Cache miss for key: {}. Fetching from DB...", key);
            T dbValue = dbSupplier.get();
            if (dbValue != null) {
                set(key, dbValue, timeout);
            }
            return dbValue;
        });
    }

    /**
     * Xóa Key
     */
    public void delete(String key) {
        try {
            redisTemplate.delete(key);
        } catch (Exception e) {
            log.error(">>> [REDIS-ERROR] Failed to delete key: {}. Error: {}", key, e.getMessage());
        }
    }

    /**
     * Kiểm tra Key tồn tại
     */
    public boolean hasKey(String key) {
        try {
            return Boolean.TRUE.equals(redisTemplate.hasKey(key));
        } catch (Exception e) {
            return false;
        }
    }
}
