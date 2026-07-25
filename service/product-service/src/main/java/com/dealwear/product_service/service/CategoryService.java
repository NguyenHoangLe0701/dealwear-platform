package com.dealwear.product_service.service;

import com.dealwear.product_service.dto.CategoryRequest;
import com.dealwear.product_service.dto.CategoryResponse;
import com.dealwear.product_service.entity.ProductCategory;
import com.dealwear.product_service.exception.ResourceNotFoundException;
import com.dealwear.product_service.repository.ProductCategoryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.util.*;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/**
 * CategoryService — CRUD và build cây danh mục WooCommerce-style.
 */
@Service
@Slf4j
@RequiredArgsConstructor
public class CategoryService {

    private final ProductCategoryRepository categoryRepository;

    /**
     * Lấy danh sách PHẲNG tất cả danh mục active, kèm productCount.
     */
    @Transactional(readOnly = true)
    public List<CategoryResponse> getAllCategories() {
        List<ProductCategory> all = categoryRepository.findAllByIsActiveTrueOrderByDisplayOrderAsc();

        // Đếm số SP APPROVED theo categoryId
        Map<Long, Long> countMap = buildCountMap();

        return all.stream()
                .map(c -> toResponse(c, countMap.getOrDefault(c.getId(), 0L), false))
                .toList();
    }

    /**
     * Lấy CÂY danh mục phân cấp cha-con.
     * Chỉ trả về root categories, mỗi root chứa children list.
     */
    @Transactional(readOnly = true)
    public List<CategoryResponse> getCategoryTree() {
        List<ProductCategory> all = categoryRepository.findAllByIsActiveTrueOrderByDisplayOrderAsc();
        Map<Long, Long> countMap = buildCountMap();

        // Build map: id → response
        Map<Long, CategoryResponse> responseMap = new LinkedHashMap<>();
        for (ProductCategory c : all) {
            responseMap.put(c.getId(), toResponse(c, countMap.getOrDefault(c.getId(), 0L), true));
        }

        // Gán children vào cha
        List<CategoryResponse> roots = new ArrayList<>();
        for (ProductCategory c : all) {
            CategoryResponse resp = responseMap.get(c.getId());
            if (c.getParent() == null) {
                roots.add(resp);
            } else {
                CategoryResponse parentResp = responseMap.get(c.getParent().getId());
                if (parentResp != null) {
                    if (parentResp.getChildren() == null) {
                        parentResp.setChildren(new ArrayList<>());
                    }
                    parentResp.getChildren().add(resp);
                }
            }
        }
        return roots;
    }

    /**
     * Tạo danh mục mới.
     */
    @Transactional
    public CategoryResponse createCategory(CategoryRequest request) {
        ProductCategory category = new ProductCategory();
        fillFromRequest(category, request);

        // Auto-generate slug nếu không nhập
        if (category.getSlug() == null || category.getSlug().isBlank()) {
            category.setSlug(generateSlug(request.getName()));
        }
        // Đảm bảo slug unique
        if (categoryRepository.existsBySlug(category.getSlug())) {
            category.setSlug(category.getSlug() + "-" + System.currentTimeMillis());
        }

        category = categoryRepository.save(category);
        log.info("[CATEGORY] Created: {} ({})", category.getName(), category.getSlug());
        return toResponse(category, 0L, true);
    }

    /**
     * Cập nhật danh mục.
     */
    @Transactional
    public CategoryResponse updateCategory(Long id, CategoryRequest request) {
        ProductCategory category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục ID: " + id));

        // Cập nhật slug nếu tên thay đổi và không nhập slug mới
        if (!category.getName().equals(request.getName())
                && (request.getSlug() == null || request.getSlug().isBlank())) {
            String newSlug = generateSlug(request.getName());
            if (categoryRepository.existsBySlug(newSlug) && !newSlug.equals(category.getSlug())) {
                newSlug = newSlug + "-" + System.currentTimeMillis();
            }
            category.setSlug(newSlug);
        } else if (request.getSlug() != null && !request.getSlug().isBlank()) {
            category.setSlug(request.getSlug());
        }

        fillFromRequest(category, request);
        category = categoryRepository.save(category);
        return toResponse(category, 0L, true);
    }

    /**
     * Xóa danh mục (soft delete — set isActive = false).
     */
    @Transactional
    public void deleteCategory(Long id) {
        ProductCategory category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục ID: " + id));
        category.setActive(false);
        categoryRepository.save(category);
        log.info("[CATEGORY] Soft-deleted: {} ({})", category.getName(), id);
    }

    // ──────────────────────── Helpers ────────────────────────

    private void fillFromRequest(ProductCategory category, CategoryRequest request) {
        category.setName(request.getName());
        if (request.getSlug() != null && !request.getSlug().isBlank()) {
            category.setSlug(request.getSlug());
        }
        category.setDescription(request.getDescription());
        category.setImageUrl(request.getImageUrl());
        category.setDisplayOrder(request.getDisplayOrder());
        category.setActive(request.isActive());

        // Gán danh mục cha
        if (request.getParentId() != null) {
            categoryRepository.findById(request.getParentId())
                    .ifPresent(category::setParent);
        } else {
            category.setParent(null);
        }
    }

    private Map<Long, Long> buildCountMap() {
        Map<Long, Long> countMap = new HashMap<>();
        try {
            List<Object[]> rows = categoryRepository.countApprovedProductsByCategory();
            for (Object[] row : rows) {
                Long catId = ((Number) row[0]).longValue();
                Long count = ((Number) row[1]).longValue();
                countMap.put(catId, count);
            }
        } catch (Exception e) {
            log.warn("[CATEGORY] Could not load product counts: {}", e.getMessage());
        }
        return countMap;
    }

    private CategoryResponse toResponse(ProductCategory c, long productCount, boolean includeChildren) {
        return CategoryResponse.builder()
                .id(c.getId())
                .name(c.getName())
                .slug(c.getSlug())
                .description(c.getDescription())
                .imageUrl(c.getImageUrl())
                .parentId(c.getParent() != null ? c.getParent().getId() : null)
                .parentName(c.getParent() != null ? c.getParent().getName() : null)
                .displayOrder(c.getDisplayOrder())
                .isActive(c.isActive())
                .productCount(productCount)
                .children(includeChildren ? new ArrayList<>() : null)
                .createdAt(c.getCreatedAt())
                .updatedAt(c.getUpdatedAt())
                .build();
    }

    private String generateSlug(String input) {
        if (input == null || input.isEmpty()) return "category";
        String noWhitespace = input.trim().replaceAll("\\s+", "-");
        String normalized = Normalizer.normalize(noWhitespace, Normalizer.Form.NFD);
        return Pattern.compile("\\p{InCombiningDiacriticalMarks}+").matcher(normalized)
                .replaceAll("")
                .replaceAll("[đĐ]", "d")
                .replaceAll("[^a-zA-Z0-9-]", "")
                .replaceAll("-+", "-")
                .toLowerCase();
    }
}
