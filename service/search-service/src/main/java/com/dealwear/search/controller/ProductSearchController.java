package com.dealwear.search.controller;

import com.dealwear.search.model.ProductIndex;
import com.dealwear.search.entity.ProductFallback;
import com.dealwear.search.repository.ProductSearchRepository;
import com.dealwear.search.repository.ProductFallbackRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/api/search")
@RequiredArgsConstructor
public class ProductSearchController {

    private final ProductSearchRepository repository;
    private final ProductFallbackRepository fallbackRepository;

    @GetMapping("/products")
    public Page<ProductIndex> searchProducts(
            @RequestParam String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        try {
            return repository.findByNameContainingOrDescriptionContaining(query, query, PageRequest.of(page, size));
        } catch (Exception e) {
            log.warn("⚠️ Elasticsearch is down or connection timed out! Falling back to PostgreSQL DB for query: {}", query, e);
            Page<ProductFallback> fallbackPage = fallbackRepository.findByNameContainingIgnoreCaseOrDescriptionContainingIgnoreCase(query, query, PageRequest.of(page, size));
            List<ProductIndex> mappedContent = fallbackPage.getContent().stream()
                    .map(this::mapToProductIndex)
                    .toList();
            return new PageImpl<>(mappedContent, PageRequest.of(page, size), fallbackPage.getTotalElements());
        }
    }

    @GetMapping("/category/{category}")
    public List<ProductIndex> getByCategory(@PathVariable String category) {
        try {
            return repository.findByCategory(category);
        } catch (Exception e) {
            log.warn("⚠️ Elasticsearch is down or connection timed out! Falling back to PostgreSQL DB for category: {}", category, e);
            List<ProductFallback> fallbackList = fallbackRepository.findByCategoryIgnoreCase(category);
            return fallbackList.stream()
                    .map(this::mapToProductIndex)
                    .toList();
        }
    }

    // Standard CRUD for indexing (will be used by Kafka Consumer later)
    @PostMapping("/index")
    public com.dealwear.search.model.ProductIndex indexProduct(@RequestBody com.dealwear.search.dto.ProductIndexDTO dto) {
        com.dealwear.search.model.ProductIndex product = com.dealwear.search.model.ProductIndex.builder()
                .id(dto.getId())
                .name(dto.getName())
                .description(dto.getDescription())
                .price(dto.getPrice())
                .category(dto.getCategory())
                .imageUrl(dto.getImageUrl())
                .build();
        return repository.save(product);
    }

    @DeleteMapping("/{id}")
    public void deleteFromIndex(@PathVariable String id) {
        repository.deleteById(id);
    }

    private ProductIndex mapToProductIndex(ProductFallback fallback) {
        return ProductIndex.builder()
                .id(fallback.getId().toString())
                .name(fallback.getName())
                .description(fallback.getDescription())
                .price(fallback.getPrice())
                .category(fallback.getCategory())
                .brand(fallback.getBrand())
                .imageUrl(fallback.getImageUrl())
                .build();
    }
}
