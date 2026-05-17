package com.dealwear.affiliate_service.repository;

import com.dealwear.affiliate_service.entity.ShopeeWebhookLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ShopeeWebhookLogRepository extends JpaRepository<ShopeeWebhookLog, Long> {
    Optional<ShopeeWebhookLog> findByOrderSn(String orderSn);
    java.util.List<ShopeeWebhookLog> findByProcessStatus(String processStatus);
}
