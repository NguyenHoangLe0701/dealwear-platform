# Kịch Bản Bảo Vệ Đồ Án: Chiến Lược Chinh Phục Hội Đồng (Testing vs Maintenance)

Tài liệu này là "kim chỉ nam" giúp bạn định hình chính xác **những gì cần nộp, những gì cần trình bày** để thuyết phục tuyệt đối Hội đồng Đánh giá rằng: Hệ thống DealWear không chỉ là một Project sinh viên, mà là một sản phẩm đạt chuẩn Production của Doanh nghiệp.

Đặc biệt, tài liệu này giải quyết triệt để vấn đề "Trùng lặp nội dung" giữa môn **Kiểm Thử Phần Mềm** và môn **Bảo Trì Phần Mềm**.

---

## 1. NGUYÊN TẮC CỐT LÕI (THE CORE STRATEGY)

Hội đồng thường rất nhạy cảm với việc sinh viên "dùng một nội dung báo cáo cho nhiều môn". Nguyên tắc sống còn của bạn là: **Cùng một công cụ (Tool), nhưng GÓC NHÌN (Perspective) và CÂU CHUYỆN (Story) phải hoàn toàn khác nhau.**

*   **Kiểm Thử (Testing):** Trọng tâm là **Bắt Lỗi (Bug Hunting)**, **Phòng Ngừa Lỗi (Prevention)** và **Đảm bảo tính đúng đắn**.
*   **Bảo Trì (Maintenance):** Trọng tâm là **Vận hành (Operations)**, **Theo dõi (Monitoring)**, **Khôi phục sự cố (Recovery)** và **Dễ đọc/dễ nâng cấp code**.

---

## 2. GÓI TÀI LIỆU NỘP MÔN KIỂM THỬ PHẦN MỀM (TESTING)

Để đạt điểm xuất sắc, bạn cần cho thấy sự kết hợp giữa Test Thủ công (Manual) nền tảng và Test Tự động (Automation) hiện đại.

### 📦 Các Artifacts cần show/nộp:
1. **[Nền tảng] Excel Testcases & BVA:** Chứa danh sách các testcase đã thiết kế theo kỹ thuật Phân tích giá trị biên (BVA) và Bảng phân đồ tương đương. Dù cổ điển nhưng bắt buộc phải có để chứng minh bạn hiểu lý thuyết.
2. **[Thực chiến] Postman JSON Scripts:** Các bộ collection đã viết scripts gài các lệnh `pm.test()`.
3. **[Wow Factor 1] Báo cáo HTML của Newman:** Dùng công cụ `newman htmlextra` chạy Postman và xuất ra file HTML giao diện cực đẹp chứa tỷ lệ Pass/Fail, tốc độ phản hồi. (Hội đồng cực kỳ thích báo cáo trực quan).
4. **[Wow Factor 2] Báo cáo Code Coverage (JaCoCo):** File HTML chứng minh Unit Test (JUnit/Mockito) bao phủ > 70% mã nguồn cốt lõi. Minh chứng hệ thống được bảo vệ từ tầng thấp nhất.
5. **[Wow Factor 3] Báo cáo Chịu tải (JMeter/K6):** Hình ảnh/File Report chứng minh hệ thống chịu được 1,000 requests/giây mà không bị Crash.

### 🎭 Kịch bản thuyết trình CI/CD & SonarQube (Góc độ Testing):
*   **Về CI Pipeline:** *"Em xây dựng Continuous Testing Pipeline. Mỗi khi thành viên trong nhóm Push Code, hệ thống CI tự động chạy lệnh `mvn test` và `newman run`. Nếu có bất kỳ Unit Test hay API Test nào FAIL, Pipeline sẽ báo đỏ và CHẶN (Block) không cho gộp code. Đây là chốt chặn tự động đảm bảo chất lượng."*
*   **Về SonarQube:** *"Thay vì chỉ test chức năng, em dùng SonarQube đóng vai trò SAST (Static Analysis Security Testing) - Kiểm thử tĩnh. Mục tiêu của em ở màn hình này là soi vào tab **Bugs** (Lỗi rò rỉ bộ nhớ, Null Pointer) và tab **Vulnerabilities** (Lỗ hổng bảo mật) để loại bỏ rủi ro trước khi app chạy."*

