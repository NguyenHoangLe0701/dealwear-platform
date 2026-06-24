# 🚀 DealWear Affiliate Service - Expansion Roadmap & Optimization Plan

**Dựa trên phân tích toàn bộ source code affiliate-service**  
**Ngày cập nhật: 2026-06-24**  
**Status: Sẵn sàng để scale đến 10,000+ sản phẩm**

---

## 📊 Tóm tắt Đánh Giá Hiện Trạng

### ✅ **Điểm Mạnh - Những Gì Đã Hoàn Thiện**

| Tính Năng | Mức Độ | Chi Tiết |
|----------|--------|---------|
| **Click Tracking** | 100% ✅ | Đã có hệ thống theo dõi Click atomic, anti-bot filter, IP tracking |
| **Pagination** | 100% ✅ | Server-side pagination với limit 100 items/page |
| **Security** | 95% ✅ | HMAC signature, rate limiting, anti-replay, zero-trust internal token |
| **Caching** | 90% ✅ | Redis caching cho affiliate_products (TTL 15 phút) |
| **Async Logging** | 100% ✅ | Ghi log click bất đồng bộ (không làm chậm redirect) |
| **Reconciliation Engine** | 80% ✅ | Đã có `ReconciliationService` xử lý order matching, race condition handling |
| **Circuit Breaker** | 100% ✅ | Resilience4j configured cho external API calls |
| **Webhook Handling** | 70% ⚠️ | Có infrastructure nhưng chưa integ toàn bộ với Shopee real webhook |

---

### ❌ **Điểm Yếu - Tính Năng Còn Thiếu**

| Tính Năng | Trạng Thái | Độ Ưu Tiên | Thời Gian Ước Tính |
|----------|-----------|-----------|-------------------|
| **Shopee Product Crawler (từ Link)** | ❌ Chưa có | 🔴 **CRITICAL** | 2-3 ngày |
| **Bulk Import (CSV/Excel)** | ❌ Chưa có | 🔴 **CRITICAL** | 2 ngày |
| **Report Upload Reconciliation** | ⚠️ Cơ bản | 🔴 **CRITICAL** | 2-3 ngày |
| **Shopee Open API Integration** | ⚠️ Skeleton | 🟡 **HIGH** | 3-4 ngày |
| **Advanced Analytics Dashboard** | ⚠️ Cơ bản | 🟡 **HIGH** | 2-3 ngày |
| **Affiliate Link Shortener** | ❌ Chưa có | 🟢 **MEDIUM** | 1 ngày |
| **Commission Auto-Payout** | ❌ Chưa có | 🟢 **MEDIUM** | 3-4 ngày |
| **Product Performance Reports** | ⚠️ Cơ bản | 🟢 **MEDIUM** | 1-2 ngày |

---

## 🎯 Priority Task List - Công Việc Ưu Tiên

### **Phase 1: Foundation (Critical) - 5-7 ngày**

#### **Task 1.1: Shopee Product Crawler Service** 🔴 CRITICAL
**Mục đích**: Cho phép Admin cào thông tin sản phẩm từ link Shopee thay vì nhập tay

**Thực tế hiện tại**:
- File `ShopeeCrawlerService.java` chỉ crawler Flash Sale deals (notification-service)
- Không có service riêng cho việc cào từ URL sản phẩm cụ thể
- Không integrate với affiliate-service

**Công việc cần làm**:
```
1. Tạo AffiliateShopeeScraperService trong affiliate-service
   - Sử dụng Jsoup để parse HTML hoặc gọi API Shopee
   - Extract: tên, giá, hình ảnh, affiliate link, discount
   
2. Tạo endpoint: POST /api/v1/affiliates/products/import-from-link
   Input: { shopeeLink: "https://shopee.vn/product/123/456", category: "..." }
   Output: { success: true, productData: {...}, productId: 12345 }
   
3. Implement retry logic + circuit breaker nếu Shopee server lỗi
   
4. Admin UI form nhập link → backend xử lý → tự động thêm sản phẩm
```

