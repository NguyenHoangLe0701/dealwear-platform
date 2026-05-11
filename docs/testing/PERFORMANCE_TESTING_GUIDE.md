# 📊 Hướng dẫn Kiểm thử Hiệu năng (Performance Testing Guide)

Tài liệu này cung cấp cái nhìn tổng quan về các công cụ kiểm thử hiệu năng phổ biến, giúp sinh viên và lập trình viên chứng minh được khả năng chịu tải của hệ thống trước các hội đồng chuyên môn hoặc giảng viên khó tính.

---

## 1. 🏆 Top 3 Công cụ Kiểm thử Hiệu năng Phổ biến

### 🚀 k6 (Developer's Choice - Hiện đại & Chuyên nghiệp)
Đây là công cụ tiêu chuẩn cho các dự án DevOps hiện đại.
*   **Trực quan:** Xuất dữ liệu ra các định dạng JSON, CSV hoặc đẩy trực tiếp lên **Grafana** để vẽ biểu đồ Dashboard siêu đẹp.
*   **Điểm cộng với giảng viên:** Cho thấy tư duy lập trình (Scripting) và khả năng tích hợp tự động hóa.
*   **Cách dùng:** `k6 run load-test.js`

### 🐜 Locust (User-Friendly - Trực quan nhất cho báo cáo)
Nếu bạn cần trình diễn trực tiếp (Live Demo) cho giảng viên xem, Locust là lựa chọn tuyệt vời.
*   **Trực quan:** Có giao diện Web thời gian thực. Giảng viên có thể thấy biểu đồ đường (Line Chart) về lượng User, Requests/Second và Failures nhảy liên tục.
*   **Điểm cộng với giảng viên:** Dễ hiểu, dễ giải thích các thông số Response Time (Median, 95th Percentile) ngay trên màn hình.
*   **Cách dùng:** Viết file `locustfile.py` và chạy lệnh `locust`.

### 🏛️ Apache JMeter (The Standard - "Bùa hộ mệnh" trước giảng viên khó tính)
JMeter là công cụ kinh điển nhất. Nếu giảng viên của bạn thuộc thế hệ cũ hoặc yêu cầu sự khắt khe về thông số học thuật, hãy dùng JMeter.
*   **Trực quan:** Có tính năng "Generate Summary Report" và "Aggregate Graph" xuất ra các bảng số liệu chi tiết đến từng milisecond.
*   **Điểm cộng với giảng viên:** Cho thấy sự đầu tư vào quy trình kiểm thử bài bản, hỗ trợ xuất báo cáo HTML chuyên nghiệp với đầy đủ biểu đồ phân tích lỗi.
*   **Cách dùng:** Sử dụng giao diện kéo thả để thiết kế Test Plan.

---

## 2. 📝 Các chỉ số (Metrics) giảng viên thường hỏi

Khi báo cáo hiệu năng, bạn **bắt buộc** phải giải thích được các thông số sau:

1.  **Throughput (RPS):** Số lượng request hệ thống xử lý được trong 1 giây. (Hệ thống DealWear xử lý được bao nhiêu RPS trước khi báo lỗi 5xx?)
2.  **Latency / Response Time:** 
    *   **Average:** Trung bình.
    *   **P95 / P99:** 95% (hoặc 99%) người dùng nhận được phản hồi dưới X ms. (Đây là con số quan trọng nhất để đánh giá trải nghiệm người dùng thực tế).
3.  **Error Rate:** Tỉ lệ lỗi khi tải cao. (Lý tưởng là < 1%).
4.  **Saturation:** Khi nào CPU/RAM của server đạt ngưỡng 100%?

---

## 3. 🛠️ Quy trình thực hiện Test chuẩn

1.  **Smoke Test:** Chạy 1-5 User để đảm bảo script không lỗi.
2.  **Load Test:** Tăng dần User đến ngưỡng thiết kế (ví dụ 100-500 Concurrent Users) để xem hệ thống chạy ổn định không.
3.  **Stress Test:** Tiếp tục tăng User cho đến khi hệ thống bắt đầu báo lỗi hoặc sập để tìm ra "Điểm gãy" (Breaking Point).
4.  **Soak Test:** Chạy tải trung bình trong thời gian dài (2-4 tiếng) để kiểm tra xem có bị rò rỉ bộ nhớ (Memory Leak) không.

---
**💡 Lời khuyên:** Để gây ấn tượng mạnh với giảng viên, hãy dùng **k6** để chạy test và dùng **Grafana** để vẽ biểu đồ báo cáo. Nếu muốn trực quan nhanh, hãy dùng **Locust** để trình diễn trực tiếp tại buổi bảo vệ.
