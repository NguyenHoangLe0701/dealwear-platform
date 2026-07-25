package com.dealwear.affiliate_service.repository;

import com.dealwear.affiliate_service.entity.AffiliateApplication;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AffiliateApplicationRepository extends JpaRepository<AffiliateApplication, Long> {
    
    Optional<AffiliateApplication> findByUserId(Long userId);
    
    Page<AffiliateApplication> findByStatus(String status, Pageable pageable);
}
