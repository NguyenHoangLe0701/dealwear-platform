# 📊 HƯỚNG DẪN 5 QUY TẮC VÀNG LOGGING & GIÁM SÁT HỆ THỐNG TRÊN GRAFANA & LOKI

Document Path: `docs/grafana/GRAFANA_LOGGING_AND_OBSERVABILITY_GUIDE.md`  
Target Audience: DevOps Engineers, Backend Developers, System Administrators  
System Scope: DealWear Microservices Platform (`gateway`, `auth-service`, `product-service`, `affiliate-service`, `notification-service`)

---

## 🎯 I. TỔNG QUAN VỀ KỶ NGUYÊN LOGGING HIỆN ĐẠI

Khi hệ thống gặp sự cố production lúc 3h sáng hoặc người dùng báo lỗi ngầm mà không có thông tin chi tiết, **Log là cứu cánh duy nhất**. 

Trong kiến trúc **Microservices & Distributed Systems** hiện đại, phương pháp logging truyền thống (in text tự do ra file `.log`, in rời rạc từng dòng) đã hoàn toàn phá sản. Thay vào đó, hệ thống cần áp dụng chuẩn **Structured JSON Logging**, **Wide Events**, và **Correlation IDs** để thu gom tập trung lên **Grafana & Loki**.

---

## 🏆 II. 5 QUY TẮC VÀNG LOGGING (5 GOLDEN RULES MATRIX)

| # | Quy Tắc | Mục Đích Bắt Lỗi | Cách Thực Thi Trong Code | Lợi Ích Trên Grafana / Loki |
|---|---|---|---|---|
| **1** | **Gán `Request-ID`** | Nối gom mọi dòng log của cùng 1 request xuyên suốt các microservices. | Middleware/Filter đọc header `X-Request-ID` (hoặc sinh UUID), nạp vào `MDC.put("requestId", ...)` và đẩy sang Header response. | Tìm kiếm 1 câu lệnh `{service=~".*"} |= "req-8f92a1"` hiển thị toàn bộ dấu vết từ Gateway $\rightarrow$ Auth $\rightarrow$ Database. |
| **2** | **Wide Event** | Gom toàn bộ context của 1 request vào **ĐÚNG 1 DÒNG JSON DỰ NĂNG**. | Thay vì log 13 dòng rải rác, emit 1 Wide Event JSON khi request hoàn tất chứa: status, duration_ms, user_id, db_queries, cache_hit... | Query structured data trên Grafana theo thuộc tính dạng JSON: `{app="gateway"} \| json \| duration_ms > 500`. |
| **3** | **Chọn Level Đúng** | Phân định đúng mức độ nghiêm trọng. **Input user sai (400) KHÔNG PHẢI ERROR**. | - `DEBUG`: Chi tiết dev.<br>- `INFO`: Sự kiện chuẩn (login, order).<br>- `WARN`: Fallback, slow query.<br>- `ERROR`: DB die, timeout, 5xx.<br>- `FATAL`: Crash app. | Tránh nhiễu Alert (Alert Fatigue). Grafana chỉ bắn thông báo Telegram/Slack khi có `ERROR` hoặc HTTP 5xx thật sự. |
| **4** | **Redact Tại Nguồn** | Bảo vệ secret/PII, che giấu thông tin nhạy cảm TRƯỚC KHI ghi log. | Cấu hình Pattern Filter trên Logback/Winston tự động mask `password`, `token`, `cardNumber` $\rightarrow$ `pass****`. | Tuân thủ tiêu chuẩn bảo mật PCI-DSS, GDPR, OWASP. Không sợ lộ token trên Grafana UI. |
| **5** | **Ghi Async STDOUT** | Xuất JSON 1 dòng/event ra `STDOUT`, không ghi file vật lý trong app. | Cấu hình `ConsoleAppender` với `LogstashEncoder` / `LoggingEventCompositeJsonEncoder`, chạy bất đồng bộ (async). | Container Docker / Vector / Promtail tự động gom log từ STDOUT, tự xoay vòng (log rotate) không lo đầy đĩa VPS. |

