package com.dealwear.product_service.service;

import com.dealwear.product_service.entity.UserFavorite;
import com.dealwear.product_service.repository.UserFavoriteRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class FavoriteService {

    private final UserFavoriteRepository favoriteRepository;
    private final JdbcTemplate jdbcTemplate;

    /**
     * Trả về danh sách ID của các sản phẩm đã yêu thích (nhẹ, dùng cho Frontend sync).
     */
    public List<Long> getFavoriteProductIds(String userId) {
        return favoriteRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(UserFavorite::getProductId)
                .toList();
    }

    /**
     * Toggle (Thêm/Xóa) yêu thích.
     */
    @Transactional
    public boolean toggleFavorite(String userId, Long productId) {
        boolean exists = favoriteRepository.existsByUserIdAndProductId(userId, productId);
        if (exists) {
            favoriteRepository.deleteByUserIdAndProductId(userId, productId);
            log.info("User {} removed product {} from favorites", userId, productId);
            return false; // Trạng thái hiện tại: Đã xóa
        } else {
            UserFavorite favorite = UserFavorite.builder()
                    .userId(userId)
                    .productId(productId)
                    .build();
            favoriteRepository.save(favorite);
            log.info("User {} added product {} to favorites", userId, productId);
            return true; // Trạng thái hiện tại: Đã thêm
        }
    }

    @Transactional
    public void clearAllFavorites(String userId) {
        favoriteRepository.deleteAllByUserId(userId);
        log.info("User {} cleared all favorites", userId);
    }

    /**
     * Lấy danh sách sản phẩm đầy đủ từ bảng affiliate_products dựa trên danh sách ID đã lưu.
     */
    public List<Map<String, Object>> getFavoriteProductsDetail(String userId) {
        String sql = """
            SELECT ap.*
            FROM affiliate_products ap
            JOIN user_favorites uf ON ap.id = uf.product_id
            WHERE uf.user_id = ?
            ORDER BY uf.created_at DESC
            """;
        return jdbcTemplate.queryForList(sql, userId);
    }

    /**
     * Gợi ý sản phẩm dựa trên các category mà User đã yêu thích.
     */
    public List<Map<String, Object>> getSuggestedProducts(String userId, int limit) {
        // Lấy danh sách category
        List<String> categories = favoriteRepository.findFavoriteCategoriesByUserId(userId);
        
        if (categories.isEmpty()) {
            // Nếu chưa có favorite nào, trả về top sản phẩm có click nhiều nhất
            String sqlFallback = "SELECT * FROM affiliate_products WHERE status = 'active' ORDER BY click_count DESC LIMIT ?";
            return jdbcTemplate.queryForList(sqlFallback, limit);
        }

        String sql = """
            SELECT * FROM affiliate_products 
            WHERE status = 'active' 
              AND category IN (:categories)
              AND id NOT IN (SELECT product_id FROM user_favorites WHERE user_id = :userId)
            ORDER BY RANDOM()
            LIMIT :limit
            """;

        MapSqlParameterSource parameters = new MapSqlParameterSource();
        parameters.addValue("categories", categories);
        parameters.addValue("userId", userId);
        parameters.addValue("limit", limit);

        NamedParameterJdbcTemplate namedTemplate = new NamedParameterJdbcTemplate(jdbcTemplate);
        return namedTemplate.queryForList(sql, parameters);
    }
}
