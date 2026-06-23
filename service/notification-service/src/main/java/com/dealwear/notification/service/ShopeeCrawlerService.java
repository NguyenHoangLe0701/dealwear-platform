package com.dealwear.notification.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@Slf4j
public class ShopeeCrawlerService {

    private static final String SESSION_API = "https://shopee.vn/api/v4/flash_sale/get_all_sessions";
    private static final String ITEM_API_TEMPLATE = "https://shopee.vn/api/v4/flash_sale/get_items?promotionid=%s&offset=0&limit=15";
    private static final String FLASH_SALE_URL = "https://shopee.vn/flash_sale";

    private final WebClient webClient;

    @Value("${shopee.cookie:}")
    private String shopeeCookie;

    public ShopeeCrawlerService(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder
            .clientConnector(new org.springframework.http.client.reactive.ReactorClientHttpConnector(
                reactor.netty.http.client.HttpClient.create()
                    .responseTimeout(java.time.Duration.ofSeconds(5))
                    .option(io.netty.channel.ChannelOption.CONNECT_TIMEOUT_MILLIS, 2000)
            ))
            .build();
    }

    public String getFlashSaleDealsRaw() {
        log.info("🚀 Starting Shopee Crawler (API Mode)...");
        try {
            // Bước 1: Thử lấy dữ liệu qua API (Tiết kiệm Token AI)
            Map<String, Object> sessionResponse = fetchFromShopee(SESSION_API);
            
            if (sessionResponse != null && sessionResponse.containsKey("data")) {
                Map<String, Object> sessionData = (Map<String, Object>) sessionResponse.get("data");
                List<Map<String, Object>> sessions = (List<Map<String, Object>>) sessionData.get("sessions");
                
                if (sessions != null && !sessions.isEmpty()) {
                    long activePromotionId = ((Number) sessions.get(0).get("promotionid")).longValue();
                    String itemApiUrl = String.format(ITEM_API_TEMPLATE, activePromotionId);
                    Map<String, Object> itemResponse = fetchFromShopee(itemApiUrl);

                    if (itemResponse != null && itemResponse.containsKey("data")) {
                        return processApiResponse(itemResponse);
                    }
                }
            }
            
            log.warn("⚠️ API Mode failed (403 or No Data). Falling back to AI Mode...");
            return fallbackToAiMode();

        } catch (Exception e) {
            log.error("❌ API Mode error: {}. Switching to AI Mode...", e.getMessage());
            return fallbackToAiMode();
        }
    }

    private String processApiResponse(Map<String, Object> itemResponse) throws Exception {
        Map<String, Object> itemData = (Map<String, Object>) itemResponse.get("data");
        List<Map<String, Object>> items = (List<Map<String, Object>>) itemData.get("items");
        List<Map<String, String>> extractedDeals = new ArrayList<>();
        
        for (Map<String, Object> item : items) {
            try {
                String title = String.valueOf(item.get("name"));
                String priceRaw = String.valueOf(item.get("price"));
                String price = priceRaw.length() > 5 ? priceRaw.substring(0, priceRaw.length() - 5) : priceRaw;
                String discount = String.valueOf(item.get("discount")) + "%";
                String link = "https://shopee.vn/product/" + item.get("shopid") + "/" + item.get("itemid");

                Map<String, String> deal = new HashMap<>();
                deal.put("title", title);
                deal.put("price", formatCurrency(price));
                deal.put("discountPercentage", discount);
                deal.put("link", link);
                extractedDeals.add(deal);
            } catch (Exception e) { continue; }
        }
        log.info("✅ API Success: Extracted {} deals.", extractedDeals.size());
        return "EXTRACTED_JSON:" + new com.fasterxml.jackson.databind.ObjectMapper().writeValueAsString(extractedDeals);
    }

    private String fallbackToAiMode() {
        try {
            log.info("🤖 AI Mode: [START] Scraping HTML from {}...", FLASH_SALE_URL);
            Document doc = Jsoup.connect(FLASH_SALE_URL)
                    .userAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36")
                    .header("Accept-Language", "vi-VN,vi;q=0.9")
                    .timeout(10000)
                    .ignoreHttpErrors(true)
                    .get();
            
            String title = doc.title();
            String text = doc.text();
            log.info("🤖 AI Mode: [END] Scraped. Title: '{}', Text Length: {} chars.", title, text.length());
            
            if (text.length() < 100) {
                log.warn("⚠️ Warning: Scraped text is too short. Shopee might be showing a Captcha or Blank page.");
            }

            return text.length() > 10000 ? text.substring(0, 10000) : text;
        } catch (Exception e) {
            log.error("❌ AI Mode [ERROR]: Jsoup failed - {}", e.getMessage());
            return "";
        }
    }

    private Map<String, Object> fetchFromShopee(String url) {
        WebClient.RequestHeadersSpec<?> request = webClient.get()
                .uri(url)
                .header("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36")
                .header("Accept", "application/json, text/plain, */*")
                .header("Accept-Language", "vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7")
                .header("Referer", FLASH_SALE_URL)
                .header("X-Requested-With", "XMLHttpRequest");

        // Nếu có Cookie từ .env thì nạp vào, nếu không thì dùng mặc định
        if (shopeeCookie != null && !shopeeCookie.isEmpty()) {
            request.header("Cookie", shopeeCookie);
        } else {
            request.header("Cookie", "SPC_IA=-1; SPC_EC=-;");
        }

        return request.retrieve()
                .bodyToMono(Map.class)
                .timeout(java.time.Duration.ofSeconds(6))
                .block();
    }

    private String formatCurrency(String price) {
        try {
            double amount = Double.parseDouble(price);
            return String.format("%,.0f VNĐ", amount);
        } catch (Exception e) { return price + " VNĐ"; }
    }
}
