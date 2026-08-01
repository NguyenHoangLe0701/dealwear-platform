package com.dealwear.product_service.repository;

import com.dealwear.product_service.entity.ProductCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductCategoryRepository extends JpaRepository<ProductCategory, Long> {

    /** Tất cả danh mục active, sắp xếp theo displayOrder */
    List<ProductCategory> findAllByIsActiveTrueOrderByDisplayOrderAsc();

    /** Tất cả danh mục (bao gồm cả ẩn), sắp xếp theo displayOrder */
    List<ProductCategory> findAllByOrderByDisplayOrderAsc();

    /** Tìm theo slug */
    Optional<ProductCategory> findBySlug(String slug);

    /** Kiểm tra slug tồn tại */
    boolean existsBySlug(String slug);

    /** Chỉ lấy root categories (không có cha) */
    List<ProductCategory> findByParentIsNullAndIsActiveTrueOrderByDisplayOrderAsc();

    /** Đếm số sản phẩm APPROVED / ACTIVE trong mỗi category (native query) */
    @Query(value = """
        SELECT pc.id, COUNT(DISTINCT sp.id) as product_count
        FROM product_schema.product_categories pc
        LEFT JOIN product_schema.shop_product_categories spc ON spc.category_id = pc.id
        LEFT JOIN product_schema.shop_products sp ON (
            (sp.id = spc.product_id OR LOWER(sp.category) = LOWER(pc.name) OR LOWER(sp.category) = LOWER(pc.slug))
            AND (UPPER(sp.status) = 'APPROVED' OR UPPER(sp.status) = 'ACTIVE')
        )
        GROUP BY pc.id
    """, nativeQuery = true)
    List<Object[]> countApprovedProductsByCategory();

    /** Lấy danh sách gán sản phẩm APPROVED / ACTIVE: product_id, category_id, sp.category */
    @Query(value = """
        SELECT sp.id as product_id, spc.category_id, sp.category
        FROM product_schema.shop_products sp
        LEFT JOIN product_schema.shop_product_categories spc ON spc.product_id = sp.id
        WHERE (UPPER(sp.status) = 'APPROVED' OR UPPER(sp.status) = 'ACTIVE')
    """, nativeQuery = true)
    List<Object[]> findApprovedProductCategoryAssignments();

    @Modifying
    @Query(value = "DELETE FROM product_schema.shop_product_categories WHERE category_id = :categoryId", nativeQuery = true)
    void deleteProductCategoryMappings(@Param("categoryId") Long categoryId);

    @Modifying
    @Query(value = "UPDATE product_schema.product_categories SET parent_id = NULL WHERE parent_id = :categoryId", nativeQuery = true)
    void unlinkChildCategories(@Param("categoryId") Long categoryId);
}
