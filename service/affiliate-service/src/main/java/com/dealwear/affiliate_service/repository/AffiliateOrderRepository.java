package com.dealwear.affiliate_service.repository;

import com.dealwear.affiliate_service.entity.AffiliateOrder;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.List;

@Repository
public interface AffiliateOrderRepository extends JpaRepository<AffiliateOrder, Long> {
    Optional<AffiliateOrder> findByOrderSn(String orderSn);
    
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT o FROM AffiliateOrder o WHERE o.orderSn = :orderSn")
    Optional<AffiliateOrder> findByOrderSnForUpdate(@Param("orderSn") String orderSn);
    
    @Query("SELECT COALESCE(SUM(o.commission), 0) FROM AffiliateOrder o WHERE o.status = 'COMPLETED' AND (:startDate IS NULL OR CAST(o.orderTime AS timestamp) >= :startDate)")
    Double getTotalCompletedCommission(@Param("startDate") java.time.LocalDateTime startDate);

    @Query("SELECT COUNT(o) FROM AffiliateOrder o WHERE o.status <> 'CANCELLED' AND (:startDate IS NULL OR CAST(o.orderTime AS timestamp) >= :startDate)")
    Long countConversionOrders(@Param("startDate") java.time.LocalDateTime startDate);

    @Query(value = "SELECT p.category as name, COALESCE(SUM(o.commission), 0) as value " +
                   "FROM affiliate_orders o " +
                   "JOIN affiliate_products p ON o.product_id = p.id " +
                   "WHERE o.status = 'COMPLETED' AND (CAST(:startDate AS timestamp) IS NULL OR o.order_time >= CAST(:startDate AS timestamp)) " +
                   "GROUP BY p.category " +
                   "ORDER BY value DESC", nativeQuery = true)
    List<java.util.Map<String, Object>> getSectorDistribution(@Param("startDate") java.time.LocalDateTime startDate);

    @Query(value = "SELECT TO_CHAR(order_time, 'YYYY-MM-DD') as date, COALESCE(SUM(commission), 0) as revenue " +
                   "FROM affiliate_orders " +
                   "WHERE status = 'COMPLETED' AND order_time >= CURRENT_DATE - INTERVAL '7 days' " +
                   "GROUP BY TO_CHAR(order_time, 'YYYY-MM-DD') " +
                   "ORDER BY date ASC", nativeQuery = true)
    List<java.util.Map<String, Object>> getRevenueLast7Days();
}
