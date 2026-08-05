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

import com.dealwear.product_service.dto.AiProductSyncRequest;

import org.springframework.cache.CacheManager;
import org.springframework.cache.Cache;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;


@Service
@Slf4j
@RequiredArgsConstructor
public class PartnerShopService {

    private final PartnerShopRepository partnerShopRepository;
    private final ShopProductRepository shopProductRepository;
    private final ObjectMapper objectMapper;
    private final CacheManager cacheManager;

    private static final String SHOP_NOT_FOUND_MSG = "Không tìm thấy shop ID: ";
    private static final String PRODUCT_NOT_FOUND_MSG = "Không tìm thấy sản phẩm ID: ";

    @jakarta.annotation.PostConstruct
    public void clearHotCachesOnStartup() {
        try {
            Cache hotCache = cacheManager.getCache(RedisConfig.CACHE_HOT_PRODUCTS);
            if (hotCache != null) hotCache.clear();
            Cache prodCache = cacheManager.getCache(RedisConfig.CACHE_PRODUCTS);
            if (prodCache != null) prodCache.clear();
            log.info("[CACHE] Cleared hot products and shop caches on startup");
        } catch (Exception e) {
            log.warn("[CACHE] Failed to clear caches on startup: {}", e.getMessage());
        }
    }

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
    public ShopProductResponse syncAiProduct(Long shopId, AiProductSyncRequest request) {
        PartnerShop shop = partnerShopRepository.findById(shopId)
                .orElseThrow(() -> new ResourceNotFoundException(SHOP_NOT_FOUND_MSG + shopId));

        Map<String, Object> aiData = request.getAiData() != null ? request.getAiData() : Map.of();

        ShopProduct product = new ShopProduct();
        product.setShop(shop);
        product.setName(aiData.get("name") != null ? aiData.get("name").toString() : "Sản phẩm AI " + System.currentTimeMillis());
        product.setDescription(aiData.get("description") != null ? aiData.get("description").toString() : request.getOriginalCaption());
        
        List<String> imageUrls = request.getImageUrls();
        String mainImage = (imageUrls != null && !imageUrls.isEmpty()) ? imageUrls.get(0) : "";
        product.setImageUrl(mainImage);
        product.setGallery(buildGalleryJson(imageUrls));

        BigDecimal shopPrice = parsePrice(aiData.get("shopPrice"), new BigDecimal("350000"));
        BigDecimal defaultDealwearPrice = shopPrice.multiply(new BigDecimal("0.9"));
        BigDecimal dealwearPrice = parsePrice(aiData.get("dealwearPrice"), defaultDealwearPrice);

        product.setShopPrice(shopPrice);
        product.setDealwearPrice(dealwearPrice);
        product.setCategory(aiData.get("category") != null ? aiData.get("category").toString() : "Thời trang");
        product.setSizes(parseJsonList(aiData.get("size")));
        product.setColors(parseJsonList(aiData.get("color")));

        // Đánh dấu sản phẩm này là hàng do AI xử lý
        product.setStatus("AI_SYNCED");

        shop.addProduct(product);
        shop = partnerShopRepository.save(shop);
        
        evictProductCaches(shopId);

        ShopProduct savedProduct = shop.getProducts().get(shop.getProducts().size() - 1);
        return mapToShopProductResponse(savedProduct);
    }

    private BigDecimal parsePrice(Object priceObj, BigDecimal fallback) {
        if (priceObj == null) {
            return fallback;
        }
        try {
            return new BigDecimal(priceObj.toString());
        } catch (Exception e) {
            return fallback;
        }
    }

    private String parseJsonList(Object listObj) {
        if (listObj instanceof List) {
            try {
                return objectMapper.writeValueAsString(listObj);
            } catch (Exception e) {
                return "[]";
            }
        }
        return "[]";
    }

    private String buildGalleryJson(List<String> imageUrls) {
        if (imageUrls == null) {
            return "[]";
        }
        try {
            return objectMapper.writeValueAsString(imageUrls);
        } catch (JsonProcessingException e) {
            return "[]";
        }
    }

