package com.dealwear.product_service.service;

import com.dealwear.product_service.dto.PartnerShopRequest;
import com.dealwear.product_service.dto.PartnerShopResponse;
import com.dealwear.product_service.dto.PagedResponse;
import com.dealwear.product_service.dto.ShopProductRequest;
import com.dealwear.product_service.dto.ShopProductResponse;
import com.dealwear.product_service.entity.PartnerShop;
import com.dealwear.product_service.entity.ShopProduct;
import com.dealwear.product_service.exception.ResourceNotFoundException;
import com.dealwear.product_service.repository.PartnerShopRepository;
import com.dealwear.product_service.repository.ShopProductRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Caching;
import com.dealwear.common_lib.config.RedisConfig;

import java.time.LocalDateTime;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;


@Service
@Slf4j
@RequiredArgsConstructor
public class PartnerShopService {

    private final PartnerShopRepository partnerShopRepository;
    private final ShopProductRepository shopProductRepository;
    private final ObjectMapper objectMapper;

    private static final String SHOP_NOT_FOUND_MSG = "Không tìm thấy shop ID: ";
    private static final String PRODUCT_NOT_FOUND_MSG = "Không tìm thấy sản phẩm ID: ";

    // ==========================================
    // PARTNER SHOP METHODS
    // ==========================================

    @Transactional(readOnly = true)
    @Cacheable(value = RedisConfig.CACHE_HOT_PRODUCTS, 
               key = "'search:' + #keyword + ':' + #category + ':' + #status + ':' + #pageable.pageNumber")
    public PagedResponse<PartnerShopResponse> searchShops(String keyword, String category, String status, Pageable pageable) {
        Page<PartnerShopResponse> page = partnerShopRepository.searchShops(keyword, category, status, pageable)
                .map(this::mapToPartnerShopResponse);
        return PagedResponse.fromPage(page);
    }

    @Transactional(readOnly = true)
    @Cacheable(value = RedisConfig.CACHE_PRODUCT, key = "'slug:' + #slug")
    public PartnerShopResponse getShopBySlug(String slug) {
        PartnerShop shop = partnerShopRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy shop: " + slug));
        return mapToPartnerShopResponse(shop);
    }

