package com.dealwear.affiliate_service.service;

import com.dealwear.affiliate_service.entity.SysConfig;
import com.dealwear.affiliate_service.repository.SysConfigRepository;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import io.github.resilience4j.timelimiter.annotation.TimeLimiter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;

import java.util.Map;
import java.util.HashMap;
import java.util.concurrent.CompletableFuture;

@Service
@RequiredArgsConstructor
@Slf4j
public class ShopeeApiService {

    private final SysConfigRepository sysConfigRepository;
    private final RestTemplate restTemplate;

    @Value("${affiliate.shopee.app-id:}")
    private String appId;

    @Value("${affiliate.shopee.app-secret:}")
    private String appSecret;

    private static final String SHOPEE_API_URL = "https://partner.shopeemobile.com/api/v2/affiliate/generate_link";

    /**
     * Gọi Shopee Open API để tạo Custom Link chuẩn (Có Tracking Sub-ID)
     */
    @CircuitBreaker(name = "shopeeApi", fallbackMethod = "generateCustomLinkFallback")
    @TimeLimiter(name = "shopeeApi")
    @Retry(name = "shopeeApi")
    public CompletableFuture<String> generateCustomLink(String originalUrl, String subSubId1) {
        return CompletableFuture.supplyAsync(() -> {
            try {
                String accessToken = getValidAccessToken();
                if (accessToken == null) {
                    log.error("Shopee Access Token is missing or expired. Cannot generate custom link.");
                    // Fallback: Nếu mất token, trả về link gốc kèm nối chuỗi tạm thời (vẫn hơn là lỗi 500)
                    return fallbackLink(originalUrl, subSubId1);
                }

                HttpHeaders headers = new HttpHeaders();
                headers.setContentType(MediaType.APPLICATION_JSON);
                headers.setBearerAuth(accessToken);

                Map<String, Object> body = new HashMap<>();
                body.put("originalLink", originalUrl);
                body.put("sub_sub_id_1", subSubId1);

                HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);

                ResponseEntity<Map> response = restTemplate.postForEntity(SHOPEE_API_URL, request, Map.class);

                if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                    Map<String, Object> data = (Map<String, Object>) response.getBody().get("data");
                    if (data != null && data.containsKey("universalLink")) {
                        return (String) data.get("universalLink");
                    }
                }
                
                log.warn("Failed to generate link from Shopee. Response: {}", response.getBody());
                return fallbackLink(originalUrl, subSubId1);

            } catch (org.springframework.web.client.ResourceAccessException ex) {
                log.error("Network error (timeout or connection failed): {}", ex.getMessage());
                throw ex; // Let Circuit Breaker handle it
            } catch (Exception e) {
                log.error("Error generating custom link via Shopee API", e);
                throw new RuntimeException(e);
            }
        });
    }

    public CompletableFuture<String> generateCustomLinkFallback(String originalUrl, String subSubId1, Throwable ex) {
        log.warn(">>> [SHOPEE_API] Circuit breaker OPEN or timeout. " +
                "Using fallback link. Reason: {}", ex.getMessage());
        return CompletableFuture.completedFuture(fallbackLink(originalUrl, subSubId1));
    }

    private String fallbackLink(String originalUrl, String trackingId) {
        String separator = originalUrl.contains("?") ? "&" : "?";
        return originalUrl + separator + "sub_sub_id_1=" + trackingId;
    }

    private String getValidAccessToken() {
        return sysConfigRepository.findById("SHOPEE_ACCESS_TOKEN")
                .filter(cfg -> cfg.getExpiresAt() == null || 
                               cfg.getExpiresAt().isAfter(java.time.LocalDateTime.now(java.time.ZoneId.systemDefault())))
                .map(SysConfig::getConfigValue)
                .orElse(null);
    }
}
