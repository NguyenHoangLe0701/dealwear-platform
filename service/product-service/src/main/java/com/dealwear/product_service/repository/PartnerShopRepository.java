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

    @Query(value = "SELECT * FROM partner_shops WHERE " +
           "(:keyword IS NULL OR name ILIKE '%' || CAST(:keyword AS text) || '%' OR description ILIKE '%' || CAST(:keyword AS text) || '%') AND " +
           "(:category IS NULL OR category = CAST(:category AS text)) AND " +
           "(:status IS NULL OR status = CAST(:status AS text))", 
           nativeQuery = true)
    Page<PartnerShop> searchShops(@Param("keyword") String keyword, 
                                  @Param("category") String category, 
                                  @Param("status") String status, 
                                  Pageable pageable);
}