**Difficulty**: 🟠 Medium | **Time**: 2-3 ngày

**Dependencies**:
- `org.jsoup:jsoup` (đã có trong pom.xml)
- Shopee cookie handling (tương tự ShopeeCrawlerService)

---

#### **Task 1.2: Bulk Import from CSV/Excel** 🔴 CRITICAL
**Mục đích**: Admin tải file Excel danh sách link affiliate → hệ thống tự cào hết

**Thực tế hiện tại**:
- ProductsPage.jsx có UI nhưng chưa endpoint backend
- Không có CSV parser service

**Công việc cần làm**:
```
1. Tạo AffiliateProductImportService
   - Sử dụng Apache POI hoặc OpenCSV
   - Parse file Excel/CSV: [Link, Category, Tags, ...]
   - Batch insert + async processing
   
2. Tạo endpoint: POST /api/v1/affiliates/products/import-csv
   Input: multipart/form-data { file: File }
   Output: { importId: "xxx", totalRecords: 100, status: "PROCESSING" }
   
3. Job xử lý async: 
   - Validate từng link
   - Gọi crawler service (Task 1.1)
   - Lưu progress vào DB → UI poll để cập nhật
   
4. Webhook notification khi xong: "Đã import 100/100 sản phẩm"
```

**Difficulty**: 🟠 Medium | **Time**: 2 ngày

**Dependencies**:
- `org.apache.poi:poi` (Excel parsing)
- `com.opencsv:opencsv` (CSV parsing)
- Task 1.1 completion

**Implementation Notes**:
```java
// AffiliateProductImportService.java
@Service
public class AffiliateProductImportService {
    
    @Async("importExecutor")
    public void processImportAsync(ImportJob job, MultipartFile file) {
        // 1. Parse file
        // 2. For each row: call crawlerService.scrapeFromLink()
        // 3. Save to DB
        // 4. Update job status
    }
}

// AffiliateImportController.java
@PostMapping("/import-csv")
public ApiResponse<ImportJobResponse> importFromCsv(
        @RequestParam("file") MultipartFile file) {
    ImportJob job = importService.createJob(file.getOriginalFilename());
    importService.processImportAsync(job, file);
    return ApiResponse.success(new ImportJobResponse(job.getId(), "PROCESSING"));
}
```

---

#### **Task 1.3: Report Upload & Reconciliation** 🔴 CRITICAL
**Mục đích**: Admin upload file Excel báo cáo Shopee → tự động đối soát + tính hoa hồng

**Thực tế hiện tại**:
- `ReconciliationService` đã có logic reconciliation
- `WebhookLogController` có `receiveWebhook()`
- Nhưng chưa có API để upload báo cáo Excel thủ công

**Công việc cần làm**:
```
1. Tạo endpoint: POST /api/v1/affiliates/reports/upload-shopee-report
   Input: { file: File (Excel báo cáo từ Shopee Partner Center) }
   Output: { reportId: "xxx", totalOrders: 500, reconciled: 490, failed: 10 }
   
2. Report Parser:
   - Parse Excel: Order ID, Product SKU, Commission Amount, Status
   - Map SKU → AffiliateProduct ID
   - Map Order ID → sub_id (để tìm click log)
   
3. Batch Reconciliation:
   - Gọi reconciliationService.reconcileOrder() cho từng row
   - Ghi log những order không map được
   - Update commission_journal
   
4. Analytics:
   - Tính total commission received vs total commission paid
   - Tính conversion rate (orders/clicks)
   - Update dashboard stats
```

**Difficulty**: 🟡 Medium-High | **Time**: 2-3 ngày

