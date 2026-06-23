package com.dealwear.affiliate_service.job;

import com.dealwear.affiliate_service.entity.AffiliateProduct;
import com.dealwear.affiliate_service.repository.AffiliateProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.circuitbreaker.CircuitBreakerRegistry;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;

@Component
@RequiredArgsConstructor
@Slf4j
public class AffiliateSyncJob {

    private static final String STATUS_INACTIVE = "inactive";
    private static final String STATUS_ACTIVE = "active";
    private static final int BATCH_SIZE = 100;       // Mỗi lần lấy 100 sản phẩm từ DB
    private static final int THREAD_POOL_SIZE = 10;  // 10 luồng song song kiểm tra link
    private static final int TIMEOUT_SECONDS = 5;    // Timeout cho mỗi HTTP request

    private final AffiliateProductRepository productRepository;
    private final com.dealwear.affiliate_service.service.AlertService alertService;
    private final CircuitBreakerRegistry circuitBreakerRegistry;

    /**
     * Chạy tự động vào lúc 02:00 sáng mỗi ngày.
     *
     * Cơ chế xử lý:
     * 1. Lấy sản phẩm ACTIVE theo từng batch (100 cái/lần) để tránh tràn bộ nhớ.
     * 2. Mỗi batch được gửi vào Thread Pool (10 luồng) kiểm tra song song.
     * 3. Dùng java.net.http.HttpClient gửi HTTP HEAD request tới link Shopee.
     * 4. Nếu response = 404/410/timeout → đánh dấu sản phẩm INACTIVE.
     */
    @Scheduled(cron = "0 0 2 * * ?")
    @Transactional
    @CacheEvict(value = "affiliate_products", allEntries = true)
    public void syncAffiliateProducts() {
        log.info(">>> [CRON JOB] Bắt đầu kiểm tra Link Health Check...");

        // Tạo HttpClient dùng chung cho tất cả request (connection pool nội bộ)
        HttpClient httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(TIMEOUT_SECONDS))
                .followRedirects(HttpClient.Redirect.NORMAL) // Theo redirect 301/302 của Shopee
                .build();

        // Thread pool riêng cho job này, sẽ tự đóng khi hoàn thành
        ExecutorService executor = Executors.newFixedThreadPool(THREAD_POOL_SIZE);

        CircuitBreaker circuitBreaker = circuitBreakerRegistry.circuitBreaker("shopeeService");

        AtomicInteger totalChecked = new AtomicInteger(0);
        AtomicInteger totalDeactivated = new AtomicInteger(0);

        try {
            int page = 0;
            Page<AffiliateProduct> batch;

            do {
                // Lấy từng batch sản phẩm ACTIVE
                batch = productRepository.findByStatus(STATUS_ACTIVE, PageRequest.of(page, BATCH_SIZE));

                if (batch.isEmpty()) break;

                processBatch(batch.getContent(), httpClient, circuitBreaker, executor, totalChecked, totalDeactivated);

                // Lưu batch xuống DB (1 query cho cả batch)
                productRepository.saveAll(batch.getContent());

                page++;
            } while (batch.hasNext());

        } catch (Exception e) {
            log.error(">>> [CRON JOB] Error during link health check: {}", e.getMessage(), e);
        } finally {
            executor.shutdown();
            try {
                if (!executor.awaitTermination(60, java.util.concurrent.TimeUnit.SECONDS)) {
                    log.warn(">>> [SYNC_JOB] Executor did not terminate in time. Forcing shutdown.");
                    executor.shutdownNow();
                }
            } catch (InterruptedException e) {
                log.error(">>> [SYNC_JOB] Interrupted while waiting for executor shutdown", e);
                executor.shutdownNow();
                Thread.currentThread().interrupt();
            }
        }

        log.info(">>> [CRON JOB] Hoàn tất. Đã kiểm tra: {}, Đã ẩn (Link chết): {}",
                totalChecked.get(), totalDeactivated.get());
                
        if (totalDeactivated.get() > 50) {
            alertService.sendAlert("CẢNH BÁO: Đã ẩn " + totalDeactivated.get() + " link chết trong đêm nay! Dấu hiệu Shop Shopee đối tác có thể đã bị khóa.");
        }
    }

    private void processBatch(List<AffiliateProduct> products, HttpClient httpClient, CircuitBreaker circuitBreaker, 
                              ExecutorService executor, AtomicInteger totalChecked, AtomicInteger totalDeactivated) {
        List<CompletableFuture<Void>> futures = new ArrayList<>();

        for (AffiliateProduct product : products) {
            CompletableFuture<Void> future = CompletableFuture.runAsync(() -> {
                try {
                    boolean isDead = circuitBreaker.executeSupplier(() -> checkLinkHealth(httpClient, product));
                    if (isDead) {
                        product.setStatus(STATUS_INACTIVE);
                        product.setStock(0);
                        totalDeactivated.incrementAndGet();
                        log.warn("[LINK ROT] Product ID {} link dead: {}", product.getId(), product.getAffiliateLink());
                    }
                    totalChecked.incrementAndGet();
                } catch (io.github.resilience4j.circuitbreaker.CallNotPermittedException ex) {
                    log.debug("Circuit breaker OPEN. Skipping health check for ID {}", product.getId());
                } catch (IllegalStateException ex) {
                    log.debug("[LINK CHECK FAIL] Cannot verify product {}: {}", product.getId(), ex.getMessage());
                }
            }, executor);

            futures.add(future);
        }

        // Chờ tất cả threads trong batch hiện tại hoàn thành
        CompletableFuture.allOf(futures.toArray(new CompletableFuture[0])).join();
    }

    /**
     * Kiểm tra 1 link Affiliate có còn sống hay không.
     * Gửi HTTP HEAD request (nhẹ nhất, không download body).
     * 
     * @return true nếu link chết (404, 410, timeout, exception)
     */
    private boolean checkLinkHealth(HttpClient httpClient, AffiliateProduct product) {
        if (product.getAffiliateLink() == null || product.getAffiliateLink().isBlank()) {
            return true; // Link trống = link chết
        }

        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(product.getAffiliateLink()))
                    .method("HEAD", HttpRequest.BodyPublishers.noBody())
                    .timeout(Duration.ofSeconds(TIMEOUT_SECONDS))
                    .header("User-Agent", "DealWear-LinkChecker/1.0")
                    .build();

            HttpResponse<Void> response = httpClient.send(request, HttpResponse.BodyHandlers.discarding());
            int status = response.statusCode();

            if (status >= 500) {
                // Lỗi server Shopee -> Ném ngoại lệ để Circuit Breaker ghi nhận
                throw new IllegalStateException("Shopee Server Error: " + status);
            }

            // 404 = Not Found, 410 = Gone (đã bị gỡ vĩnh viễn)
            return status == 404 || status == 410;

        } catch (java.net.http.HttpTimeoutException e) {
            throw new IllegalStateException("Shopee Timeout", e);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Thread interrupted", e);
        } catch (Exception e) {
            throw new IllegalStateException("Other connection error", e);
        }
    }
}
