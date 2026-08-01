package com.dealwear.affiliate_service.repository;

import com.dealwear.affiliate_service.entity.ShopeeWebhookLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ShopeeWebhookLogRepository extends JpaRepository<ShopeeWebhookLog, Long> {
    Optional<ShopeeWebhookLog> findByOrderSn(String orderSn);
    Optional<ShopeeWebhookLog> findByOrderSnAndEventType(String orderSn, String eventType);
    boolean existsByOrderSnAndEventType(String orderSn, String eventType);
    java.util.List<ShopeeWebhookLog> findByProcessStatus(String processStatus);
    
    @Query("SELECT l FROM ShopeeWebhookLog l WHERE l.processStatus = 'PENDING' OR (l.processStatus = 'FAILED' AND l.retryCount < 3)")
    java.util.List<ShopeeWebhookLog> findPendingAndRetryable();
}