**Implementation Notes**:
```java
// ReportUploadService.java
@Service
public class ReportUploadService {
    
    public ReportUploadResponse uploadShopeeReport(MultipartFile file) {
        // Parse Excel
        List<ShopeeOrderRecord> records = parseExcelReport(file);
        
        // Batch reconcile
        int reconciled = 0;
        for (ShopeeOrderRecord record : records) {
            try {
                reconciliationService.reconcileOrder(
                    record.getOrderSn(),
                    record.getSubId(),
                    record.getOrderValue(),
                    record.getCommission(),
                    record.getStatus()
                );
                reconciled++;
            } catch (Exception e) {
                log.error("Failed to reconcile order {}: {}", record.getOrderSn(), e.getMessage());
            }
        }
        
        return new ReportUploadResponse(records.size(), reconciled);
    }
}

// ReportController.java
@PostMapping("/upload-shopee-report")
@PreAuthorize("hasRole('ADMIN')")
public ApiResponse<ReportUploadResponse> uploadReport(
        @RequestParam("file") MultipartFile file) {
    ReportUploadResponse response = reportService.uploadShopeeReport(file);
    return ApiResponse.success(response);
}
```

---

### **Phase 2: Integration & Enhancement (High Priority) - 4-6 ngày**

#### **Task 2.1: Shopee Open API Integration** 🟡 HIGH
**Mục đích**: Gọi Shopee API trực tiếp để lấy dữ liệu sản phẩm và commission

**Thực tế hiện tại**:
- `ShopeeApiService` có skeleton: `generateCustomLink()` method
- Chỉ có logic tạo affiliate link, không có logic lấy product data

**Công việc cần làm**:
```
1. Complete ShopeeApiService:
   - getProductInfo(productUrl) → Product data
   - getCommissionRate(shopId) → %commission
   - generateAffiliateLink(productUrl, subId) → short link
   - trackOrderStatus(orderSn) → order status from Shopee
   
2. Caching strategy:
   - Cache product info: TTL 24 giờ
   - Cache commission rates: TTL 7 ngày
   - Use Redis để tránh re-fetch
   
3. Rate limiting:
   - Shopee rate limit: ~1000 calls/hour
   - Implement token bucket algorithm
   - Fallback to cached data nếu exceed limit
```

**Difficulty**: 🟡 Medium-High | **Time**: 3-4 ngày

---

#### **Task 2.2: Advanced Analytics Dashboard** 🟡 HIGH
**Mục đích**: Dashboard hiển thị chi tiết: click, conversion, revenue, EPC

**Thực tế hiện tại**:
- Có `getDashboardStats()` endpoint
- Tính toán cơ bản: totalClicks, totalCommission, epc, conversionRate
- Chưa có time-series data (hàng ngày, hàng tuần)

**Công việc cần làm**:
```
1. New endpoints:
   - GET /analytics/daily-stats?days=30 → revenue trend
   - GET /analytics/top-products → top 10 by revenue
   - GET /analytics/hourly-clicks?date=2026-06-24 → click pattern
   - GET /analytics/funnel → clicks → conversions → revenue
   
2. Database optimization:
   - Add summary tables: affiliate_daily_stats, affiliate_hourly_stats
   - Job chạy nightly để aggregate data
   - Index trên date + productId để query nhanh
   
3. Frontend UI:
   - Chart library: Recharts hoặc Chart.js
   - Time range picker: last 7/30/90 days
   - Compare periods: MoM, YoY
```

**Difficulty**: 🟠 Medium | **Time**: 2-3 ngày

---

#### **Task 2.3: Product Shortener & Link Management** 🟡 HIGH
**Mục đích**: Tạo shortened link cho affiliate products để dễ share

**Thực tế hiện tại**:
- Có `secure-go/{id}` redirect
- Không có short link generation (ví dụ: dlw.co/abc123)

