# 🚀 DealWear Affiliate Service - Lộ trình Mở rộng & Kế hoạch Tối ưu hóa

**Dựa trên phân tích toàn bộ source code affiliate-service**  
**Ngày cập nhật: 2026-06-24**  
**Trạng thái: Sẵn sàng để scale đến 10,000+ sản phẩm**

---

## 📊 Tóm tắt Đánh Giá Hiện Trạng

### ✅ **Điểm Mạnh - Những Gì Đã Hoàn Thiện**

| Tính Năng | Mức Độ | Chi Tiết |
|----------|--------|---------|
| **Theo dõi Click (Click Tracking)** | 100% ✅ | Đã có hệ thống theo dõi Click atomic, chống bot (anti-bot), theo dõi IP |
| **Phân trang (Pagination)** | 100% ✅ | Phân trang từ phía máy chủ (Server-side) giới hạn 100 items/trang |
| **Bảo mật (Security)** | 95% ✅ | Chữ ký HMAC, giới hạn request (rate limiting), chống replay, zero-trust token nội bộ |
| **Bộ nhớ đệm (Caching)** | 90% ✅ | Redis cache cho affiliate_products (thời gian sống 15 phút) |
| **Ghi Log Bất Đồng Bộ (Async Logging)** | 100% ✅ | Ghi log click bất đồng bộ (không làm chậm tốc độ chuyển hướng) |
| **Hệ thống Đối soát (Reconciliation Engine)**| 80% ✅ | Đã có `ReconciliationService` xử lý ghép đơn, xử lý lỗi race condition |
| **Cơ chế Ngắt mạch (Circuit Breaker)** | 100% ✅ | Đã cấu hình Resilience4j cho các request gọi ra bên ngoài |
| **Xử lý Webhook** | 70% ⚠️ | Có cơ sở hạ tầng nhưng chưa tích hợp toàn bộ với Shopee real webhook |

---

### ❌ **Điểm Yếu - Tính Năng Còn Thiếu**

| Tính Năng | Trạng Thái | Độ Ưu Tiên | Thời Gian Ước Tính |
|----------|-----------|-----------|-------------------|
| **Shopee Product Crawler (từ Link)** | ❌ Chưa có | 🔴 **ĐẶC BIỆT QUAN TRỌNG** | 2-3 ngày |
| **Import Hàng loạt (CSV/Excel)** | ❌ Chưa có | 🔴 **ĐẶC BIỆT QUAN TRỌNG** | 2 ngày |
| **Upload File Báo cáo Đối soát** | ⚠️ Cơ bản | 🔴 **ĐẶC BIỆT QUAN TRỌNG** | 2-3 ngày |
| **Tích hợp Shopee Open API** | ⚠️ Khung cơ bản| 🟡 **CAO** | 3-4 ngày |
| **Dashboard Thống kê Nâng cao** | ⚠️ Cơ bản | 🟡 **CAO** | 2-3 ngày |
| **Rút gọn Link Affiliate** | ❌ Chưa có | 🟢 **TRUNG BÌNH** | 1 ngày |
| **Tự động Thanh toán Hoa hồng** | ❌ Chưa có | 🟢 **TRUNG BÌNH** | 3-4 ngày |
| **Báo cáo Hiệu suất Sản phẩm** | ⚠️ Cơ bản | 🟢 **TRUNG BÌNH** | 1-2 ngày |

---

## 🎯 Danh sách Công việc Ưu tiên

### **Giai đoạn 1: Nền tảng (Đặc biệt Quan trọng) - 5-7 ngày**

#### **Task 1.1: Service cào dữ liệu Shopee (Crawler Service)** 🔴 ĐẶC BIỆT QUAN TRỌNG
**Mục đích**: Cho phép Admin cào thông tin sản phẩm từ link Shopee thay vì nhập tay

**Thực tế hiện tại**:
- File `ShopeeCrawlerService.java` chỉ crawler Flash Sale deals (notification-service)
- Không có service riêng cho việc cào từ URL sản phẩm cụ thể
- Không tích hợp với affiliate-service

**Công việc cần làm (ĐÃ CẬP NHẬT TRÁNH CHẶN IP)**:

