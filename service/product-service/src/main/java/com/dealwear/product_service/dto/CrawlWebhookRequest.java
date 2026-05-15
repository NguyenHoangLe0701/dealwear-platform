package com.dealwear.product_service.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@com.fasterxml.jackson.annotation.JsonIgnoreProperties(ignoreUnknown = true)
public class CrawlWebhookRequest {
    private String status;
    private String target;
    private Long shopId;
    private int count;
    private List<CrawlItem> data;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @com.fasterxml.jackson.annotation.JsonIgnoreProperties(ignoreUnknown = true)
    public static class CrawlItem {
        private String id;
        private String shortcode;
        private boolean suggestFirecrawl;
        private List<String> images;
        private ShopProductRequest payloadForProductService;
    }
}
