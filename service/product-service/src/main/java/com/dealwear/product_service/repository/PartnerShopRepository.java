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

    @Query(value = """
        SELECT DISTINCT ps.* FROM product_schema.partner_shops ps
        LEFT JOIN product_schema.shop_products sp ON ps.id = sp.shop_id
        WHERE (:keyword IS NULL OR ps.name ILIKE '%' || CAST(:keyword AS text) || '%' OR ps.description ILIKE '%' || CAST(:keyword AS text) || '%')
        AND (
            :category IS NULL 
            OR ps.category = CAST(:category AS text)
            OR sp.category ILIKE '%' || CAST(:category AS text) || '%'
            OR (CAST(:category AS text) = 'Túi & Balo' AND (sp.category ILIKE '%Túi%' OR sp.category ILIKE '%Balo%'))
            OR (CAST(:category AS text) = 'Áo' AND sp.category ILIKE '%Áo%')
            OR (CAST(:category AS text) = 'Quần' AND sp.category ILIKE '%Quần%')
        )
        AND (
            :status IS NULL
            OR UPPER(CAST(:status AS text)) = 'ALL'
            OR UPPER(ps.status) = UPPER(CAST(:status AS text))
            OR (UPPER(CAST(:status AS text)) = 'ACTIVE' AND (ps.status IS NULL OR UPPER(ps.status) IN ('ACTIVE', 'APPROVED')))
        )
    """,
    countQuery = """
        SELECT COUNT(DISTINCT ps.id) FROM product_schema.partner_shops ps
        LEFT JOIN product_schema.shop_products sp ON ps.id = sp.shop_id
        WHERE (:keyword IS NULL OR ps.name ILIKE '%' || CAST(:keyword AS text) || '%' OR ps.description ILIKE '%' || CAST(:keyword AS text) || '%')
        AND (
            :category IS NULL 
            OR ps.category = CAST(:category AS text)
            OR sp.category ILIKE '%' || CAST(:category AS text) || '%'
            OR (CAST(:category AS text) = 'Túi & Balo' AND (sp.category ILIKE '%Túi%' OR sp.category ILIKE '%Balo%'))
            OR (CAST(:category AS text) = 'Áo' AND sp.category ILIKE '%Áo%')
            OR (CAST(:category AS text) = 'Quần' AND sp.category ILIKE '%Quần%')
        )
        AND (
            :status IS NULL
            OR UPPER(CAST(:status AS text)) = 'ALL'
            OR UPPER(ps.status) = UPPER(CAST(:status AS text))
            OR (UPPER(CAST(:status AS text)) = 'ACTIVE' AND (ps.status IS NULL OR UPPER(ps.status) IN ('ACTIVE', 'APPROVED')))
        )
    """,
    nativeQuery = true)
    Page<PartnerShop> searchShops(@Param("keyword") String keyword, 
                                  @Param("category") String category, 
                                  @Param("status") String status, 
                                  Pageable pageable);
}
