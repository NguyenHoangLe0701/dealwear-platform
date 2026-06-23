package com.dealwear.affiliate_service.repository;

import com.dealwear.affiliate_service.entity.AffiliateOrder;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AffiliateOrderRepository extends JpaRepository<AffiliateOrder, Long> {
    Optional<AffiliateOrder> findByOrderSn(String orderSn);
    
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT o FROM AffiliateOrder o WHERE o.orderSn = :orderSn")
    Optional<AffiliateOrder> findByOrderSnForUpdate(@Param("orderSn") String orderSn);
    
    @Query("SELECT COALESCE(SUM(o.commission), 0) FROM AffiliateOrder o WHERE o.status = 'COMPLETED'")
    Double getTotalCompletedCommission();

    @Query("SELECT COUNT(o) FROM AffiliateOrder o WHERE o.status <> 'CANCELLED'")
    Long countConversionOrders();
}
