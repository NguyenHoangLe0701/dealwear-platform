package com.dealwear.affiliate_service.repository;

import com.dealwear.affiliate_service.entity.AffiliateOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AffiliateOrderRepository extends JpaRepository<AffiliateOrder, Long> {
    Optional<AffiliateOrder> findByOrderSn(String orderSn);
}