    @Transactional(readOnly = true)
    @Cacheable(value = RedisConfig.CACHE_PRODUCT, key = "#id")
    public PartnerShopResponse getShopById(Long id) {
        PartnerShop shop = partnerShopRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(SHOP_NOT_FOUND_MSG + id));
        return mapToPartnerShopResponse(shop);
    }

    @Transactional
    @CacheEvict(value = RedisConfig.CACHE_HOT_PRODUCTS, allEntries = true)
    public PartnerShopResponse createShop(PartnerShopRequest request) {
        PartnerShop shop = new PartnerShop();
        updateShopFromRequest(shop, request);
        shop.setSlug(generateSlug(request.getName()));

        // Ensure unique slug
        if (partnerShopRepository.existsBySlug(shop.getSlug())) {
            shop.setSlug(shop.getSlug() + "-" + System.currentTimeMillis());
        }

        if (shop.getStatus() == null) shop.setStatus("ACTIVE");

        shop = partnerShopRepository.save(shop);
        return mapToPartnerShopResponse(shop);
    }

    @Transactional
    @Caching(evict = {
        @CacheEvict(value = RedisConfig.CACHE_PRODUCT, key = "#id"),
        @CacheEvict(value = RedisConfig.CACHE_PRODUCT, key = "'slug:' + #result.slug"),
        @CacheEvict(value = RedisConfig.CACHE_HOT_PRODUCTS, allEntries = true)
    })
    public PartnerShopResponse updateShop(Long id, PartnerShopRequest request) {
        PartnerShop shop = partnerShopRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(SHOP_NOT_FOUND_MSG + id));

        // Update slug if name changes
        if (!shop.getName().equals(request.getName())) {
            String newSlug = generateSlug(request.getName());
            if (partnerShopRepository.existsBySlug(newSlug) && !newSlug.equals(shop.getSlug())) {
                newSlug = newSlug + "-" + System.currentTimeMillis();
            }
            shop.setSlug(newSlug);
        }

        updateShopFromRequest(shop, request);
        if (request.getStatus() != null) {
            shop.setStatus(request.getStatus());
        }

        shop = partnerShopRepository.save(shop);
        return mapToPartnerShopResponse(shop);
    }

    @Transactional
    @Caching(evict = {
        @CacheEvict(value = RedisConfig.CACHE_PRODUCT, allEntries = true),
        @CacheEvict(value = RedisConfig.CACHE_HOT_PRODUCTS, allEntries = true)
    })
    public void deleteShop(Long id) {
        if (!partnerShopRepository.existsById(id)) {
            throw new ResourceNotFoundException(SHOP_NOT_FOUND_MSG + id);
        }
        partnerShopRepository.deleteById(id);
    }

    // ==========================================
    // SHOP PRODUCT METHODS
    // ==========================================

    @Transactional(readOnly = true)
    @Cacheable(value = RedisConfig.CACHE_PRODUCTS, 
               key = "'shop:' + #shopId + ':' + #keyword + ':' + #category + ':' + #status + ':' + #pageable.pageNumber")
    public PagedResponse<ShopProductResponse> searchShopProducts(Long shopId, String keyword, String category, String status, Pageable pageable) {
        if (!partnerShopRepository.existsById(shopId)) {
            throw new ResourceNotFoundException(SHOP_NOT_FOUND_MSG + shopId);
        }
        Page<ShopProductResponse> page = shopProductRepository.searchProductsByShop(shopId, keyword, category, status, pageable)
                .map(this::mapToShopProductResponse);
        return PagedResponse.fromPage(page);
    }

    @Transactional
    public ShopProductResponse addShopProduct(Long shopId, ShopProductRequest request) {
        PartnerShop shop = partnerShopRepository.findById(shopId)
                .orElseThrow(() -> new ResourceNotFoundException(SHOP_NOT_FOUND_MSG + shopId));

        ShopProduct product = new ShopProduct();
        updateProductFromRequest(product, request);
        
        if (request.getStatus() != null) {
            product.setStatus(request.getStatus().toUpperCase());
        } else {
            product.setStatus("APPROVED");
        }

        shop.addProduct(product);
        shop = partnerShopRepository.save(shop); // Cascade saves the product

        // Evict caches
        evictProductCaches(shopId);

        // Return the newly created product
        // Because of list ordering, the new product is likely the last one
        ShopProduct savedProduct = shop.getProducts().get(shop.getProducts().size() - 1);
        return mapToShopProductResponse(savedProduct);
    }

    @Transactional
    public ShopProductResponse updateShopProduct(Long shopId, Long productId, ShopProductRequest request) {
        ShopProduct product = shopProductRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException(PRODUCT_NOT_FOUND_MSG + productId));

        if (!product.getShop().getId().equals(shopId)) {
            throw new IllegalArgumentException("Sản phẩm không thuộc shop này");
        }

        updateProductFromRequest(product, request);
        if (request.getStatus() != null) {
            product.setStatus(request.getStatus());
        }

        product = shopProductRepository.save(product);
        evictProductCaches(shopId);
        return mapToShopProductResponse(product);
    }

    @Transactional
    public void deleteShopProduct(Long shopId, Long productId) {
        ShopProduct product = shopProductRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException(PRODUCT_NOT_FOUND_MSG + productId));

        if (!product.getShop().getId().equals(shopId)) {
            throw new IllegalArgumentException("Sản phẩm không thuộc shop này");
        }

        shopProductRepository.delete(product);
        evictProductCaches(shopId);
    }

    @Caching(evict = {
        @CacheEvict(value = RedisConfig.CACHE_PRODUCTS, allEntries = true),
        @CacheEvict(value = RedisConfig.CACHE_HOT_PRODUCTS, allEntries = true),
        @CacheEvict(value = RedisConfig.CACHE_PRODUCT, key = "#shopId")
    })
    public void evictProductCaches(Long shopId) {
        log.info("Evicting product caches for shop: {}", shopId);
    }

    // ==========================================
    // MAPPERS & UTILS
    // ==========================================

    private void updateShopFromRequest(PartnerShop shop, PartnerShopRequest request) {
        shop.setName(request.getName());
        shop.setDescription(request.getDescription());
        shop.setLogo(request.getLogo());
        shop.setCoverImage(request.getCoverImage());
        shop.setCategory(request.getCategory());
        shop.setContactPhone(request.getContactPhone());
        shop.setContactZalo(request.getContactZalo());
        shop.setContactMessenger(request.getContactMessenger());
        shop.setWebsite(request.getWebsite());
        shop.setAddress(request.getAddress());
        shop.setCommissionRate(request.getCommissionRate());
        shop.setDiscountCode(request.getDiscountCode());
        shop.setDiscountPercent(request.getDiscountPercent());
        shop.setFeatured(request.isFeatured());
    }

    private void updateProductFromRequest(ShopProduct product, ShopProductRequest request) {
        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setImageUrl(request.getImageUrl());
        product.setShopPrice(request.getShopPrice());
        product.setDealwearPrice(request.getDealwearPrice());
        product.setCategory(request.getCategory());
        
        try {
            product.setSizes(request.getSizes() != null ? objectMapper.writeValueAsString(request.getSizes()) : "[]");
            product.setColors(request.getColors() != null ? objectMapper.writeValueAsString(request.getColors()) : "[]");
            product.setGallery(request.getGallery() != null ? objectMapper.writeValueAsString(request.getGallery()) : "[]");
        } catch (JsonProcessingException e) {
            log.error("Error serializing sizes/colors/gallery", e);
            product.setSizes("[]");
            product.setColors("[]");
            product.setGallery("[]");
        }
    }

    private PartnerShopResponse mapToPartnerShopResponse(PartnerShop shop) {
        List<ShopProductResponse> productResponses = new ArrayList<>();
        if (shop.getProducts() != null) {
            productResponses = shop.getProducts().stream()
                    .map(this::mapToShopProductResponse)
                    .toList();
        }

        return PartnerShopResponse.builder()
                .id(shop.getId())
                .slug(shop.getSlug())
                .name(shop.getName())
                .description(shop.getDescription())
                .logo(shop.getLogo())
                .coverImage(shop.getCoverImage())
                .category(shop.getCategory())
                .contactPhone(shop.getContactPhone())
                .contactZalo(shop.getContactZalo())
                .contactMessenger(shop.getContactMessenger())
                .website(shop.getWebsite())
                .address(shop.getAddress())
                .commissionRate(shop.getCommissionRate())
                .discountCode(shop.getDiscountCode())
                .discountPercent(shop.getDiscountPercent())
                .featured(shop.isFeatured())
                .status(shop.getStatus())
                .productCount(productResponses.size())
                .products(productResponses)
                .createdAt(shop.getCreatedAt())
                .updatedAt(shop.getUpdatedAt())
                .build();
    }

    private ShopProductResponse mapToShopProductResponse(ShopProduct product) {
        List<String> sizesList = new ArrayList<>();
        List<String> colorsList = new ArrayList<>();
        List<String> galleryList = new ArrayList<>();
        
        try {
            if (product.getSizes() != null && !product.getSizes().isEmpty()) {
                sizesList = objectMapper.readValue(product.getSizes(), new TypeReference<List<String>>() {});
            }
            if (product.getColors() != null && !product.getColors().isEmpty()) {
                colorsList = objectMapper.readValue(product.getColors(), new TypeReference<List<String>>() {});
            }
            if (product.getGallery() != null && !product.getGallery().isEmpty()) {
                galleryList = objectMapper.readValue(product.getGallery(), new TypeReference<List<String>>() {});
            }
        } catch (JsonProcessingException e) {
            log.error("Error deserializing sizes/colors/gallery for product " + product.getId(), e);
        }

        return ShopProductResponse.builder()
                .id(product.getId())
                .shopId(product.getShop().getId())
                .name(product.getName())
                .description(product.getDescription())
                .imageUrl(product.getImageUrl())
                .gallery(galleryList)
                .shopPrice(product.getShopPrice())
                .dealwearPrice(product.getDealwearPrice())
                .category(product.getCategory())
                .sizes(sizesList)
                .colors(colorsList)
                .status(product.getStatus())
                .createdAt(product.getCreatedAt())
                .updatedAt(product.getUpdatedAt())
                .build();
    }

    private String generateSlug(String input) {
        if (input == null || input.isEmpty()) return "shop";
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