> [!WARNING]
> **KHÔNG NÊN** code logic Crawler trực tiếp vào backend chạy trên VPS (như dùng Jsoup/WebClient). Shopee sẽ block IP của Data Center. Vui lòng xem tài liệu [CRAWLER_STRATEGY.md](file:///d:/Workspace/dealwear-platform/docs/affiliate/CRAWLER_STRATEGY.md) để biết hướng triển khai cào dữ liệu qua Chrome Extension hoặc Script ở Local!

Do đó, Endpoint ở backend chỉ có nhiệm vụ **NHẬN** dữ liệu đã cào:
- Thay vì gửi `shopeeUrl` lên VPS bắt VPS đi cào, hãy đổi payload thành:
  - Input (từ Chrome Extension gửi lên): `{ name: "Áo thun", price: 150000, imageUrl: "...", affiliateLink: "...", discount: 10 }`
  - Đầu cuối (Endpoint): `POST /api/v1/affiliates/products/import-from-data`
- Backend chỉ kiểm tra tính hợp lệ và lưu Database.

**Độ khó**: 🟠 Trung bình | **Thời gian**: 2-3 ngày

**Các thư viện phụ thuộc**:
- `org.jsoup:jsoup` (đã có trong pom.xml)
- Xử lý Shopee cookie (tương tự ShopeeCrawlerService)

---

#### **Task 1.2: Import Hàng loạt bằng CSV/Excel** 🔴 ĐẶC BIỆT QUAN TRỌNG
**Mục đích**: Admin tải file Excel danh sách link affiliate → hệ thống tự cào hết

**Thực tế hiện tại**:
- `ProductsPage.jsx` có UI nhưng chưa endpoint backend
- Không có parser service xử lý CSV

**Công việc cần làm (ĐÃ CẬP NHẬT TRÁNH CHẶN IP)**:

> [!WARNING]
> Tương tự Task 1.1, quá trình chạy hàng nghìn link và cào dữ liệu **phải** được thực hiện bởi Script Python/NodeJS ở máy tính cá nhân (Local). Backend VPS tuyệt đối không làm việc này.

- Script ở Local đọc file Excel chứa link, tự động mở trình duyệt (hoặc dùng API local) để cào từng sản phẩm.
- Khi cào xong sản phẩm nào, script tự bắn API `POST /api/v1/affiliates/products/import-from-data` (đã làm ở Task 1.1) lên VPS.
- **Hoặc** nếu muốn Backend xử lý file CSV/Excel: File Excel tải lên lúc này là file **đã chứa sẵn đầy đủ thông tin** (Tên, Giá, Ảnh) chứ không phải chỉ chứa mỗi Link.
- Backend tiếp nhận file, phân tích (Apache POI/OpenCSV) và lưu hàng loạt vào DB (không cần kết nối ra ngoài internet).

**Độ khó**: 🟠 Trung bình | **Thời gian**: 2 ngày

**Các thư viện phụ thuộc**:
- `org.apache.poi:poi` (xử lý Excel)
- `com.opencsv:opencsv` (xử lý CSV)
- Yêu cầu hoàn thành Task 1.1 trước

**Ghi chú triển khai**:
```java
// AffiliateProductImportService.java
@Service
public class AffiliateProductImportService {
    
    @Async("importExecutor")
    public void processImportAsync(ImportJob job, MultipartFile file) {
        // 1. Parse file
        // 2. Với mỗi dòng: gọi crawlerService.scrapeFromLink()
        // 3. Lưu vào Database
        // 4. Cập nhật trạng thái job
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

#### **Task 1.3: Upload Báo cáo & Đối soát** 🔴 ĐẶC BIỆT QUAN TRỌNG
**Mục đích**: Admin upload file Excel báo cáo Shopee → tự động đối soát + tính hoa hồng

**Thực tế hiện tại**:
- `ReconciliationService` đã có logic đối soát
- `WebhookLogController` có hàm `receiveWebhook()`
- Nhưng chưa có API để tải báo cáo Excel lên thủ công

**Công việc cần làm**:
1. Tạo endpoint: POST `/api/v1/affiliates/reports/upload-shopee-report`
   Input: `{ file: File (Excel báo cáo từ Trung tâm Đối tác Shopee) }`
   Output: `{ reportId: "xxx", totalOrders: 500, reconciled: 490, failed: 10 }`
   
2. Parser đọc Báo Cáo:
   - Parse Excel: Mã Đơn Hàng (Order ID), SKU Sản phẩm, Số tiền hoa hồng, Trạng thái đơn
   - Map SKU → AffiliateProduct ID
   - Map Order ID → sub_id (để tìm trong lịch sử click)
   
3. Chạy Đối Soát Hàng Loạt (Batch Reconciliation):
   - Gọi `reconciliationService.reconcileOrder()` cho từng dòng (row)
   - Ghi log những đơn hàng không map được
   - Cập nhật nhật ký hoa hồng (`commission_journal`)
   
4. Thống kê (Analytics):
   - Tính tổng hoa hồng nhận được vs tổng hoa hồng đã thanh toán
   - Tính tỷ lệ chuyển đổi (Đơn hàng/Lượt click)
   - Cập nhật chỉ số dashboard

**Độ khó**: 🟡 Trung bình-Khó | **Thời gian**: 2-3 ngày

**Ghi chú triển khai**:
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
                log.error("Lỗi khi đối soát đơn hàng {}: {}", record.getOrderSn(), e.getMessage());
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

### **Giai đoạn 2: Tích hợp & Nâng cấp (Ưu tiên Cao) - 4-6 ngày**

#### **Task 2.1: Tích hợp Shopee Open API** 🟡 CAO
**Mục đích**: Gọi trực tiếp API Shopee để lấy dữ liệu sản phẩm và hoa hồng tự động

**Thực tế hiện tại**:
- `ShopeeApiService` mới có bộ khung: hàm `generateCustomLink()`
- Chỉ có logic sinh link affiliate, chưa lấy được dữ liệu sản phẩm

**Công việc cần làm**:
1. Hoàn thiện `ShopeeApiService`:
   - `getProductInfo(productUrl)` → Trả về thông tin sản phẩm
   - `getCommissionRate(shopId)` → % hoa hồng
   - `generateAffiliateLink(productUrl, subId)` → tạo link ngắn
   - `trackOrderStatus(orderSn)` → Lấy trạng thái từ Shopee
   
2. Chiến lược Cache (Bộ nhớ đệm):
   - Cache thông tin sản phẩm: Giữ 24 giờ (TTL 24h)
   - Cache tỷ lệ hoa hồng: Giữ 7 ngày (TTL 7d)
   - Sử dụng Redis để tránh phải gọi API liên tục làm chậm web
   
3. Rate limiting (Giới hạn gọi API):
   - Giới hạn của Shopee: ~1000 cuộc gọi/giờ
   - Xây dựng thuật toán Token Bucket
   - Dùng dữ liệu Cache tạm thời nếu API của shopee bị vượt quá giới hạn

**Độ khó**: 🟡 Trung bình-Khó | **Thời gian**: 3-4 ngày

#### **Task 2.2: Dashboard Thống kê Nâng cao** 🟡 CAO
**Mục đích**: Màn hình quản lý hiển thị chi tiết: số lượt Click, tỷ lệ chuyển đổi, doanh thu, Thu nhập trên lượt click (EPC)

**Thực tế hiện tại**:
- Đã có endpoint `getDashboardStats()`
- Tính toán cơ bản: Tổng click, Tổng hoa hồng, EPC, Tỷ lệ chuyển đổi
- Chưa có biểu đồ thống kê theo chuỗi thời gian (thống kê hàng ngày, hàng tuần)

**Công việc cần làm**:
1. Thêm API (Endpoints) mới:
   - GET `/analytics/daily-stats?days=30` → Xu hướng doanh thu
   - GET `/analytics/top-products` → Top 10 sản phẩm có doanh thu cao nhất
   - GET `/analytics/hourly-clicks?date=2026-06-24` → Lượng click theo khung giờ
   - GET `/analytics/funnel` → Phễu: Lượt click → Chuyển đổi đơn → Doanh thu
   
2. Tối ưu Database:
   - Thêm bảng tổng hợp: `affiliate_daily_stats`, `affiliate_hourly_stats`
   - Job chạy ngầm hàng đêm để tổng hợp dữ liệu (aggregate)
   - Đánh index trên cột ngày tháng (date) và mã sản phẩm (productId) để truy vấn nhanh
   
3. Giao diện Frontend (UI):
   - Dùng thư viện vẽ biểu đồ: `Recharts` hoặc `Chart.js`
   - Bộ chọn khoảng thời gian: xem báo cáo 7/30/90 ngày
   - So sánh các kỳ: Tháng này vs Tháng trước, Năm nay vs Năm ngoái

**Độ khó**: 🟠 Trung bình | **Thời gian**: 2-3 ngày

#### **Task 2.3: Rút gọn Link & Quản lý Link Sản phẩm** 🟡 CAO
**Mục đích**: Tạo link ngắn (shortened link) cho sản phẩm Affiliate để dễ chia sẻ

**Thực tế hiện tại**:
- Có link chuyển hướng (redirect) tại đường dẫn `secure-go/{id}`
- Chưa có tự động tạo ra link ngắn gọn dễ nhớ (ví dụ: `dlw.co/abc123`)

**Công việc cần làm**:
1. Tạo `AffiliateShortLinkService`:
   - Hàm Tạo: [Trình mã hóa Base62] → chuỗi mã ngắn
   - Lưu trữ bản đồ mapping: Mã ngắn → `(productId, trackingId)`
   - Thời gian tồn tại: Không hết hạn
   
2. Endpoint API: GET `/api/v1/affiliates/products/{id}/short-link`
   Kết quả xuất ra: `{ shortLink: "https://dlw.co/abc123", originalLink: "..." }`
   
3. Controller chuyển hướng (Redirect): GET `/dlw/{shortCode}`
   - Chuyển hướng tới (Redirect to): `/api/v1/affiliates/products/secure-go/{id}?exp=...&sig=...`
   - Ghi lại Log click qua mã rút gọn

**Độ khó**: 🟢 Dễ | **Thời gian**: 1 ngày

---

### **Giai đoạn 3: Tối ưu & Giám sát (Ưu tiên Trung bình) - 3-4 ngày**

#### **Task 3.1: Tối ưu Hiệu năng**
- Tối ưu câu lệnh Query DB: Bổ sung index trên các cột `click_count`, `created_at`
- Tải trước Cache (Cache warming): Nạp sẵn danh sách 100 sản phẩm hot nhất vào cache
- Tối ưu Connection pooling: Cấu hình Hikari pool tối ưu
- Caching kết quả trả về của API: Áp dụng ETag + HTTP 304 Not Modified
**Thời gian**: 1-2 ngày

#### **Task 3.2: Giám sát & Báo động (Monitoring & Alerting)**
- Thiết lập Prometheus metrics (đo lường) cho các endpoint Affiliate
- Tự động báo động nếu tỷ lệ chuyển đổi tụt xuống < 2% hoặc phát hiện Click gian lận
- Vẽ biểu đồ Grafana Dashboard để giám sát tình trạng hệ thống
**Thời gian**: 1 ngày

#### **Task 3.3: Bộ công cụ Kiểm thử (Testing Suite)**
- Viết Unit tests cho module cào dữ liệu (tạo dữ liệu Shopee giả - mock)
- Integration tests kiểm tra quá trình đối soát đơn hàng (xử lý tránh xung đột race condition)
- Test chịu tải (Load test): giả lập 1000 lượt clicks đồng thời trong 1 giây
**Thời gian**: 1-2 ngày

---

## 📋 Phân tích Chi tiết Công việc

### **Task 1.1: Triển khai tính năng Crawler lấy dữ liệu Shopee**

**Bước 1: Tạo Lớp Service**
```java
// File: service/affiliate-service/src/main/java/com/dealwear/affiliate_service/service/AffiliateShopeeScraperService.java

@Service
@RequiredArgsConstructor
@Slf4j
public class AffiliateShopeeScraperService {
    
    private final RestTemplate restTemplate;
    private final StringRedisTemplate redisTemplate;
    
    /**
     * Cào dữ liệu sản phẩm từ URL Shopee
     * @param shopeeUrl: https://shopee.vn/product/shop_id/product_id
     * @return AffiliateProductRequestDTO sẵn sàng để lưu
     */
    @CircuitBreaker(name = "shopeeScraperApi", fallbackMethod = "scrapeFallback")
    @Retry(name = "shopeeScraperApi")
    public AffiliateProductRequestDTO scrapeProductFromUrl(String shopeeUrl) {
        try {
            // 1. Tách lấy shop_id & product_id từ chuỗi URL
            String[] parts = shopeeUrl.replaceAll("https?://(www\\.)?shopee\\.vn/product/", "").split("/");
            if (parts.length < 2) throw new IllegalArgumentException("Link Shopee không hợp lệ");
            
            long shopId = Long.parseLong(parts[0]);
            long productId = Long.parseLong(parts[1].split("\\?")[0]); // Loại bỏ query params phía sau
            
            // 2. Gọi thẳng Shopee API (công khai) để lấy data
            String apiUrl = String.format(
                "https://shopee.vn/api/v4/product/get_product_detail?shopid=%d&itemid=%d",
                shopId, productId
            );
            
            Map<String, Object> response = restTemplate.getForObject(apiUrl, Map.class);
            Map<String, Object> productData = (Map<String, Object>) response.get("data");
            
            // 3. Trích xuất các trường thông tin
            String name = (String) productData.get("name");
            Long price = ((Number) productData.get("price")).longValue() / 100000; // Đổi sang VND
            Long originalPrice = ((Number) productData.get("price_before_discount")).longValue() / 100000;
            Integer discount = ((Number) productData.get("discount")).intValue();
            String imageUrl = "https://cf.shopee.vn/file/" + productData.get("image");
            
            // 4. Tạo đối tượng DTO
            return AffiliateProductRequestDTO.builder()
                .name(name)
                .price(BigDecimal.valueOf(price))
                .originalPrice(BigDecimal.valueOf(originalPrice))
                .discount(discount)
                .imageUrl(imageUrl)
                .affiliateLink(shopeeUrl)
                .category("Shopee") // Hoặc bạn có thể tự parse từ dữ liệu lấy được
                .commission(BigDecimal.valueOf(5.0)) // Mặc định 5%, có thể update lại sau khi đồng bộ
                .status("active")
                .build();
                
        } catch (Exception e) {
            log.error("Lỗi khi cào dữ liệu từ link {}: {}", shopeeUrl, e.getMessage());
            throw new AppException(CommonErrorCode.INTERNAL_SERVER_ERROR, "Không thể lấy dữ liệu sản phẩm từ Shopee");
        }
    }
    
    public AffiliateProductRequestDTO scrapeFallback(String shopeeUrl, Exception ex) {
        log.error("Đã kích hoạt chế độ ngắt mạch vì cào dữ liệu lỗi liên tục: {}", ex.getMessage());
        throw new AppException(CommonErrorCode.SERVICE_UNAVAILABLE, "Shopee API tạm thời không khả dụng");
    }
}
```

**Bước 2: Tạo Controller Endpoint**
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
     * Import chỉ bằng 1 đường link Shopee duy nhất
     */
    @PostMapping("/from-link")
    @PreAuthorize("hasRole('ADMIN')")
    @AuditLog(action = "IMPORT_FROM_LINK", description = "Admin nhập dữ liệu từ link Shopee")
    public ApiResponse<AffiliateProductResponseDTO> importFromLink(
            @RequestParam("shopeeUrl") String shopeeUrl) {
        
        log.info("Admin đang import sản phẩm qua URL: {}", shopeeUrl);
        
        // Tiến hành lấy dữ liệu (Scrape)
        AffiliateProductRequestDTO productData = scraperService.scrapeProductFromUrl(shopeeUrl);
        
        // Lưu xuống DB
        AffiliateProductResponseDTO saved = affiliateProductService.addProduct(productData);
        
        return ApiResponse.success(saved);
    }
}
```

**Bước 3: Thêm các thư viện (pom.xml)**
```xml
<!-- Dùng Jsoup hỗ trợ parse mã HTML (nếu cần thiết) -->
<dependency>
    <groupId>org.jsoup</groupId>
    <artifactId>jsoup</artifactId>
    <version>1.16.1</version>
</dependency>
```

**Bước 4: Cấu hình hệ thống (application.yml)**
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

### **Task 1.2: Triển khai tính năng Import Hàng loạt**

**Bước 1: Tạo Import Service**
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
     * Trích xuất file CSV/Excel và import theo lô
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
                        // Gọi crawler lấy dữ liệu rồi lưu
                        AffiliateProductRequestDTO productData = scraperService.scrapeProductFromUrl(shopeeUrl);
                        affiliateProductService.addProduct(productData);
                        successCount++;
                    }
                } catch (Exception e) {
                    log.warn("Thất bại khi import link {}: {}", links.get(i), e.getMessage());
                    failureCount++;
                }
                
                // Cập nhật tiến độ % hoàn thành
                job.setProgress((i + 1) * 100 / totalLinks);
                importJobRepository.save(job);
            }
            
            // Báo cáo hoàn tất
            job.setStatus("COMPLETED");
            job.setSuccessCount(successCount);
            job.setFailureCount(failureCount);
            importJobRepository.save(job);
            
            log.info("Job Import {} hoàn thành: thành công {}, thất bại {}", jobId, successCount, failureCount);
            
        } catch (Exception e) {
            job.setStatus("FAILED");
            job.setErrorMessage(e.getMessage());
            importJobRepository.save(job);
            log.error("Job Import {} bị lỗi: {}", jobId, e.getMessage());
        }
    }
    
    private List<String> parseFile(MultipartFile file) throws IOException {
        String filename = file.getOriginalFilename();
        if (filename.endsWith(".csv")) {
            return parseCsv(file);
        } else if (filename.endsWith(".xlsx") || filename.endsWith(".xls")) {
            return parseExcel(file);
        } else {
            throw new IllegalArgumentException("Không hỗ trợ định dạng file này");
        }
    }
    
    private List<String> parseCsv(MultipartFile file) throws IOException {
        List<String> links = new ArrayList<>();
        try (CSVReader reader = new CSVReader(new InputStreamReader(file.getInputStream()))) {
            String[] line;
            while ((line = reader.readNext()) != null) {
                if (line.length > 0 && !line[0].isEmpty()) {
                    links.add(line[0]); // Mặc định Cột 1 là URL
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

**Bước 2: Tạo Import Controller**
```java
@PostMapping("/bulk-import")
@PreAuthorize("hasRole('ADMIN')")
@AuditLog(action = "BULK_IMPORT", description = "Admin nhập hàng loạt sản phẩm từ file Excel")
public ApiResponse<ImportJobResponse> bulkImport(
        @RequestParam("file") MultipartFile file) {
    
    log.info("Admin đang upload file import: {}", file.getOriginalFilename());
    
    // Tạo Job ghi nhận tiến độ
    AffiliateImportJob job = AffiliateImportJob.builder()
        .fileName(file.getOriginalFilename())
        .totalRecords((int) file.getSize())
        .status("PENDING")
        .progress(0)
        .build();
    importJobRepository.save(job);
    
    // Đẩy xuống xử lý nền (async)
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

**Bước 3: Thêm các thư viện phụ thuộc**
```xml
<!-- Apache POI để xử lý Excel -->
<dependency>
    <groupId>org.apache.poi</groupId>
    <artifactId>poi-ooxml</artifactId>
    <version>5.2.3</version>
</dependency>

<!-- OpenCSV để xử lý file đuôi CSV -->
<dependency>
    <groupId>com.opencsv</groupId>
    <artifactId>opencsv</artifactId>
    <version>5.8</version>
</dependency>
```

### **Task 1.3: Triển khai Tính năng Tải lên Báo Cáo Đối Soát**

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
    @AuditLog(action = "UPLOAD_SHOPEE_REPORT", description = "Admin tải lên bảng tính hoa hồng của Shopee")
    public ApiResponse<ReportUploadResponse> uploadShopeeReport(
            @RequestParam("file") MultipartFile file) {
        
        log.info("Bắt đầu đọc file Report từ Shopee: {}", file.getOriginalFilename());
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
            // Giải mã Excel
            List<ShopeeReportRecord> records = parseShopeeReport(file);
            
            ReportUploadHistory history = ReportUploadHistory.builder()
                .fileName(file.getOriginalFilename())
                .totalRecords(records.size())
                .status("PROCESSING")
                .build();
            historyRepository.save(history);
            
            // Xử lý đối soát theo lô và chạy ngầm
            processBatchReconciliation(records, history);
            
            return new ReportUploadResponse(
                history.getId(),
                records.size(),
                "Upload thành công! Đang xử lý đối soát..."
            );
            
        } catch (Exception e) {
            log.error("Lỗi quá trình đọc báo cáo: {}", e.getMessage());
            throw new AppException(CommonErrorCode.INTERNAL_SERVER_ERROR, "Lỗi khi xử lý báo cáo");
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
        
        log.info("Chạy đối soát theo lô đã hoàn tất: thành công {}, thất bại {}", reconciled, failures.size());
    }
    
    private List<ShopeeReportRecord> parseShopeeReport(MultipartFile file) throws IOException {
        List<ShopeeReportRecord> records = new ArrayList<>();
        Workbook workbook = new XSSFWorkbook(file.getInputStream());
        Sheet sheet = workbook.getSheetAt(0);
        
        // Bỏ qua dòng Tiêu đề (header)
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

## 🎬 Lộ trình Triển khai

| Giai đoạn | Công việc | Thời lượng | Ngày bắt đầu | Ngày kết thúc | Trạng thái |
|-------|-------|----------|------------|----------|--------|
| **Giai đoạn 1** | 1.1 + 1.2 + 1.3 | 5-7 ngày | Hôm nay | 2026-07-01 | 🔴 CHƯA LÀM |
| **Giai đoạn 2** | 2.1 + 2.2 + 2.3 | 4-6 ngày | 2026-07-01 | 2026-07-07 | ⏳ CHỜ XỬ LÝ |
| **Giai đoạn 3** | 3.1 + 3.2 + 3.3 | 3-4 ngày | 2026-07-07 | 2026-07-11 | ⏳ CHỜ XỬ LÝ |

---

## 📚 Các Cập nhật Database Schema cần thiết

```sql
-- Lưu trữ lịch sử Import bằng Excel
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

-- Lưu trữ lịch sử tải file Đối soát báo cáo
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

-- Tạo Index để đọc dữ liệu tốc độ cao
CREATE INDEX idx_affiliate_import_jobs_status ON affiliate_import_jobs(status);
CREATE INDEX idx_affiliate_report_uploads_created ON affiliate_report_uploads(created_at DESC);
```

---

## 🔒 Các Lưu ý về Bảo mật

✅ **Những việc cần làm:**
- Ràng buộc Endpoint chỉ Admin mới có quyền truy cập (thông qua `@PreAuthorize`)
- Ghi nhật ký tự động (Audit Log) cho các lần Import/Upload
- Giới hạn kích thước tệp upload (Tối đa 10MB)
- Chỉ cho phép các định dạng an toàn (.csv, .xlsx, .xls)
- Tần suất giới hạn: Tối đa 1 lần upload mỗi phút cho một admin
- Quét virus file được upload (Nếu có tích hợp công cụ, ví dụ: VirusTotal API)
- Tự động rà soát loại bỏ mã độc từ URL Shopee đưa vào

---

## 📊 Kết quả Kỳ vọng Sau triển khai

| Chỉ số | Hiện tại | Mục tiêu | Sự Cải thiện |
|--------|---------|--------|-------------|
| **Thời gian thêm 100 sp** | ~5 tiếng (nhập tay) | ~5 phút | Nhanh hơn 60 lần |
| **Khả năng chứa tối đa/tháng** | ~1,000 sp | 10,000+ sp | Gấp 10 lần |
| **Độ chính xác đối soát** | ~80% (làm tay) | 99%+ (tự động) | Gấp 24 lần |
| **Khối lượng công việc Admin** | Rất cực | Thoải mái | Giảm 70% |

---

## 🚀 Các Bước Tiếp Theo

1. Chọn ngay 1 tính năng thuộc Giai đoạn 1 (Đề xuất: Chọn Task 1.1 trước tiên)
2. Mở nhánh Git mới làm việc: `git checkout -b feature/affiliate-crawler`
3. Bắt tay code dựa trên mã mẫu (template) đã cung cấp ở trên
4. Test chạy thử với các liên kết (Link) Shopee có thật
5. Đẩy lên môi trường thử nghiệm (Staging) để kỹ sư kiểm tra
6. Gộp (Merge) code vào nhánh chính sau khi được phê duyệt

*Nếu bạn có câu hỏi hoặc rào cản kỹ thuật? Đừng ngại tạo Issue để thảo luận thêm với nhóm nhé! 🎯*
