package com.dealwear.product_service.controller;

import com.dealwear.product_service.entity.Product;
import com.dealwear.product_service.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@Slf4j
@RestController
@RequestMapping("/v1/products/public")
@RequiredArgsConstructor
public class PublicProductController {

    private final ProductRepository productRepository;

    @GetMapping
    public ResponseEntity<Page<Product>> getPublicProducts(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "24") int size,
            @RequestParam(defaultValue = "createdAt,desc") String sort) {
        
        String[] sortParams = sort.split(",");
        Sort.Direction direction = sortParams.length > 1 && sortParams[1].equalsIgnoreCase("asc") ? Sort.Direction.ASC : Sort.Direction.DESC;
        String property = sortParams[0];
        
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, property));
        
        Specification<Product> spec = (root, query, cb) -> {
            var predicate = cb.conjunction();
            if (keyword != null && !keyword.trim().isEmpty()) {
                String pattern = "%" + keyword.trim().toLowerCase() + "%";
                var nameLike = cb.like(cb.lower(root.get("name")), pattern);
                var descLike = cb.like(cb.lower(root.get("description")), pattern);
                var brandLike = cb.like(cb.lower(root.get("brand")), pattern);
                predicate = cb.and(predicate, cb.or(nameLike, descLike, brandLike));
            }
            if (category != null && !category.trim().isEmpty() && !"Tất cả".equalsIgnoreCase(category)) {
                predicate = cb.and(predicate, cb.equal(cb.lower(root.get("category")), category.trim().toLowerCase()));
            }
            return predicate;
        };

        Page<Product> products = productRepository.findAll(spec, pageable);
        return ResponseEntity.ok(products);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable Long id) {
        return productRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/bulk")
    public ResponseEntity<List<Product>> getProductsByIds(@RequestParam List<Long> ids) {
        if (ids == null || ids.isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        List<Product> products = productRepository.findAllById(ids);
        return ResponseEntity.ok(products);
    }
}
