package com.dealwear.product_service.controller;

import com.dealwear.common_lib.dto.ApiResponse;
import com.dealwear.product_service.service.FavoriteService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/v1/favorites")
@RequiredArgsConstructor
@Slf4j
public class FavoriteController {

    private final FavoriteService favoriteService;

    /**
     * Lấy danh sách ID sản phẩm yêu thích (nhẹ, dùng để sync).
     */
    @GetMapping("/ids")
    public ResponseEntity<ApiResponse<List<Long>>> getFavoriteIds(
            @RequestHeader(value = "X-User-Id", required = true) String userId) {
        log.info("GET /favorites/ids for user {}", userId);
        return ResponseEntity.ok(ApiResponse.<List<Long>>builder()
                .data(favoriteService.getFavoriteProductIds(userId))
                .build());
    }

    /**
     * Lấy chi tiết toàn bộ sản phẩm yêu thích (Full objects).
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getFavoritesDetail(
            @RequestHeader(value = "X-User-Id", required = true) String userId) {
        log.info("GET /favorites for user {}", userId);
        return ResponseEntity.ok(ApiResponse.<List<Map<String, Object>>>builder()
                .data(favoriteService.getFavoriteProductsDetail(userId))
                .build());
    }

    /**
     * Lấy sản phẩm gợi ý dựa trên sở thích (Dành cho UI Suggested Section).
     */
    @GetMapping("/suggestions")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getSuggestions(
            @RequestHeader(value = "X-User-Id", required = true) String userId,
            @RequestParam(defaultValue = "4") int limit) {
        log.info("GET /favorites/suggestions for user {} limit {}", userId, limit);
        return ResponseEntity.ok(ApiResponse.<List<Map<String, Object>>>builder()
                .data(favoriteService.getSuggestedProducts(userId, limit))
                .build());
    }

    /**
     * Toggle (Thêm/Xóa) một sản phẩm yêu thích.
     */
    @PostMapping("/{productId}")
    public ResponseEntity<ApiResponse<Boolean>> toggleFavorite(
            @RequestHeader(value = "X-User-Id", required = true) String userId,
            @PathVariable Long productId) {
        boolean isNowFavorited = favoriteService.toggleFavorite(userId, productId);
        return ResponseEntity.ok(ApiResponse.<Boolean>builder()
                .data(isNowFavorited)
                .message(isNowFavorited ? "Đã thêm vào danh sách yêu thích" : "Đã xóa khỏi danh sách yêu thích")
                .build());
    }

    /**
     * Gộp danh sách ID từ LocalStorage vào Database (Sync sau khi đăng nhập).
     */
    @PostMapping("/sync")
    public ResponseEntity<ApiResponse<String>> syncFavorites(
            @RequestHeader(value = "X-User-Id", required = true) String userId,
            @RequestBody List<Long> productIds) {
        if (productIds == null || productIds.isEmpty()) {
            return ResponseEntity.ok(ApiResponse.success("Không có sản phẩm nào để đồng bộ."));
        }
        if (productIds.size() > 200) {
            return ResponseEntity.badRequest().body(ApiResponse.<String>builder()
                    .message("Tối đa 200 sản phẩm mỗi lần đồng bộ")
                    .build());
        }
        log.info("POST /favorites/sync for user {}. Syncing {} items from LocalStorage", userId, productIds.size());
        int added = 0;
        for (Long productId : productIds) {
            boolean wasAdded = favoriteService.toggleFavorite(userId, productId);
            if (wasAdded) added++;
        }
        return ResponseEntity.ok(ApiResponse.success("Đồng bộ thành công " + added + " sản phẩm mới."));
    }

    /**
     * Xóa toàn bộ danh sách yêu thích.
     */
    @DeleteMapping
    public ResponseEntity<ApiResponse<String>> clearFavorites(
            @RequestHeader(value = "X-User-Id", required = true) String userId) {
        log.info("DELETE /favorites for user {}", userId);
        favoriteService.clearAllFavorites(userId);
        return ResponseEntity.ok(ApiResponse.success("Đã làm trống danh sách yêu thích"));
    }
}
