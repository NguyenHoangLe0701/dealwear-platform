package com.dealwear.product_service.repository;

import com.dealwear.product_service.entity.ProductCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductCategoryRepository extends JpaRepository<ProductCategory, Long> {

    /** Tất cả danh mục active, sắp xếp theo displayOrder */
    List<ProductCategory> findAllByIsActiveTrueOrderByDisplayOrderAsc();

    /** Tìm theo slug */
    Optional<ProductCategory> findBySlug(String slug);

    /** Kiểm tra slug tồn tại */
    boolean existsBySlug(String slug);

    /** Chỉ lấy root categories (không có cha) */
    List<ProductCategory> findByParentIsNullAndIsActiveTrueOrderByDisplayOrderAsc();

    /** Đếm số sản phẩm APPROVED trong mỗi category (native query) */
    @Query(value = """
        SELECT pc.id, COUNT(spc.product_id) as product_count
        FROM product_schema.product_categories pc
        LEFT JOIN product_schema.shop_product_categories spc ON spc.category_id = pc.id
        LEFT JOIN product_schema.shop_products sp ON sp.id = spc.product_id AND sp.status = 'APPROVED'
        WHERE pc.is_active = TRUE
        GROUP BY pc.id
    """, nativeQuery = true)
    List<Object[]> countApprovedProductsByCategory();
}
