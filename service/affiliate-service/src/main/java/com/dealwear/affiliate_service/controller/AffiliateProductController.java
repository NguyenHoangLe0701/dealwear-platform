package com.dealwear.affiliate_service.controller;

import com.dealwear.affiliate_service.entity.AffiliateProduct;
import com.dealwear.affiliate_service.repository.AffiliateProductRepository;
import com.dealwear.common_lib.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@Slf4j
@RestController
@RequestMapping("/affiliates/products")
@RequiredArgsConstructor
public class AffiliateProductController {

    private final AffiliateProductRepository productRepository;

    /**
     * Public API: Lấy tất cả sản phẩm Affiliate đang hoạt động.
     */
    @GetMapping
    public ApiResponse<List<AffiliateProduct>> getAllProducts() {
        log.info("Fetching all affiliate products");
        return ApiResponse.success(productRepository.findAll());
    }

    /**
     * Admin API: Thêm sản phẩm.
     */
    @PostMapping
    public ApiResponse<AffiliateProduct> addProduct(@RequestBody AffiliateProduct product) {
        log.info("Admin adding affiliate product: {}", product.getName());
        return ApiResponse.success(productRepository.save(product));
    }

    /**
     * Admin API: Cập nhật sản phẩm.
     */
    @PutMapping("/{id}")
    public ApiResponse<AffiliateProduct> updateProduct(@PathVariable Long id, @RequestBody AffiliateProduct updates) {
        log.info("Admin updating affiliate product ID: {}", id);
        return productRepository.findById(id)
                .map(p -> {
                    p.setName(updates.getName());
                    p.setSku(updates.getSku());
                    p.setDescription(updates.getDescription());
                    p.setPrice(updates.getPrice());
                    p.setOriginalPrice(updates.getOriginalPrice());
                    p.setDiscount(updates.getDiscount());
                    p.setCommission(updates.getCommission());
                    p.setCategory(updates.getCategory());
                    p.setImageUrl(updates.getImageUrl());
                    p.setAffiliateLink(updates.getAffiliateLink());
                    p.setStatus(updates.getStatus());
                    return ApiResponse.success(productRepository.save(p));
                })
                .orElse(ApiResponse.error(404, "Product not found"));
    }

    /**
     * Admin API: Xóa sản phẩm.
     */
    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteProduct(@PathVariable Long id) {
        log.info("Admin deleting affiliate product ID: {}", id);
        productRepository.deleteById(id);
        return ApiResponse.success(null);
    }

    /**
     * Link Redirector: Bảo mật link Affiliate.
     */
    @GetMapping("/go/{id}")
    public ResponseEntity<Void> redirectToAffiliate(@PathVariable Long id) {
        return productRepository.findById(id)
                .map(p -> {
                    log.info("Redirecting to affiliate: {}", p.getName());
                    return ResponseEntity.status(HttpStatus.FOUND)
                            .location(URI.create(p.getAffiliateLink()))
                            .build();
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