    @Transactional
    @Caching(evict = {
        @CacheEvict(value = RedisConfig.CACHE_HOT_PRODUCTS, allEntries = true),
        @CacheEvict(value = RedisConfig.CACHE_PRODUCTS, allEntries = true),
        @CacheEvict(value = RedisConfig.CACHE_PRODUCT, allEntries = true)
    })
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
        log.info("Deleting shop product ID: {} for shop ID: {}", productId, shopId);
        ShopProduct product = shopProductRepository.findById(productId).orElse(null);

        if (product != null) {
            if (product.getShop() != null && !product.getShop().getId().equals(shopId)) {
                throw new IllegalArgumentException("Sản phẩm không thuộc shop này");
            }
            PartnerShop shop = product.getShop();
            if (shop != null) {
                shop.removeProduct(product);
            }
            shopProductRepository.delete(product);
            shopProductRepository.flush();
        } else {
            log.warn("Product ID {} already deleted from database.", productId);
        }

        evictProductCaches(shopId);
    }

    public void evictProductCaches(Long shopId) {
        log.info("Evicting product caches programmatically for shop: {}", shopId);
        try {
            if (cacheManager != null) {
                Cache hotCache = cacheManager.getCache(RedisConfig.CACHE_HOT_PRODUCTS);
                if (hotCache != null) hotCache.clear();

                Cache productsCache = cacheManager.getCache(RedisConfig.CACHE_PRODUCTS);
                if (productsCache != null) productsCache.clear();

                Cache productCache = cacheManager.getCache(RedisConfig.CACHE_PRODUCT);
                if (productCache != null) {
                    productCache.clear();
                }
            }
        } catch (Exception e) {
            log.warn("Error evicting Redis caches: {}", e.getMessage());
        }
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
        if (request.getName() != null && !request.getName().isBlank()) {
            product.setName(request.getName());
        }
        if (request.getDescription() != null) {
            product.setDescription(request.getDescription());
        }
        if (request.getImageUrl() != null) {
            product.setImageUrl(request.getImageUrl());
        }
        if (request.getShopPrice() != null) {
            product.setShopPrice(request.getShopPrice());
        }
        if (request.getDealwearPrice() != null) {
            product.setDealwearPrice(request.getDealwearPrice());
        }
        if (request.getCategory() != null) {
            product.setCategory(request.getCategory());
        }
        if (request.getCreatedAt() != null) {
            product.setCreatedAt(request.getCreatedAt());
        }
        
        try {
            if (request.getSizes() != null) {
                product.setSizes(objectMapper.writeValueAsString(request.getSizes()));
            }
            if (request.getColors() != null) {
                product.setColors(objectMapper.writeValueAsString(request.getColors()));
            }
            if (request.getGallery() != null) {
                product.setGallery(objectMapper.writeValueAsString(request.getGallery()));
            }
        } catch (JsonProcessingException e) {
            log.error("Error serializing sizes/colors/gallery", e);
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

    /**
     * Tìm sản phẩm đã APPROVED cho trang công khai (không cần auth).
     */
    @Transactional(readOnly = true)
    @Cacheable(value = RedisConfig.CACHE_HOT_PRODUCTS,
               key = "'public:' + #keyword + ':' + #categorySlug + ':' + #pageable.pageNumber")
    public PagedResponse<ShopProductResponse> searchPublicProducts(
            String keyword, String categorySlug, Pageable pageable) {
        String kw = (keyword != null && !keyword.isBlank()) ? keyword.toLowerCase() : null;
        String slug = (categorySlug != null && !categorySlug.isBlank() && !"tat-ca".equals(categorySlug))
                ? categorySlug : null;

        Page<ShopProductResponse> page = shopProductRepository
                .searchPublicProducts(kw, slug, pageable)
                .map(this::mapToShopProductResponse);
        return PagedResponse.fromPage(page);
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