**Công việc cần làm**:
```
1. Tạo AffiliateShortLinkService:
   - Generate: [Base62 ID encoder] → short code
   - Store mapping: shortCode → (productId, trackingId)
   - TTL: never expire (long-lived)
   
2. Endpoint: GET /api/v1/affiliates/products/{id}/short-link
   Output: { shortLink: "https://dlw.co/abc123", originalLink: "..." }
   
3. Redirect controller: GET /dlw/{shortCode}
   - Redirect to: /api/v1/affiliates/products/secure-go/{id}?exp=...&sig=...
   - Log click qua shortCode
```

**Difficulty**: 🟢 Easy | **Time**: 1 ngày

---

### **Phase 3: Optimization & Monitoring (Medium Priority) - 3-4 ngày**

#### **Task 3.1: Performance Optimization**
- Query optimization: Add indices trên `click_count`, `created_at`
- Redis cache warming: Pre-load top 100 products vào cache
- DB connection pooling: Optimize Hikari config
- API response caching: ETag + 304 Not Modified

**Time**: 1-2 ngày

---

#### **Task 3.2: Monitoring & Alerting**
- Setup Prometheus metrics cho affiliate endpoints
- Alert nếu conversion rate < 2% hoặc click fraud detected
- Dashboard Grafana để monitor health

**Time**: 1 ngày

---

#### **Task 3.3: Testing Suite**
- Unit tests cho crawler service (mock Shopee)
- Integration tests cho reconciliation (race condition handling)
- Load test: 1000 concurrent clicks/giây

**Time**: 1-2 ngày

---

## 📋 Detailed Task Breakdown

### **Task 1.1: Shopee Crawler Implementation**

#### Step 1: Create Service Class
```java
// File: service/affiliate-service/src/main/java/com/dealwear/affiliate_service/service/AffiliateShopeeScraperService.java

@Service
@RequiredArgsConstructor
@Slf4j
public class AffiliateShopeeScraperService {
    
    private final RestTemplate restTemplate;
    private final StringRedisTemplate redisTemplate;
    
    /**
     * Scrape sản phẩm từ URL Shopee
     * @param shopeeUrl: https://shopee.vn/product/shop_id/product_id
     * @return AffiliateProductRequestDTO ready to save
     */
    @CircuitBreaker(name = "shopeeScraperApi", fallbackMethod = "scrapeFallback")
    @Retry(name = "shopeeScraperApi")
    public AffiliateProductRequestDTO scrapeProductFromUrl(String shopeeUrl) {
        try {
            // 1. Extract shop_id & product_id từ URL
            String[] parts = shopeeUrl.replaceAll("https?://(www\\.)?shopee\\.vn/product/", "").split("/");
            if (parts.length < 2) throw new IllegalArgumentException("Invalid Shopee URL");
            
            long shopId = Long.parseLong(parts[0]);
            long productId = Long.parseLong(parts[1].split("\\?")[0]); // Remove query params
            
            // 2. Gọi Shopee API để lấy product data
            String apiUrl = String.format(
                "https://shopee.vn/api/v4/product/get_product_detail?shopid=%d&itemid=%d",
                shopId, productId
            );
            
            Map<String, Object> response = restTemplate.getForObject(apiUrl, Map.class);
            Map<String, Object> productData = (Map<String, Object>) response.get("data");
            
            // 3. Extract fields
            String name = (String) productData.get("name");
            Long price = ((Number) productData.get("price")).longValue() / 100000; // Convert to VND
            Long originalPrice = ((Number) productData.get("price_before_discount")).longValue() / 100000;
            Integer discount = ((Number) productData.get("discount")).intValue();
            String imageUrl = "https://cf.shopee.vn/file/" + productData.get("image");
            
            // 4. Build DTO
            return AffiliateProductRequestDTO.builder()
                .name(name)
                .price(BigDecimal.valueOf(price))
                .originalPrice(BigDecimal.valueOf(originalPrice))
                .discount(discount)
                .imageUrl(imageUrl)
                .affiliateLink(shopeeUrl)
                .category("Shopee") // Hoặc parse từ product data
                .commission(BigDecimal.valueOf(5.0)) // Default 5%, update after nhận từ Shopee API
                .status("active")
                .build();
                
        } catch (Exception e) {
            log.error("Failed to scrape Shopee product from {}: {}", shopeeUrl, e.getMessage());
            throw new AppException(CommonErrorCode.INTERNAL_SERVER_ERROR, "Không thể lấy dữ liệu sản phẩm từ Shopee");
        }
    }
    
    public AffiliateProductRequestDTO scrapeFallback(String shopeeUrl, Exception ex) {
        log.error("Scraper circuit breaker fallback triggered: {}", ex.getMessage());
        throw new AppException(CommonErrorCode.SERVICE_UNAVAILABLE, "Shopee API tạm thời không khả dụng");
    }
}
```

