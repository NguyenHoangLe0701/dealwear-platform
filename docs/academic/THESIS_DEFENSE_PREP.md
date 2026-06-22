# 🎓 TÀI LIỆU PHẢN BIỆN ĐỒ ÁN TỐT NGHIỆP: DEALWEAR PLATFORM
## Phân tích rủi ro & Bộ câu hỏi khó từ Hội đồng Giám khảo

Tài liệu này đóng vai trò là một bản "Pre-audit" (Kiểm toán trước), giúp nhóm chuẩn bị tâm thế trước những câu hỏi hóc búa của giảng viên về kiến trúc Microservices và mô hình Affiliate.

---

## 🛑 1. CÁC KỊCH BẢN XẤU (WORST-CASE SCENARIOS)

### Rủi ro 1: "Hiệu ứng thác đổ" (Cascading Failure)
- **Kịch bản:** Service `auth-service` bị treo do quá tải. 
- **Vấn đề:** Các service khác (Product, Notification...) liên tục gọi vào Auth để verify token. Khi Auth không phản hồi, các service này cũng sẽ bị treo theo vì phải chờ timeout.
- **Hệ quả:** Toàn bộ hệ thống sụp đổ chỉ vì 1 service nhỏ bị lỗi.

### Rủi ro 2: "Rò rỉ hoa hồng" (Affiliate Link Hijacking)
- **Kịch bản:** Hacker chèn một đoạn script độc hại vào Frontend hoặc chiếm quyền Nginx.
- **Vấn đề:** Thay vì dùng Affiliate ID của bạn, hacker thay thế bằng ID của chúng.
- **Hệ quả:** User vẫn click mua hàng, nhưng tiền hoa hồng chảy vào túi hacker.

### Rủi ro 3: "Sập nguồn RAM" (Redis Cache Stampede)
- **Kịch bản:** 1 triệu user đang truy cập, đột nhiên Redis Server bị crash hoặc hết hạn TTL cho các sản phẩm "hot".
- **Vấn đề:** Cùng một lúc, hàng triệu request sẽ "đâm" trực tiếp vào Database để lấy dữ liệu (vì Cache không còn).
- **Hệ quả:** Database bị quá tải và sập trong vài giây.

### Rủi ro 4: "Mất đồng bộ dữ liệu" (Data Inconsistency)
- **Kịch bản:** User cập nhật tên hiển thị trong `user-service`.
- **Vấn đề:** Trong Microservices, thông tin user có thể được lưu tạm ở các service khác. Nếu không có cơ chế đồng bộ (như Kafka), thông tin ở các service sẽ khác nhau.
- **Hệ quả:** Hệ thống hiển thị dữ liệu "râu ông nọ chắp cằm bà kia".

---

## ❓ 2. BỘ CÂU HỎI KHÓ (VAI TRÒ GIẢNG VIÊN PHẢN BIỆN)

Dưới đây là những câu hỏi "xoáy" mà hội đồng thường dùng để kiểm tra trình độ thực tế của sinh viên:

1. **Về Scalability:** "Em tuyên bố hệ thống chịu tải 1 triệu user. Vậy con số này dựa trên kết quả Load Test thực tế nào hay chỉ là lý thuyết? Điểm nghẽn (Bottleneck) đầu tiên của hệ thống khi user tăng vọt là ở đâu: CPU, RAM, hay I/O của Database?"
2. **Về Microservices:** "Trong kiến trúc Microservices, em giải quyết vấn đề Distributed Transaction (Giao dịch phân tán) như thế nào? Nếu Service A thực hiện xong nhưng Service B lỗi, em làm sao để Rollback dữ liệu?"
3. **Về Caching:** "Nếu Redis bị sập (Single Point of Failure), hệ thống của em có tiếp tục chạy được không (Graceful Degradation)? Em có chiến lược gì để tránh việc dữ liệu trong Cache bị 'thiu' (Stale Data) so với Database?"
4. **Về Security:** "Em dùng JWT cho xác thực. Vậy nếu một User bị lộ máy tính và Hacker lấy được Access Token, em làm cách nào để vô hiệu hóa Token đó ngay lập tức khi nó vẫn còn hạn sử dụng (ví dụ hạn 15 phút)?"
5. **Về Affiliate:** "Cơ chế bảo mật nào đảm bảo rằng Link Affiliate của em không bị các đối thủ 'cào' (Crawl) sạch dữ liệu và dùng cho web của họ?"

---

## 💡 3. GỢI Ý HƯỚNG TRẢ LỜI ĐỂ "GHI ĐIỂM"

- **Câu 1:** Trả lời về **k6 Load Test** và việc sử dụng **Auto-scaling** của Kubernetes.
- **Câu 2:** Nhắc đến mô hình **Saga Pattern** hoặc xử lý bất đồng bộ qua **Kafka**.
- **Câu 3:** Trình bày về **Circuit Breaker** (như Resilience4j) và chiến lược **Cache Eviction**.
- **Câu 4:** Khoe về cơ chế **Token Revocation List** trong Redis (mà chúng ta đã bàn tới).
- **Câu 5:** Đề cập đến **Rate Limiting** ở Nginx và **Cloudflare Bot Management**.

---
*Tài liệu này giúp bạn không bị bất ngờ khi đứng trước hội đồng.*
*Chúc bạn bảo vệ đồ án thành công rực rỡ!*
