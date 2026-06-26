package com.dealwear.product_service.controller;

import com.dealwear.product_service.dto.CrawlWebhookRequest;
import com.dealwear.product_service.service.PartnerShopService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
@RequestMapping("/v1/products/partner-shops/crawl-webhook")
@RequiredArgsConstructor
public class CrawlWebhookController {

    private final PartnerShopService partnerShopService;

    @PostMapping
    public ResponseEntity<Void> handleCrawlResult(@RequestBody CrawlWebhookRequest request) {
        log.info("Received crawl result for shop ID: {}, target: {}, count: {}", 
                request.getShopId(), request.getTarget(), request.getCount());

        if (request.getShopId() == null || request.getData() == null) {
            log.warn("Invalid crawl result received: shopId or data is missing");
            return ResponseEntity.badRequest().build();
        }

        request.getData().forEach(item -> {
            try {
                partnerShopService.addShopProduct(request.getShopId(), item.getPayloadForProductService());
            } catch (Exception e) {
                log.error("Failed to add crawled product for shop {}: {}", request.getShopId(), e.getMessage());
            }
        });

        return ResponseEntity.ok().build();
    }
}
