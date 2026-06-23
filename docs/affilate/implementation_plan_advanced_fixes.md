# Kế hoạch Tối ưu: Ngăn chặn Sập Dây Chuyền & Mất Dữ Liệu

Chào bạn, 4 vấn đề bạn đưa ra thực sự là những bài toán kinh điển của các hệ thống Microservices quy mô lớn. Mình đã soi rọi toàn bộ code của `affiliate-service` và dưới đây là kết quả kiểm tra thực tế:

## 1. Vấn đề 1: Hiệu ứng Domino khi Shopee sập (Cascading Failures)
- **Tình trạng:** ❌ **CHƯA GIẢI QUYẾT TRIỆT ĐỂ.**
- **Phân tích:** Mặc dù thư viện Resilience4j đã được cài đặt và file `application.yml` đã có cấu hình (sliding window, failure rate...), nhưng trong job kiểm tra link chết `AffiliateSyncJob.java`, hệ thống vẫn đang dùng `java.net.http.HttpClient` gọi HTTP thuần túy với timeout 5s. Nếu Shopee treo lâu, tài nguyên của bạn vẫn bị kẹt chờ đợi.
- **Giải pháp đề xuất:** 
  - Bọc khối mã gọi HTTP trong `AffiliateSyncJob` bằng `@CircuitBreaker(name = "shopeeService")`.
  - Nếu Shopee lỗi > 50%, ngắt mạch lập tức, bỏ qua việc cập nhật link chết trong đêm đó để cứu server.

## 2. Vấn đề 2: Bốc hơi dữ liệu khi Deploy (Graceful Shutdown)
- **Tình trạng:** ❌ **CHƯA GIẢI QUYẾT.**
- **Phân tích:** File `application.yml` hiện tại hoàn toàn chưa có cấu hình tắt an toàn. Khi bạn restart Docker/Server, các click log đang nằm trong `clickTrackingExecutor` sẽ bốc hơi.
- **Giải pháp đề xuất:** Bổ sung ngay 2 dòng cấu hình này vào `application.yml`:
  ```yaml
  server:
    shutdown: graceful
  spring:
    task:
      execution:
        shutdown:
          await-termination: true
          await-termination-period: 30s
  ```

## 3. Vấn đề 3: "Mù" thông số Môi trường (Blind Spot)
- **Tình trạng:** ✅ **ĐÃ GIẢI QUYẾT.**
- **Phân tích:** Mình đã kiểm tra `pom.xml` và `application.yml`. Hệ thống đã có sẵn `spring-boot-starter-actuator` và `micrometer-registry-prometheus`. Các endpoint `/api/actuator/prometheus` đã được mở. Bạn chỉ việc cắm Grafana vào url này là dashboard sẽ hiện lên ngay lập tức. Không cần sửa code gì thêm!

## 4. Vấn đề 4: Tắc nghẽn DB do Log phình to (Slow Query)
- **Tình trạng:** ✅ **ĐÃ GIẢI QUYẾT.**
- **Phân tích:** Trong Entity `AffiliateClickLog.java`, composite index đã được khai báo chuẩn xác: `@Index(name = "idx_click_logs_product_clicked", columnList = "productId, clickedAt")`. Database sẽ tìm kiếm cực nhanh khi filter dashboard, không bị tình trạng quét cả bảng (Full Table Scan). Không cần sửa thêm.

---

## User Review Required
> [!IMPORTANT]
> Tổng kết lại: Vấn đề 3 và 4 đã được làm rất tốt. Tuy nhiên Vấn đề 1 và 2 đang bị bỏ ngỏ. Bạn có muốn mình triển khai code fix ngay Vấn đề 1 (Bọc CircuitBreaker cho Shopee Job) và Vấn đề 2 (Cấu hình Graceful Shutdown) để hoàn thiện nốt không?
