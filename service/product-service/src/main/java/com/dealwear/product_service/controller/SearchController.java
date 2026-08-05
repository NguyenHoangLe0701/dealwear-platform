package com.dealwear.product_service.controller;

import com.dealwear.product_service.entity.Product;
import com.dealwear.product_service.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/v1/search")
@RequiredArgsConstructor
public class SearchController {

    private final ProductRepository repository;

    @GetMapping("/products")
    public Page<Product> searchProducts(
            @RequestParam String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        log.info("Searching products with query: {}", query);
        int safeSize = Math.clamp(size, 1, 100);
        return repository.findByNameContainingIgnoreCaseOrDescriptionContainingIgnoreCase(query, query, PageRequest.of(page, safeSize));
    }

    @GetMapping("/category/{category}")
    public List<Product> getByCategory(@PathVariable String category) {
        log.info("Fetching products by category: {}", category);
        return repository.findByCategory(category);
    }
}
