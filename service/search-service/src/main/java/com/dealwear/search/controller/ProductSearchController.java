package com.dealwear.search.controller;

import com.dealwear.search.model.ProductIndex;
import com.dealwear.search.repository.ProductSearchRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/search")
@RequiredArgsConstructor
public class ProductSearchController {

    private final ProductSearchRepository repository;

    @GetMapping("/products")
    public Page<ProductIndex> searchProducts(
            @RequestParam String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return repository.findByNameContainingOrDescriptionContaining(query, query, PageRequest.of(page, size));
    }

    @GetMapping("/category/{category}")
    public List<ProductIndex> getByCategory(@PathVariable String category) {
        return repository.findByCategory(category);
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
}
