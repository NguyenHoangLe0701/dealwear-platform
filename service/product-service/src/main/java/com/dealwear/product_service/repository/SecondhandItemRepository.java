package com.dealwear.product_service.repository;

import com.dealwear.product_service.entity.SecondhandItem;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SecondhandItemRepository extends JpaRepository<SecondhandItem, String> {
    Page<SecondhandItem> findByStatusOrderByCreatedAtDesc(String status, Pageable pageable);
    long countByStatus(String status);
}