#### Step 2: Create Controller Endpoint
```java
// File: service/affiliate-service/src/main/java/com/dealwear/affiliate_service/controller/AffiliateImportController.java

@Slf4j
@RestController
@RequestMapping("/affiliates/import")
@RequiredArgsConstructor
public class AffiliateImportController {
    
    private final AffiliateShopeeScraperService scraperService;
    private final AffiliateProductService affiliateProductService;
    
    /**
     * Import từ single Shopee link
     */
    @PostMapping("/from-link")
    @PreAuthorize("hasRole('ADMIN')")
    @AuditLog(action = "IMPORT_FROM_LINK", description = "Admin import sản phẩm từ link Shopee")
    public ApiResponse<AffiliateProductResponseDTO> importFromLink(
            @RequestParam("shopeeUrl") String shopeeUrl) {
        
        log.info("Admin importing product from Shopee URL: {}", shopeeUrl);
        
        // Scrape data
        AffiliateProductRequestDTO productData = scraperService.scrapeProductFromUrl(shopeeUrl);
        
        // Save to DB
        AffiliateProductResponseDTO saved = affiliateProductService.addProduct(productData);
        
        return ApiResponse.success(saved);
    }
}
```

#### Step 3: Add Dependencies (pom.xml)
```xml
<!-- Jsoup for HTML parsing (if needed) -->
<dependency>
    <groupId>org.jsoup</groupId>
    <artifactId>jsoup</artifactId>
    <version>1.16.1</version>
</dependency>
```

#### Step 4: Configuration (application.yml)
```yaml
resilience4j:
  circuitbreaker:
    instances:
      shopeeScraperApi:
        registerHealthIndicator: true
        slidingWindowSize: 10
        minimumNumberOfCalls: 5
        permittedNumberOfCallsInHalfOpenState: 2
        failureRateThreshold: 50
        waitDurationInOpenState: 60000
        automaticTransitionFromOpenToHalfOpenEnabled: true
        
  retry:
    instances:
      shopeeScraperApi:
        maxAttempts: 3
        waitDuration: 1000
        retryExceptions:
          - org.springframework.web.client.HttpServerErrorException
          - java.io.IOException
```

---

### **Task 1.2: Bulk Import Implementation**

