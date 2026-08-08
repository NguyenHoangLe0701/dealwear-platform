package com.dealwear.affiliate_service.repository;

import com.dealwear.affiliate_service.entity.AffiliateOrder;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Repository
public interface AffiliateOrderRepository extends JpaRepository<AffiliateOrder, Long> {
    Optional<AffiliateOrder> findByOrderSn(String orderSn);
    
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT o FROM AffiliateOrder o WHERE o.orderSn = :orderSn")
    Optional<AffiliateOrder> findByOrderSnForUpdate(@Param("orderSn") String orderSn);
    
    @Query("SELECT COALESCE(SUM(o.commission), 0) FROM AffiliateOrder o WHERE LOWER(o.status) IN ('completed', 'paid') AND (cast(:startDate as timestamp) IS NULL OR o.orderTime >= :startDate) AND (cast(:endDate as timestamp) IS NULL OR o.orderTime <= :endDate)")
    Double getTotalCompletedCommission(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

    @Query("SELECT COUNT(o) FROM AffiliateOrder o WHERE LOWER(o.status) NOT IN ('cancelled', 'hủy') AND (cast(:startDate as timestamp) IS NULL OR o.orderTime >= :startDate) AND (cast(:endDate as timestamp) IS NULL OR o.orderTime <= :endDate)")
    Long countConversionOrders(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

    @Query(value = "SELECT p.category as name, COALESCE(SUM(o.commission), 0) as value " +
                   "FROM affiliate_schema.affiliate_orders o " +
                   "JOIN affiliate_schema.affiliate_products p ON o.product_id = p.id " +
                   "WHERE LOWER(o.status) IN ('completed', 'paid') AND (CAST(:startDate AS timestamp) IS NULL OR o.order_time >= CAST(:startDate AS timestamp)) " +
                   "AND (CAST(:endDate AS timestamp) IS NULL OR o.order_time <= CAST(:endDate AS timestamp)) " +
                   "GROUP BY p.category", nativeQuery = true)
    List<Map<String, Object>> getSectorDistribution(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

    @Query(value = "SELECT TO_CHAR(order_time, 'YYYY-MM-DD') as date, COALESCE(SUM(order_value), 0) as revenue, COALESCE(SUM(commission), 0) as commission " +
                   "FROM affiliate_schema.affiliate_orders " +
                   "WHERE LOWER(status) IN ('completed', 'paid') AND (CAST(:startDate AS timestamp) IS NULL OR order_time >= CAST(:startDate AS timestamp)) " +
                   "AND (CAST(:endDate AS timestamp) IS NULL OR order_time <= CAST(:endDate AS timestamp)) " +
                   "GROUP BY TO_CHAR(order_time, 'YYYY-MM-DD') " +
                   "ORDER BY date ASC", nativeQuery = true)
    List<Map<String, Object>> getRevenueBetween(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
}
