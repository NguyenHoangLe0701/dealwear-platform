package com.dealwear.product_service.repository;

import com.dealwear.product_service.entity.PartnerShop;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PartnerShopRepository extends JpaRepository<PartnerShop, Long> {

    Optional<PartnerShop> findBySlug(String slug);

    boolean existsBySlug(String slug);

    @Query("SELECT s FROM PartnerShop s WHERE " +
           "(:keyword IS NULL OR LOWER(s.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(s.description) LIKE LOWER(CONCAT('%', :keyword, '%'))) AND " +
           "(:category IS NULL OR s.category = :category) AND " +
           "(:status IS NULL OR s.status = :status)")
    Page<PartnerShop> searchShops(@Param("keyword") String keyword, 
                                  @Param("category") String category, 
                                  @Param("status") String status, 
                                  Pageable pageable);
}