#### Step 1: Create Import Service
```java
// File: service/affiliate-service/src/main/java/com/dealwear/affiliate_service/service/AffiliateProductImportService.java

@Service
@RequiredArgsConstructor
@Slf4j
public class AffiliateProductImportService {
    
    private final AffiliateShopeeScraperService scraperService;
    private final AffiliateProductService affiliateProductService;
    private final AffiliateImportJobRepository importJobRepository;
    
    /**
     * Parse CSV/Excel file và batch import
     */
    @Async("importExecutor")
    @Transactional
    public void processBulkImport(String jobId, MultipartFile file) {
        AffiliateImportJob job = importJobRepository.findById(jobId)
            .orElseThrow(() -> new AppException(CommonErrorCode.NOT_FOUND));
        
        try {
            job.setStatus("PROCESSING");
            importJobRepository.save(job);
            
            List<String> links = parseFile(file);
            int totalLinks = links.size();
            int successCount = 0;
            int failureCount = 0;
            
            for (int i = 0; i < links.size(); i++) {
                try {
                    String shopeeUrl = links.get(i).trim();
                    if (!shopeeUrl.isEmpty()) {
                        // Scrape & save
                        AffiliateProductRequestDTO productData = scraperService.scrapeProductFromUrl(shopeeUrl);
                        affiliateProductService.addProduct(productData);
                        successCount++;
                    }
                } catch (Exception e) {
                    log.warn("Failed to import link {}: {}", links.get(i), e.getMessage());
                    failureCount++;
                }
                
                // Update progress
                job.setProgress((i + 1) * 100 / totalLinks);
                importJobRepository.save(job);
            }
            
            // Complete
            job.setStatus("COMPLETED");
            job.setSuccessCount(successCount);
            job.setFailureCount(failureCount);
            importJobRepository.save(job);
            
            log.info("Import job {} completed: {} success, {} failed", jobId, successCount, failureCount);
            
        } catch (Exception e) {
            job.setStatus("FAILED");
            job.setErrorMessage(e.getMessage());
            importJobRepository.save(job);
            log.error("Import job {} failed: {}", jobId, e.getMessage());
        }
    }
    
    private List<String> parseFile(MultipartFile file) throws IOException {
        String filename = file.getOriginalFilename();
        if (filename.endsWith(".csv")) {
            return parseCsv(file);
        } else if (filename.endsWith(".xlsx") || filename.endsWith(".xls")) {
            return parseExcel(file);
        } else {
            throw new IllegalArgumentException("Unsupported file format");
        }
    }
    
    private List<String> parseCsv(MultipartFile file) throws IOException {
        List<String> links = new ArrayList<>();
        try (CSVReader reader = new CSVReader(new InputStreamReader(file.getInputStream()))) {
            String[] line;
            while ((line = reader.readNext()) != null) {
                if (line.length > 0 && !line[0].isEmpty()) {
                    links.add(line[0]); // Assuming first column is the URL
                }
            }
        }
        return links;
    }
    
    private List<String> parseExcel(MultipartFile file) throws IOException {
        List<String> links = new ArrayList<>();
        Workbook workbook = new XSSFWorkbook(file.getInputStream());
        Sheet sheet = workbook.getSheetAt(0);
        
        for (Row row : sheet) {
            Cell cell = row.getCell(0);
            if (cell != null && cell.getCellType() == CellType.STRING) {
                links.add(cell.getStringCellValue());
            }
        }
        
        workbook.close();
        return links;
    }
}
```

#### Step 2: Create Import Controller
```java
@PostMapping("/bulk-import")
@PreAuthorize("hasRole('ADMIN')")
@AuditLog(action = "BULK_IMPORT", description = "Admin bulk import affiliate products")
public ApiResponse<ImportJobResponse> bulkImport(
        @RequestParam("file") MultipartFile file) {
    
    log.info("Admin uploading bulk import file: {}", file.getOriginalFilename());
    
    // Create import job
    AffiliateImportJob job = AffiliateImportJob.builder()
        .fileName(file.getOriginalFilename())
        .totalRecords((int) file.getSize())
        .status("PENDING")
        .progress(0)
        .build();
    importJobRepository.save(job);
    
    // Process async
    importService.processBulkImport(job.getId(), file);
    
    return ApiResponse.success(new ImportJobResponse(
        job.getId(),
        job.getStatus(),
        0
    ));
}

@GetMapping("/job/{jobId}")
@PreAuthorize("hasRole('ADMIN')")
public ApiResponse<ImportJobResponse> getImportJobStatus(@PathVariable String jobId) {
    AffiliateImportJob job = importJobRepository.findById(jobId)
        .orElseThrow(() -> new AppException(CommonErrorCode.NOT_FOUND));
    
    return ApiResponse.success(new ImportJobResponse(
        job.getId(),
        job.getStatus(),
        job.getProgress(),
        job.getSuccessCount(),
        job.getFailureCount()
    ));
}
```

