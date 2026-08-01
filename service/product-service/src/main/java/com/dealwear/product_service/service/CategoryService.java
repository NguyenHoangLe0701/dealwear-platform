package com.dealwear.product_service.service;

import com.dealwear.product_service.dto.CategoryRequest;
import com.dealwear.product_service.dto.CategoryResponse;
import com.dealwear.product_service.entity.ProductCategory;
import com.dealwear.product_service.exception.ResourceNotFoundException;
import com.dealwear.product_service.repository.ProductCategoryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import com.dealwear.common_lib.config.RedisConfig;
import org.springframework.cache.Cache;
import org.springframework.cache.CacheManager;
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
    private final CacheManager cacheManager;

    /**
     * Lấy danh sách PHẲNG tất cả danh mục active, kèm productCount.
     */
    @Transactional(readOnly = true)
    public List<CategoryResponse> getAllCategories() {
        List<ProductCategory> all = categoryRepository.findAllByOrderByDisplayOrderAsc();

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
        List<ProductCategory> all = categoryRepository.findAllByOrderByDisplayOrderAsc();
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
        evictCategoryCaches();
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
        evictCategoryCaches();
        return toResponse(category, 0L, true);
    }

    /**
     * Xóa vĩnh viễn danh mục khỏi Database (Hard delete).
     */
    @Transactional
    public void deleteCategory(Long id) {
        ProductCategory category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục ID: " + id));
        
        // 1. Gỡ liên kết danh mục con
        categoryRepository.unlinkChildCategories(id);

        // 2. Gỡ liên kết sản phẩm - danh mục
        categoryRepository.deleteProductCategoryMappings(id);

        // 3. Xóa vĩnh viễn khỏi database
        categoryRepository.delete(category);

        evictCategoryCaches();
        log.info("[CATEGORY] Hard-deleted permanently from database: {} ({})", category.getName(), id);
    }

    private void evictCategoryCaches() {
        try {
            if (cacheManager != null) {
                Cache hotCache = cacheManager.getCache(RedisConfig.CACHE_HOT_PRODUCTS);
                if (hotCache != null) hotCache.clear();
                Cache productsCache = cacheManager.getCache(RedisConfig.CACHE_PRODUCTS);
                if (productsCache != null) productsCache.clear();
                Cache productCache = cacheManager.getCache(RedisConfig.CACHE_PRODUCT);
                if (productCache != null) productCache.clear();
            }
        } catch (Exception e) {
            log.warn("[CATEGORY] Error evicting Redis caches: {}", e.getMessage());
        }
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
            List<ProductCategory> all = categoryRepository.findAllByOrderByDisplayOrderAsc();
            if (all.isEmpty()) return countMap;

            Map<Long, Set<Long>> familyIdMap = new HashMap<>();
            Map<Long, Set<String>> familyNameMap = new HashMap<>();
            initFamilyMaps(all, familyIdMap, familyNameMap);
            propagateHierarchy(all, familyIdMap, familyNameMap);

            List<Object[]> assignments = categoryRepository.findApprovedProductCategoryAssignments();
            Map<Long, Set<Long>> prodCatIdsMap = new HashMap<>();
            Map<Long, String> prodTextCatMap = new HashMap<>();
            parseAssignments(assignments, prodCatIdsMap, prodTextCatMap);

            Set<Long> allProdIds = new HashSet<>(prodCatIdsMap.keySet());
            allProdIds.addAll(prodTextCatMap.keySet());

            for (ProductCategory c : all) {
                long uniqueCount = countProductsForCategory(c, allProdIds, familyIdMap, familyNameMap, prodCatIdsMap, prodTextCatMap);
                countMap.put(c.getId(), uniqueCount);
            }
        } catch (Exception e) {
            log.warn("[CATEGORY] Could not load unique product counts: {}", e.getMessage(), e);
        }
        return countMap;
    }

    private void initFamilyMaps(List<ProductCategory> all, Map<Long, Set<Long>> familyIdMap, Map<Long, Set<String>> familyNameMap) {
        for (ProductCategory c : all) {
            familyIdMap.put(c.getId(), new HashSet<>(Collections.singletonList(c.getId())));
            Set<String> names = new HashSet<>();
            if (c.getName() != null) names.add(c.getName().toLowerCase());
            if (c.getSlug() != null) names.add(c.getSlug().toLowerCase());
            familyNameMap.put(c.getId(), names);
        }
    }

    private void propagateHierarchy(List<ProductCategory> all, Map<Long, Set<Long>> familyIdMap, Map<Long, Set<String>> familyNameMap) {
        Map<Long, ProductCategory> categoryById = all.stream().collect(Collectors.toMap(ProductCategory::getId, c -> c));
        for (ProductCategory c : all) {
            if (c.getParent() == null) continue;
            Long currentParentId = c.getParent().getId();
            while (currentParentId != null) {
                familyIdMap.computeIfAbsent(currentParentId, k -> new HashSet<>()).addAll(familyIdMap.get(c.getId()));
                familyNameMap.computeIfAbsent(currentParentId, k -> new HashSet<>()).addAll(familyNameMap.get(c.getId()));

                ProductCategory parentCat = categoryById.get(currentParentId);
                currentParentId = (parentCat != null && parentCat.getParent() != null) ? parentCat.getParent().getId() : null;
            }
        }
    }

    private void parseAssignments(List<Object[]> assignments, Map<Long, Set<Long>> prodCatIdsMap, Map<Long, String> prodTextCatMap) {
        for (Object[] row : assignments) {
            Long prodId = ((Number) row[0]).longValue();
            Long catId = row[1] != null ? ((Number) row[1]).longValue() : null;
            String textCat = row[2] != null ? row[2].toString().toLowerCase() : null;

            if (catId != null) {
                prodCatIdsMap.computeIfAbsent(prodId, k -> new HashSet<>()).add(catId);
            }
            if (textCat != null && !textCat.isBlank()) {
                prodTextCatMap.put(prodId, textCat);
            }
        }
    }

    private long countProductsForCategory(ProductCategory c, Set<Long> allProdIds, Map<Long, Set<Long>> familyIdMap,
                                          Map<Long, Set<String>> familyNameMap, Map<Long, Set<Long>> prodCatIdsMap,
                                          Map<Long, String> prodTextCatMap) {
        Set<Long> allowedCatIds = familyIdMap.getOrDefault(c.getId(), Collections.emptySet());
        Set<String> allowedNames = familyNameMap.getOrDefault(c.getId(), Collections.emptySet());

        long uniqueCount = 0;
        for (Long prodId : allProdIds) {
            Set<Long> assignedCatIds = prodCatIdsMap.get(prodId);
            String textCat = prodTextCatMap.get(prodId);

            boolean matchesId = assignedCatIds != null && assignedCatIds.stream().anyMatch(allowedCatIds::contains);
            boolean matchesText = textCat != null && Arrays.stream(textCat.split(","))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .anyMatch(allowedNames::contains);

            if (matchesId || matchesText) {
                uniqueCount++;
            }
        }
        return uniqueCount;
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
