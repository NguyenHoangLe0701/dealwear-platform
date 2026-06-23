package com.dealwear.affiliate_service.repository;

import com.dealwear.affiliate_service.entity.WebhookEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface WebhookEventRepository extends JpaRepository<WebhookEvent, Long> {
    
    boolean existsByEventId(String eventId);
    
    Optional<WebhookEvent> findByEventId(String eventId);
    
    /**
     * Insert if not exists (PostgreSQL upsert alternative)
     * Returns 1 if inserted, 0 if already exists
     */
    @Modifying
    @Query(value = "INSERT INTO webhook_events (event_id, order_sn, received_at, created_at) " +
                   "VALUES (:eventId, :orderSn, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP) " +
                   "ON CONFLICT (event_id) DO NOTHING", nativeQuery = true)
    int insertIfNotExists(@Param("eventId") String eventId, @Param("orderSn") String orderSn);
}
