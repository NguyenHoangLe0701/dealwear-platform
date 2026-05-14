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

    // Chuẩn hóa Prefix theo Lộ trình Production (Giai đoạn 2)
    public static final String GLOBAL_PREFIX = "dw:";

    /**
     * Tạo Custom Jackson Serializer hỗ trợ Java 8 LocalDateTime và bảo mật TypeID
     */
    private GenericJackson2JsonRedisSerializer buildJacksonSerializer() {
        ObjectMapper mapper = new ObjectMapper();
        mapper.registerModule(new JavaTimeModule());
        mapper.disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
        mapper.setVisibility(PropertyAccessor.ALL, JsonAutoDetect.Visibility.ANY);
        
        // Sử dụng As.PROPERTY (@class) để tương thích tối đa giữa các service
        mapper.activateDefaultTyping(
                LaissezFaireSubTypeValidator.instance, 
                ObjectMapper.DefaultTyping.NON_FINAL, 
                JsonTypeInfo.As.PROPERTY);
                
        return new GenericJackson2JsonRedisSerializer(mapper);
    }

    /**
     * RedisTemplate — dùng cho các thao tác phức tạp (Object JSON)
     */
    @Bean
    public RedisTemplate<String, Object> redisTemplate(RedisConnectionFactory connectionFactory) {
        RedisTemplate<String, Object> template = new RedisTemplate<>();
        template.setConnectionFactory(connectionFactory);

        StringRedisSerializer keySerializer = new StringRedisSerializer();
        GenericJackson2JsonRedisSerializer valueSerializer = buildJacksonSerializer();

        template.setKeySerializer(keySerializer);
        template.setHashKeySerializer(keySerializer);
        template.setValueSerializer(valueSerializer);
        template.setHashValueSerializer(valueSerializer);

        template.afterPropertiesSet();
        return template;
    }

    /**
     * StringRedisTemplate — dùng cho Session/Token (Chuỗi thuần, cực kỳ ổn định)
     */
    @Bean
    public org.springframework.data.redis.core.StringRedisTemplate stringRedisTemplate(RedisConnectionFactory connectionFactory) {
        return new org.springframework.data.redis.core.StringRedisTemplate(connectionFactory);
    }

    /**
     * RedisCacheManager — Quản lý Cache với Namespacing chuẩn Production
     */
    @Bean
    public RedisCacheManager cacheManager(RedisConnectionFactory connectionFactory) {
        RedisCacheConfiguration defaultConfig = buildDefaultCacheConfig();

        // Cấu hình TTL và Namespacing riêng cho từng Module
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

    private RedisCacheConfiguration buildDefaultCacheConfig() {
        return RedisCacheConfiguration.defaultCacheConfig()
                .entryTtl(TTL_DEFAULT)
                // Tự động thêm prefix "dw:" vào đầu mọi Cache Name
                .computePrefixWith(cacheName -> GLOBAL_PREFIX + cacheName + ":")
                .serializeKeysWith(
                        RedisSerializationContext.SerializationPair.fromSerializer(new StringRedisSerializer()))
                .serializeValuesWith(
                        RedisSerializationContext.SerializationPair.fromSerializer(buildJacksonSerializer()))
                .disableCachingNullValues();
    }
}
