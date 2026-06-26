package com.dealwear.product_service.repository;

import com.dealwear.product_service.entity.UserFavorite;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserFavoriteRepository extends JpaRepository<UserFavorite, Long> {

    List<UserFavorite> findByUserIdOrderByCreatedAtDesc(String userId);

    boolean existsByUserIdAndProductId(String userId, Long productId);

    @Modifying
    @Query("DELETE FROM UserFavorite uf WHERE uf.userId = :userId AND uf.productId = :productId")
    void deleteByUserIdAndProductId(@Param("userId") String userId, @Param("productId") Long productId);

    @Modifying
    @Query("DELETE FROM UserFavorite uf WHERE uf.userId = :userId")
    void deleteAllByUserId(@Param("userId") String userId);

    /**
     * Lấy danh sách các category mà User đang yêu thích (để gợi ý sản phẩm liên quan).
     * JOIN với bảng affiliate_products để lấy category.
     */
    @Query(value = """
        SELECT DISTINCT ap.category 
        FROM user_favorites uf
        JOIN affiliate_products ap ON uf.product_id = ap.id
        WHERE uf.user_id = :userId AND ap.category IS NOT NULL
        """, nativeQuery = true)
    List<String> findFavoriteCategoriesByUserId(@Param("userId") String userId);
}
