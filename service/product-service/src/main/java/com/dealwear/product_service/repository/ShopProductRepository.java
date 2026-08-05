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

    @Query(value = """
        SELECT DISTINCT sp.* 
        FROM product_schema.shop_products sp
        LEFT JOIN product_schema.shop_product_categories spc ON spc.product_id = sp.id
        LEFT JOIN product_schema.product_categories pc ON pc.id = spc.category_id
        WHERE sp.shop_id = :shopId 
        AND (
            :status IS NULL 
            OR UPPER(CAST(:status AS text)) = 'ALL'
            OR UPPER(sp.status) = UPPER(CAST(:status AS text))
            OR (UPPER(CAST(:status AS text)) = 'APPROVED' AND UPPER(sp.status) = 'ACTIVE')
        )
        AND (:keyword IS NULL OR sp.name ILIKE '%' || CAST(:keyword AS text) || '%' OR sp.description ILIKE '%' || CAST(:keyword AS text) || '%')
        AND (
            :category IS NULL 
            OR sp.category ILIKE '%' || CAST(:category AS text) || '%'
            OR pc.name ILIKE '%' || CAST(:category AS text) || '%'
            OR pc.slug ILIKE '%' || CAST(:category AS text) || '%'
        )
        ORDER BY sp.created_at DESC, sp.id DESC
    """,
    countQuery = """
        SELECT COUNT(DISTINCT sp.id)
        FROM product_schema.shop_products sp
        LEFT JOIN product_schema.shop_product_categories spc ON spc.product_id = sp.id
        LEFT JOIN product_schema.product_categories pc ON pc.id = spc.category_id
        WHERE sp.shop_id = :shopId 
        AND (
            :status IS NULL 
            OR UPPER(CAST(:status AS text)) = 'ALL'
            OR UPPER(sp.status) = UPPER(CAST(:status AS text))
            OR (UPPER(CAST(:status AS text)) = 'APPROVED' AND UPPER(sp.status) = 'ACTIVE')
        )
        AND (:keyword IS NULL OR sp.name ILIKE '%' || CAST(:keyword AS text) || '%' OR sp.description ILIKE '%' || CAST(:keyword AS text) || '%')
        AND (
            :category IS NULL 
            OR sp.category ILIKE '%' || CAST(:category AS text) || '%'
            OR pc.name ILIKE '%' || CAST(:category AS text) || '%'
            OR pc.slug ILIKE '%' || CAST(:category AS text) || '%'
        )
    """,
    nativeQuery = true)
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

    /**
     * Public: tìm sản phẩm đã APPROVED, có filter keyword + categorySlug.
     * Sản phẩm featured lên đầu, sau đó sắp theo displayOrder rồi mới đến createdAt.
     */
    @Query(value = """
        SELECT DISTINCT sp.*
        FROM product_schema.shop_products sp
        LEFT JOIN product_schema.shop_product_categories spc ON spc.product_id = sp.id
        LEFT JOIN product_schema.product_categories pc ON pc.id = spc.category_id
        WHERE UPPER(sp.status) IN ('APPROVED', 'ACTIVE')
        AND (:keyword IS NULL OR sp.name ILIKE '%' || :keyword || '%')
        AND (:categorySlug IS NULL OR pc.slug = :categorySlug)
        ORDER BY sp.featured DESC, sp.display_order ASC, sp.created_at DESC
    """, nativeQuery = true)
    Page<ShopProduct> searchPublicProducts(
            @Param("keyword") String keyword,
            @Param("categorySlug") String categorySlug,
            Pageable pageable);
}
