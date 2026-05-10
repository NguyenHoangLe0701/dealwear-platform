package com.dealwear.product_service.repository;

import com.dealwear.product_service.entity.ShopProduct;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ShopProductRepository extends JpaRepository<ShopProduct, Long> {

    @Query("SELECT p FROM ShopProduct p WHERE p.shop.id = :shopId AND " +
           "(:keyword IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(p.description) LIKE LOWER(CONCAT('%', :keyword, '%'))) AND " +
           "(:category IS NULL OR p.category = :category) AND " +
           "(:status IS NULL OR p.status = :status)")
    Page<ShopProduct> searchProductsByShop(@Param("shopId") Long shopId,
                                           @Param("keyword") String keyword,
                                           @Param("category") String category,
                                           @Param("status") String status,
                                           Pageable pageable);

    /**
     * Moderation: tìm sản phẩm theo status (PENDING, APPROVED, REJECTED).
     */
    Page<ShopProduct> findByStatus(String status, Pageable pageable);

    /**
     * Moderation: đếm sản phẩm theo status (cho Dashboard widget).
     */
    long countByStatus(String status);
}
