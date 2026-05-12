package com.dealwear.affiliate_service.repository;

import com.dealwear.affiliate_service.entity.AffiliateProduct;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AffiliateProductRepository extends JpaRepository<AffiliateProduct, Long> {
    List<AffiliateProduct> findByStatus(String status);
}
