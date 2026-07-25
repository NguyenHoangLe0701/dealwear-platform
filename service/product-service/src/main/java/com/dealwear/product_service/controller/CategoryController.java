package com.dealwear.product_service.controller;

import com.dealwear.product_service.dto.CategoryRequest;
import com.dealwear.product_service.dto.CategoryResponse;
import com.dealwear.product_service.service.CategoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * CategoryController — API quản lý danh mục sản phẩm.
 *
 * Public endpoints:
 *   GET /v1/products/categories        — danh sách phẳng (có productCount)
 *   GET /v1/products/categories/tree   — cây phân cấp cha-con
 *
 * Admin endpoints (yêu cầu X-User-Role: ADMIN từ Gateway):
 *   POST   /v1/products/admin/categories       — tạo mới
 *   PUT    /v1/products/admin/categories/{id}  — cập nhật
 *   DELETE /v1/products/admin/categories/{id}  — xóa (soft)
 */
@Slf4j
@RestController
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    // ============================================================
    // PUBLIC ENDPOINTS
    // ============================================================

    @GetMapping("/v1/products/categories")
    public ResponseEntity<List<CategoryResponse>> getAllCategories() {
        return ResponseEntity.ok(categoryService.getAllCategories());
    }

    @GetMapping("/v1/products/categories/tree")
    public ResponseEntity<List<CategoryResponse>> getCategoryTree() {
        return ResponseEntity.ok(categoryService.getCategoryTree());
    }

    // ============================================================
    // ADMIN ENDPOINTS
    // ============================================================

    @PostMapping("/v1/products/admin/categories")
    public ResponseEntity<CategoryResponse> createCategory(
            @Valid @RequestBody CategoryRequest request) {
        log.info("[ADMIN] POST /categories — name: {}", request.getName());
        return new ResponseEntity<>(categoryService.createCategory(request), HttpStatus.CREATED);
    }

    @PutMapping("/v1/products/admin/categories/{id}")
    public ResponseEntity<CategoryResponse> updateCategory(
            @PathVariable Long id,
            @Valid @RequestBody CategoryRequest request) {
        log.info("[ADMIN] PUT /categories/{}", id);
        return ResponseEntity.ok(categoryService.updateCategory(id, request));
    }

    @DeleteMapping("/v1/products/admin/categories/{id}")
    public ResponseEntity<Void> deleteCategory(@PathVariable Long id) {
        log.info("[ADMIN] DELETE /categories/{}", id);
        categoryService.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }
}
