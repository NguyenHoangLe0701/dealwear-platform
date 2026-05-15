package com.dealwear.affiliate_service.repository;

import com.dealwear.affiliate_service.entity.AffiliateClickLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public interface AffiliateClickLogRepository extends JpaRepository<AffiliateClickLog, Long> {
    
    @Query(value = "SELECT product_id as productId, COUNT(id) as clicks FROM affiliate_click_logs GROUP BY product_id ORDER BY clicks DESC LIMIT 5", nativeQuery = true)
    List<Map<String, Object>> findTopClickedProducts();
}