---

## 🔍 III. ĐỐI CHIẾU THỰC TRẠNG DEALWEAR PLATFORM & HƯỚNG NÂNG CẤP

| Tiêu chí | Thực trạng DealWear Platform | Mức độ đáp ứng | Đề xuất nâng cấp hoàn thiện |
|---|---|:---:|---|
| **Quy tắc 1: Request-ID** | Đã có `%X{traceId}` và `%X{spanId}` trong Logback pattern. | 🟡 70% | Bổ sung `RequestIdFilter` tại Spring Cloud Gateway để sinh `X-Request-ID` tự động cho mọi request. |
| **Quy tắc 2: Wide Event** | Log rời rạc theo từng method/controller. | 🟡 60% | Tạo `AccessLogWebFilter` tại Gateway để phát ra 1 Wide Event JSON khi hoàn tất HTTP Request. |
| **Quy tắc 3: Log Level** | Phân chia `!prod` (Console/Debug) và `prod` (JSON/Warn). | 🟢 100% | Đã chuẩn hóa trong [logback-spring.xml](file:///d:/Workspace/dealwear-platform/gateway/src/main/resources/logback-spring.xml). |
| **Quy tắc 4: Redact Secret** | Xử lý thủ công tại DTO/Entity. | 🟡 70% | Thêm Logback `MaskingPatternLayout` để tự động che giấu các trường `password`, `token`, `secret`. |
| **Quy tắc 5: Async STDOUT** | Sử dụng `LogstashEncoder` xuất JSON 1 dòng ra STDOUT. Promtail gom lên Loki. | 🟢 100% | Đã cấu hình chuẩn tại [logback-base.xml](file:///d:/Workspace/dealwear-platform/common-lib/src/main/resources/logback-base.xml) & `infrastructure/monitoring/promtail`. |

---

## 📈 IV. BẢNG CÔNG THỨC PROMQL THỐNG KÊ TRA CỨU HỆ THỐNG TRÊN GRAFANA

Dưới đây là các câu truy vấn **PromQL chuẩn** dùng để xây dựng Dashboard giám sát API trên Grafana:

| Tên Panel | Kiểu Hiển Thị | Câu Truy Vấn PromQL | Ý Nghĩa / Mục Đích Giám Sát |
|---|---|---|---|
| **API Response Status** | Timeseries (Stacked Area) | `sum by (status) (rate(http_server_requests_seconds_count{application!=""}[5m]))` | Thống kê phân bố mã phản hồi HTTP (`200`, `301`, `302`, `404`, `500`). |
| **Request Rate** | Stat | `sum(rate(http_server_requests_seconds_count{application!=""}[1m])) * 60` | Đo tổng số lượng Request thực tế mỗi phút (Requests Per Minute). |
| **Average Error Rate** | Stat | `(sum(rate(http_server_requests_seconds_count{status=~"5..\|4..", application!=""}[1h])) / sum(rate(http_server_requests_seconds_count{application!=""}[1h]))) * 100` | Đo tỷ lệ % lỗi (Error Rate) trong 1 giờ. |
| **API Request Verbs** | Timeseries (Line) | `sum by (method) (rate(http_server_requests_seconds_count{application!=""}[5m]))` | Thống kê tỷ lệ các phương thức HTTP (`GET`, `POST`, `PUT`, `DELETE`). |
| **API Request Duration** | Timeseries (Area) | `sum by (method) (rate(http_server_requests_seconds_sum{application!=""}[5m]) / rate(http_server_requests_seconds_count{application!=""}[5m])) * 1000` | Giám sát độ trễ phản hồi trung bình (Response Latency) tính bằng miligiây (ms). |
| **Non-200 Status Counts** | Bar Chart | `sum by (status) (increase(http_server_requests_seconds_count{status!~"2..", application!=""}[5m]))` | Thống kê số lượng phát sinh các mã lỗi không phải 2xx. |
| **Top Endpoints** | Horizontal Bar Chart | `topk(10, sum by (uri, method) (rate(http_server_requests_seconds_count{application!=""}[5m])))` | Xếp hạng Top 10 API URL có lưu lượng truy cập cao nhất hệ thống. |

---

## 🔄 V. VÒNG ĐỜI 7 BƯỚC CỦA MỘT DÒNG LOG TRONG HỆ THỐNG

```mermaid
flowchart TD
    A["1. Client Send Request"] --> B["2. Gateway Middleware<br/>(Gán X-Request-ID & MDC)"]
    B --> C["3. Processing Request<br/>(Handler / Service / DB)"]
    C --> D["4. Enrich Context<br/>(user_id, duration_ms, status)"]
    D --> E["5. Redact Secrets<br/>(Che giấu password, token)"]
    E --> F["6. Emit JSON to STDOUT<br/>(LogstashEncoder 1 dòng)"]
    F --> G["7. Promtail Collect & Push to Loki"]
    G --> H["8. Search & View on Grafana UI"]
```

1. **Gateway Middleware**: Tiếp nhận request, đọc hoặc tự tạo `X-Request-ID` (UUID) và nạp vào MDC context.
2. **Xử lý Request**: Request luân chuyển qua các Microservices (`auth-service`, `product-service`, `affiliate-service`). `X-Request-ID` được truyền theo Header.
3. **Enrich Context**: Bổ sung thông tin môi trường (`service`, `env`, `userId`, `duration_ms`).
4. **Chọn Level Đúng**: Đánh giá sự kiện (`INFO` cho 200, `WARN` cho slow query/retry, `ERROR` cho 5xx).
5. **Redact Tại Nguồn**: Bộ lọc quét và xóa/che giấu mật khẩu, token trước khi ghi log.
6. **Emit Async STDOUT**: In 1 dòng JSON object duy nhất ra Docker STDOUT stream.
7. **Promtail & Grafana Loki**: Promtail gom stream STDOUT từ Container, đẩy về Loki index dữ liệu để truy vấn nhanh trên Grafana Dashboard.

---

## 🚫 VI. 3 SAI LẦM DỄ MẮC PHẢI VÀ CÁCH PHÒNG TRÁNH

> [!WARNING]
> **1. Không có `Request-ID`**: Khi xảy ra lỗi lúc 3h sáng, dev không thể gom được log của cùng một request giữa hàng chục microservices. Phải mò thủ công từng dòng log $\rightarrow$ tốn hàng giờ đồng hồ.

> [!CAUTION]
> **2. Log rời rạc, thiếu context**: Ghi 15 dòng log lẻ tẻ cho 1 request ("Start function A", "Calling DB", "Finish function A"). Kết quả là log bị đứt đoạn, chen ngang bởi các request khác trong môi trường đa luồng.

> [!IMPORTANT]
> **3. Log sai Level (4xx log thành ERROR)**: Người dùng nhập sai mật khẩu (400 Bad Request / 401 Unauthorized) nhưng lại log thành `ERROR`. Hậu quả: Bắn thông báo rác (Alert Spam) về Telegram/Slack liên tục, làm trôi mất các lỗi rập rình thực sự (`500 Internal Server Error`, `Database Connection Timeout`).

---

## 📌 VII. TỔNG KẾT & QUY TRÌNH KIỂM TRÁ KHI LOG 1 DÒNG CODE

Mỗi khi chuẩn bị viết một dòng log trong hệ thống, hãy tự đặt 4 câu hỏi vàng:
1. ❓ **Đã có `request_id` / `trace_id` chưa?**
2. ❓ **Đã redact/che giấu mật khẩu & token chưa?**
3. ❓ **Log level đã đúng chưa?** *(Lỗi 4xx không phải ERROR)*
4. ❓ **Dòng log này có đủ thông tin (Wide Event) để debug độc lập không?**