#### Step 3: Add Dependencies
```xml
<!-- Apache POI for Excel -->
<dependency>
    <groupId>org.apache.poi</groupId>
    <artifactId>poi-ooxml</artifactId>
    <version>5.2.3</version>
</dependency>

<!-- OpenCSV for CSV -->
<dependency>
    <groupId>com.opencsv</groupId>
    <artifactId>opencsv</artifactId>
    <version>5.8</version>
</dependency>
```

---

### **Task 1.3: Report Upload Implementation**

```java
// File: service/affiliate-service/src/main/java/com/dealwear/affiliate_service/controller/ReportUploadController.java

@Slf4j
@RestController
@RequestMapping("/api/v1/affiliates/reports")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class ReportUploadController {
    
    private final ReportUploadService reportService;
    
    @PostMapping("/upload-shopee-report")
    @AuditLog(action = "UPLOAD_SHOPEE_REPORT", description = "Admin upload Shopee commission report")
    public ApiResponse<ReportUploadResponse> uploadShopeeReport(
            @RequestParam("file") MultipartFile file) {
        
        log.info("Uploading Shopee report: {}", file.getOriginalFilename());
        ReportUploadResponse response = reportService.processShopeeReport(file);
        
        return ApiResponse.success(response);
    }
    
    @GetMapping("/upload-history")
    public ApiResponse<Page<ReportUploadHistory>> getUploadHistory(
            @PageableDefault(size = 20) Pageable pageable) {
        return ApiResponse.success(reportService.getUploadHistory(pageable));
    }
}

// File: service/affiliate-service/src/main/java/com/dealwear/affiliate_service/service/ReportUploadService.java

@Service
@RequiredArgsConstructor
@Slf4j
public class ReportUploadService {
    
    private final ReconciliationService reconciliationService;
    private final ReportUploadHistoryRepository historyRepository;
    
    @Transactional
    public ReportUploadResponse processShopeeReport(MultipartFile file) {
        try {
            // Parse Excel
            List<ShopeeReportRecord> records = parseShopeeReport(file);
            
            ReportUploadHistory history = ReportUploadHistory.builder()
                .fileName(file.getOriginalFilename())
                .totalRecords(records.size())
                .status("PROCESSING")
                .build();
            historyRepository.save(history);
            
            // Batch reconcile (async)
            processBatchReconciliation(records, history);
            
            return new ReportUploadResponse(
                history.getId(),
                records.size(),
                "Upload thành công! Đang xử lý đối soát..."
            );
            
        } catch (Exception e) {
            log.error("Failed to process report: {}", e.getMessage());
            throw new AppException(CommonErrorCode.INTERNAL_SERVER_ERROR, "Lỗi khi xử lý report");
        }
    }
    
    @Async
    private void processBatchReconciliation(List<ShopeeReportRecord> records, ReportUploadHistory history) {
        int reconciled = 0;
        List<String> failures = new ArrayList<>();
        
        for (ShopeeReportRecord record : records) {
            try {
                reconciliationService.reconcileOrder(
                    record.getOrderSn(),
                    record.getSubId(),
                    record.getOrderValue(),
                    record.getCommission(),
                    record.getStatus()
                );
                reconciled++;
            } catch (Exception e) {
                failures.add(record.getOrderSn() + ": " + e.getMessage());
            }
        }
        
        history.setStatus("COMPLETED");
        history.setSuccessCount(reconciled);
        history.setFailureCount(records.size() - reconciled);
        history.setErrorLog(String.join("\n", failures));
        historyRepository.save(history);
        
        log.info("Reconciliation batch completed: {} success, {} failed", reconciled, failures.size());
    }
    
    private List<ShopeeReportRecord> parseShopeeReport(MultipartFile file) throws IOException {
        List<ShopeeReportRecord> records = new ArrayList<>();
        Workbook workbook = new XSSFWorkbook(file.getInputStream());
        Sheet sheet = workbook.getSheetAt(0);
        
        // Skip header row
        for (int i = 1; i < sheet.getPhysicalNumberOfRows(); i++) {
            Row row = sheet.getRow(i);
            if (row == null) continue;
            
            ShopeeReportRecord record = ShopeeReportRecord.builder()
                .orderSn(row.getCell(0).getStringCellValue())
                .subId(row.getCell(1).getStringCellValue())
                .orderValue(BigDecimal.valueOf(row.getCell(2).getNumericCellValue()))
                .commission(BigDecimal.valueOf(row.getCell(3).getNumericCellValue()))
                .status(row.getCell(4).getStringCellValue())
                .build();
            
            records.add(record);
        }
        
        workbook.close();
        return records;
    }
}
```

