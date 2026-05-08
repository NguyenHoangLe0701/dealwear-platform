package com.dealwear.common.config;

import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.cache.RedisCacheConfiguration;
import org.springframework.data.redis.cache.RedisCacheManager;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.RedisSerializationContext;
import org.springframework.data.redis.serializer.StringRedisSerializer;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.PropertyAccessor;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.databind.jsontype.impl.LaissezFaireSubTypeValidator;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;

import java.time.Duration;
import java.util.Map;

/**
 * RedisConfig — Cấu hình Redis chung cho toàn hệ thống DealWear
 *
 * Key naming convention (theo REDIS_IMPLEMENTATION_PLAN.md):
 *   dealwear:[service-name]:[entity]:[id]
 *
 * TTL Strategy:
 *   - Product Detail: 1 giờ
 *   - Homepage Hot Products: 10 phút
 *   - User Profile: 15 phút
 *   - Token Blacklist: động (theo thời gian hết hạn JWT)
 *   - Config/Metadata: 6 giờ
 *
 * Eviction: allkeys-lru (cấu hình ở Redis server)
 */
@Configuration
@EnableCaching
@ConditionalOnClass(RedisTemplate.class)
public class RedisConfig {

    // ═══ Cache Names — dùng constants tránh typo ═══
    public static final String CACHE_USER = "user";
    public static final String CACHE_PRODUCT = "product";
    public static final String CACHE_PRODUCTS = "products";
    public static final String CACHE_COMMISSION_RATE = "commission-rate";
    public static final String CACHE_AI_RESPONSE = "ai-response";
    public static final String CACHE_HOT_PRODUCTS = "hot-products";

    // ═══ TTL Constants (theo REDIS_IMPLEMENTATION_PLAN.md) ═══
    private static final Duration TTL_USER_PROFILE = Duration.ofMinutes(15);
    private static final Duration TTL_PRODUCT_DETAIL = Duration.ofHours(1);
    private static final Duration TTL_PRODUCT_LIST = Duration.ofMinutes(30);
    private static final Duration TTL_COMMISSION_RATE = Duration.ofHours(6);
    private static final Duration TTL_AI_RESPONSE = Duration.ofHours(1);
    private static final Duration TTL_HOT_PRODUCTS = Duration.ofMinutes(10);
    private static final Duration TTL_DEFAULT = Duration.ofMinutes(30);

    private static final String CACHE_KEY_PREFIX = "dealwear:";

    /**
     * Tạo Custom Jackson Serializer hỗ trợ Java 8 LocalDateTime
     */
    private GenericJackson2JsonRedisSerializer buildJacksonSerializer() {
        ObjectMapper mapper = new ObjectMapper();
        mapper.registerModule(new JavaTimeModule());
        mapper.disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
        mapper.setVisibility(PropertyAccessor.ALL, JsonAutoDetect.Visibility.ANY);
        mapper.activateDefaultTyping(LaissezFaireSubTypeValidator.instance, ObjectMapper.DefaultTyping.NON_FINAL, JsonTypeInfo.As.PROPERTY);
        return new GenericJackson2JsonRedisSerializer(mapper);
    }

    /**
     * RedisTemplate — dùng cho các thao tác trực tiếp (opsForValue, opsForHash, ...)
     * Key: String, Value: JSON (GenericJackson2JsonRedisSerializer)
     */
    @Bean
    public RedisTemplate<String, Object> redisTemplate(RedisConnectionFactory connectionFactory) {
        RedisTemplate<String, Object> template = new RedisTemplate<>();
        template.setConnectionFactory(connectionFactory);

        StringRedisSerializer stringSerializer = new StringRedisSerializer();
        GenericJackson2JsonRedisSerializer jsonSerializer = buildJacksonSerializer();

        // Key serializer — plain string, dễ đọc trong RedisInsight
        template.setKeySerializer(stringSerializer);
        template.setHashKeySerializer(stringSerializer);

        // Value serializer — JSON format, tương thích cross-service
        template.setValueSerializer(jsonSerializer);
        template.setHashValueSerializer(jsonSerializer);

        template.afterPropertiesSet();
        return template;
    }

    /**
     * RedisCacheManager — dùng cho @Cacheable / @CacheEvict / @CachePut
     * Mỗi cache name có TTL riêng theo chiến lược trong REDIS_IMPLEMENTATION_PLAN.md
     */
    @Bean
    public RedisCacheManager cacheManager(RedisConnectionFactory connectionFactory) {
        RedisCacheConfiguration defaultConfig = buildDefaultCacheConfig();

        // TTL riêng cho từng cache name (immutable Map)
        Map<String, RedisCacheConfiguration> cacheConfigs = Map.of(
                CACHE_USER, defaultConfig.entryTtl(TTL_USER_PROFILE),
                CACHE_PRODUCT, defaultConfig.entryTtl(TTL_PRODUCT_DETAIL),
                CACHE_PRODUCTS, defaultConfig.entryTtl(TTL_PRODUCT_LIST),
                CACHE_COMMISSION_RATE, defaultConfig.entryTtl(TTL_COMMISSION_RATE),
                CACHE_AI_RESPONSE, defaultConfig.entryTtl(TTL_AI_RESPONSE),
                CACHE_HOT_PRODUCTS, defaultConfig.entryTtl(TTL_HOT_PRODUCTS)
        );

        return RedisCacheManager.builder(connectionFactory)
                .cacheDefaults(defaultConfig)
                .withInitialCacheConfigurations(cacheConfigs)
                .transactionAware()
                .build();
    }

    /**
     * Cấu hình mặc định: TTL 30 phút, prefix 'dealwear:', null values bị disable.
     */
    private RedisCacheConfiguration buildDefaultCacheConfig() {
        return RedisCacheConfiguration.defaultCacheConfig()
                .entryTtl(TTL_DEFAULT)
                .prefixCacheNameWith(CACHE_KEY_PREFIX)
                .serializeKeysWith(
                        RedisSerializationContext.SerializationPair.fromSerializer(new StringRedisSerializer()))
                .serializeValuesWith(
                        RedisSerializationContext.SerializationPair.fromSerializer(buildJacksonSerializer()))
                .disableCachingNullValues();
    }
}
