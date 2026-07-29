package com.dealwear.affiliate_service.repository;

import com.dealwear.affiliate_service.entity.AffiliateProduct;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AffiliateProductRepository extends JpaRepository<AffiliateProduct, Long> {
    List<AffiliateProduct> findByStatus(String status);
    long countByStatus(String status);

    /** Phân trang cho batch processing (Link Health Check) */
    Page<AffiliateProduct> findByStatus(String status, Pageable pageable);

    @Query("SELECT p FROM AffiliateProduct p WHERE " +
           "(cast(:keyword as text) IS NULL OR :keyword = '' OR LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
           "AND (cast(:categoryId as text) IS NULL OR :categoryId = '' OR p.category = :categoryId) " +
           "AND (cast(:status as text) IS NULL OR :status = '' OR p.status = :status)")
    Page<AffiliateProduct> searchProducts(@Param("keyword") String keyword, 
                                          @Param("categoryId") String categoryId, 
                                          @Param("status") String status, 
                                          Pageable pageable);

    /**
     * Atomic increment click_count trực tiếp trên DB.
     * Tránh Race Condition: Nếu 100 user click cùng lúc,
     * DB đảm bảo mỗi lần tăng đúng 1, không bị mất update.
     */
    @Modifying
    @Query(value = "UPDATE affiliate_schema.affiliate_products SET click_count = COALESCE(click_count, 0) + 1 WHERE id = :id", nativeQuery = true)
    void incrementClickCount(@Param("id") Long id);
}