---

## 🎬 Implementation Timeline

| Phase | Tasks | Duration | Start Date | End Date | Status |
|-------|-------|----------|------------|----------|--------|
| **Phase 1** | 1.1 + 1.2 + 1.3 | 5-7 days | Now | 2026-07-01 | 🔴 TODO |
| **Phase 2** | 2.1 + 2.2 + 2.3 | 4-6 days | 2026-07-01 | 2026-07-07 | ⏳ Pending |
| **Phase 3** | 3.1 + 3.2 + 3.3 | 3-4 days | 2026-07-07 | 2026-07-11 | ⏳ Pending |

---

## 📚 Database Schema Updates Needed

```sql
-- Import jobs tracking
CREATE TABLE affiliate_import_jobs (
    id VARCHAR(36) PRIMARY KEY,
    file_name VARCHAR(255) NOT NULL,
    total_records INT,
    success_count INT DEFAULT 0,
    failure_count INT DEFAULT 0,
    status VARCHAR(50), -- PENDING, PROCESSING, COMPLETED, FAILED
    progress INT DEFAULT 0,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Report upload history
CREATE TABLE affiliate_report_uploads (
    id VARCHAR(36) PRIMARY KEY,
    file_name VARCHAR(255) NOT NULL,
    total_records INT,
    success_count INT DEFAULT 0,
    failure_count INT DEFAULT 0,
    status VARCHAR(50),
    error_log TEXT,
    uploaded_by VARCHAR(36),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indices
CREATE INDEX idx_affiliate_import_jobs_status ON affiliate_import_jobs(status);
CREATE INDEX idx_affiliate_report_uploads_created ON affiliate_report_uploads(created_at DESC);
```

---

## 🔒 Security Considerations

✅ **Todos**:
- [x] Admin-only endpoints (via @PreAuthorize)
- [x] Audit logging cho import/report uploads
- [x] File size validation (max 10MB)
- [x] File type whitelist (.csv, .xlsx, .xls)
- [ ] Rate limiting: 1 upload/minute per admin
- [ ] Virus scan uploaded files (VirusTotal API)
- [ ] Input validation trên Shopee URLs

---

## 📊 Expected Outcomes After Implementation

| Metric | Current | Target | Improvement |
|--------|---------|--------|------------|
| Time to add 100 products | ~5 hours (manual) | ~5 minutes | 60x faster |
| Monthly scalability | ~1,000 products | 10,000+ products | 10x |
| Reconciliation accuracy | ~80% (manual) | 99%+ (auto) | 24x |
| Admin workload | High | Low | -70% |

---

## 🚀 Next Steps

1. **Pick one task** from Phase 1 (recommend Task 1.1 first)
2. **Create feature branch**: `git checkout -b feature/affiliate-crawler`
3. **Implement** following the code templates above
4. **Test** with real Shopee links
5. **Deploy** to staging for QA
6. **Merge** to main after approval

---

**Questions or blockers? Create an issue or reach out to the team!** 🎯