---

## 3. GÓI TÀI LIỆU NỘP MÔN BẢO TRÌ PHẦN MỀM (MAINTENANCE)

Môn này hội đồng muốn thấy khả năng "sống sót" của phần mềm sau khi release và khả năng Dev khác đọc hiểu code của bạn.

### 📦 Các Artifacts cần show/nộp:
1. **[Vận hành] Kịch bản Deployment (Docker/CI-CD):** File `.github/workflows` hoặc `docker-compose.yml` chứng minh quá trình đóng gói và triển khai hoàn toàn tự động, không phụ thuộc vào thao tác tay (giảm thiểu lỗi con người khi bảo trì).
2. **[Theo dõi] Màn hình Grafana / Prometheus:** Show dashboard giám sát hệ thống (CPU, RAM máy chủ, số lượng API đang gọi).
3. **[Cảnh báo] Kịch bản Alert:** Show thông báo bắn về Telegram khi hệ thống sập hoặc CPU quá tải > 80%.
4. **[An toàn dữ liệu] Kịch bản Backup/Restore DB:** Show cronjob tự động dump dữ liệu PostgreSQL ra file `.bak` mỗi đêm và kịch bản khôi phục (Restore) khi lỡ tay xóa nhầm data.

### 🎭 Kịch bản thuyết trình CI/CD & SonarQube (Góc độ Maintenance):
*   **Về CD Pipeline:** *"Trong quá trình bảo trì, việc cập nhật phiên bản mới rất dễ gây chết server (Downtime). CI/CD của em giúp tự động hóa quá trình Release (Continuous Deployment). Nếu bản update gây lỗi hệ thống, em có kịch bản Rollback (Quay lui phiên bản) chỉ bằng 1 nút bấm."*
*   **Về SonarQube:** *"Với hệ thống dài hạn, Code xấu (Code Smells) sẽ khiến chi phí bảo trì đội lên gấp nhiều lần. Em dùng SonarQube để giám sát mức **Technical Debt (Nợ Kỹ Thuật)**. Em sẽ show cho hội đồng xem những đoạn code bị lặp lại (Duplications) và những đoạn code phi logic đã được Sonar chỉ điểm để em Refactor (Tái cấu trúc) mã nguồn cho sạch sẽ hơn."*

---

## 4. TỔNG KẾT: SỰ KHÁC BIỆT KHI DEMO TRỰC TIẾP

| Tiêu chí | Môn Kiểm Thử (Testing) | Môn Bảo Trì (Maintenance) |
| :--- | :--- | :--- |
| **Hành động Demo** | Cố tình nhập sai data, xem hệ thống báo lỗi 400 ra sao. Cố tình sửa code hỏng, xem CI chặn lại thế nào. | Cố tình tắt Docker Database, xem hệ thống xử lý lỗi 500 ra sao và Grafana có bắn cảnh báo không. |
| **Ý nghĩa SonarQube** | "Bắt sâu" (Bugs, Security). | "Làm sạch" (Code Smell, Nợ Kỹ Thuật, Refactoring). |
| **Ý nghĩa CI/CD** | Tự động chạy hàng ngàn Testcase để đỡ sức người. | Tự động Deploy và quản lý phiên bản (Release Management). |
| **Giá trị cốt lõi** | "Phần mềm hoạt động ĐÚNG chuẩn thiết kế." | "Phần mềm SỐNG KHỎE và DỄ SỬA CHỮA theo thời gian." |

Bám sát kịch bản này, bạn sẽ làm chủ hoàn toàn buổi bảo vệ và tạo ấn tượng chuyên nghiệp tuyệt đối với hội đồng.
