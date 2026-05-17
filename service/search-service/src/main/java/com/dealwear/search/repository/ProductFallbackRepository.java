package com.dealwear.search.repository;

import com.dealwear.search.entity.ProductFallback;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductFallbackRepository extends JpaRepository<ProductFallback, Long> {
    
    Page<ProductFallback> findByNameContainingIgnoreCaseOrDescriptionContainingIgnoreCase(String name, String description, Pageable pageable);
    
    List<ProductFallback> findByCategoryIgnoreCase(String category);
}
