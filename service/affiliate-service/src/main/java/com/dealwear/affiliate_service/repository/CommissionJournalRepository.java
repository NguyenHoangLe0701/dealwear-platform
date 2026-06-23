package com.dealwear.affiliate_service.repository;

import com.dealwear.affiliate_service.entity.CommissionJournal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CommissionJournalRepository extends JpaRepository<CommissionJournal, Long> {
    List<CommissionJournal> findByOrderIdOrderByCreatedAtDesc(Long orderId);
}
