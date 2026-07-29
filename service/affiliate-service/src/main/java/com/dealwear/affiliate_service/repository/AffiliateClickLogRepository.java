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
    
    @Query(value = "SELECT product_id as productId, COUNT(id) as clicks FROM affiliate_schema.affiliate_click_logs GROUP BY product_id ORDER BY clicks DESC LIMIT 5", nativeQuery = true)
    List<Map<String, Object>> findTopClickedProducts();

    @Query("SELECT COUNT(c) FROM AffiliateClickLog c WHERE (cast(:startDate as timestamp) IS NULL OR c.clickedAt >= :startDate) AND (cast(:endDate as timestamp) IS NULL OR c.clickedAt <= :endDate)")
    long count(@Param("startDate") java.time.LocalDateTime startDate, @Param("endDate") java.time.LocalDateTime endDate);

    @Query(value = "SELECT TO_CHAR(clicked_at, 'YYYY-MM-DD') as date, COUNT(id) as clicks " +
                   "FROM affiliate_schema.affiliate_click_logs " +
                   "WHERE (CAST(:startDate AS timestamp) IS NULL OR clicked_at >= CAST(:startDate AS timestamp)) " +
                   "AND (CAST(:endDate AS timestamp) IS NULL OR clicked_at <= CAST(:endDate AS timestamp)) " +
                   "GROUP BY TO_CHAR(clicked_at, 'YYYY-MM-DD') " +
                   "ORDER BY date ASC", nativeQuery = true)
    List<Map<String, Object>> getClicksBetween(@Param("startDate") java.time.LocalDateTime startDate, @Param("endDate") java.time.LocalDateTime endDate);

    @Query(value = "SELECT " +
                   "  COALESCE(c.utm_campaign, 'Khác') as name, " +
                   "  COALESCE(c.utm_source, 'Trực tiếp') as type, " +
                   "  COUNT(c.id) as clicks, " +
                   "  COUNT(o.id) as conversions, " +
                   "  COALESCE(SUM(o.commission), 0) as commission " +
                   "FROM affiliate_schema.affiliate_click_logs c " +
                   "LEFT JOIN affiliate_schema.affiliate_orders o ON c.id = o.click_id AND o.status = 'COMPLETED' " +
                   "WHERE (CAST(:startDate AS timestamp) IS NULL OR c.clicked_at >= CAST(:startDate AS timestamp)) " +
                   "AND (CAST(:endDate AS timestamp) IS NULL OR c.clicked_at <= CAST(:endDate AS timestamp)) " +
                   "GROUP BY c.utm_campaign, c.utm_source " +
                   "ORDER BY clicks DESC", nativeQuery = true)
    List<Map<String, Object>> getCampaignPerformance(@Param("startDate") java.time.LocalDateTime startDate, @Param("endDate") java.time.LocalDateTime endDate);

    @Query(value = "SELECT " +
                   "  c.utm_campaign as campaignId, " +
                   "  COUNT(c.id) as clicks, " +
                   "  COUNT(o.id) as conversions, " +
                   "  COALESCE(SUM(o.order_value), 0) as revenue, " +
                   "  COALESCE(SUM(o.commission), 0) as commission " +
                   "FROM affiliate_schema.affiliate_click_logs c " +
                   "LEFT JOIN affiliate_schema.affiliate_orders o ON c.id = o.click_id AND (o.status = 'COMPLETED' OR o.status = 'PAID') " +
                   "WHERE c.utm_campaign IN :campaignIds " +
                   "GROUP BY c.utm_campaign", nativeQuery = true)
    List<Map<String, Object>> getStatsByCampaignIds(@Param("campaignIds") List<String> campaignIds);

    java.util.Optional<AffiliateClickLog> findByTrackingId(String trackingId);

    @Modifying
    @Query(value = "DELETE FROM affiliate_schema.affiliate_click_logs " +
                   "WHERE clicked_at < :thresholdDate " +
                   "AND id NOT IN (SELECT click_id FROM affiliate_schema.affiliate_orders WHERE click_id IS NOT NULL)", 
           nativeQuery = true)
    int deleteOldUnmappedClickLogs(@Param("thresholdDate") LocalDateTime thresholdDate);
}
