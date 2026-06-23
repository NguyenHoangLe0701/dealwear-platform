package com.dealwear.affiliate_service.repository;

import com.dealwear.affiliate_service.entity.AffiliateClickLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;

import java.util.List;
import java.util.Map;

@Repository
public interface AffiliateClickLogRepository extends JpaRepository<AffiliateClickLog, Long> {
    
    @Query(value = "SELECT product_id as productId, COUNT(id) as clicks FROM affiliate_click_logs GROUP BY product_id ORDER BY clicks DESC LIMIT 5", nativeQuery = true)
    List<Map<String, Object>> findTopClickedProducts();

    java.util.Optional<AffiliateClickLog> findByTrackingId(String trackingId);

    @Modifying
    @Query(value = "DELETE FROM affiliate_click_logs " +
                   "WHERE clicked_at < :thresholdDate " +
                   "AND id NOT IN (SELECT click_id FROM affiliate_orders WHERE click_id IS NOT NULL)", 
           nativeQuery = true)
    int deleteOldUnmappedClickLogs(@Param("thresholdDate") LocalDateTime thresholdDate);
}
