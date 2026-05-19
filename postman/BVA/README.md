# Boundary Value Analysis (BVA) Testing Suite

Thư mục này chứa các file Postman Collection chuyên biệt dùng để test biên (Boundary Value Analysis) nhằm phát hiện bug, lỗi validation, và các lỗ hổng bảo mật tiềm ẩn trong các microservice của hệ thống DealWear Platform.

Các bộ test này nhắm vào các trường hợp "Negative Test" và "Extreme Test" để đảm bảo chuẩn Production-Grade cho hệ thống:

## Các file Postman Collection BVA

1. **`01_Auth_BVA.postman_collection.json`**
   - Test validation độ dài password (quá ngắn, quá dài, chạm biên max).
   - Test validation độ dài chuỗi cập nhật profile (vượt qua giới hạn độ dài của Database).

2. **`02_User_BVA.postman_collection.json`**
   - Test pagination cực đoan (page âm, số lượng bản ghi cực lớn để test khả năng chống DDoS/OOM của API).

3. **`03_Product_BVA.postman_collection.json`**
   - Test tạo shop với tên hoặc độ dài số điện thoại vi phạm giới hạn kích thước trường trong Database.
   - Test tạo sản phẩm với giá (price) hoặc số lượng tồn kho (stock) âm.
   - Test pagination vi phạm ràng buộc số âm hoặc kích thước request cực lớn.

4. **`04_Affiliate_BVA.postman_collection.json`**
   - Test chiết khấu âm.
   - Test số lượng stock âm.
   - Test mức chiết khấu biên (bằng 0).

5. **`05_Search_BVA.postman_collection.json`**
   - Test query tìm kiếm cực kỳ dài.
   - Test tiêm mã XSS qua tham số query.
   - Test truyền tham số limit/page bất hợp lệ trong bộ lọc danh mục.

6. **`06_Notification_BVA.postman_collection.json`**
   - Test gửi thông báo với tiêu đề hoặc nội dung trống.
   - Test gửi thông báo với nội dung siêu dài vượt quá mức cho phép của Database.

7. **`07_AI_BVA.postman_collection.json`**
   - Test gửi prompt chat rỗng cho AI.
   - Test gửi prompt cực kỳ dài nhằm kiểm tra giới hạn Context Window của AI model.

## Cách sử dụng

Import các file JSON này vào Postman Desktop app cùng với file môi trường (`DealWear_Environment.postman_environment.json`). 
Sử dụng Collection Runner để tự động chạy và verify xem hệ thống có trả về lỗi 400 Bad Request hợp lý (Graceful Degradation) hay bị crash (Internal Server Error 500). Mọi lỗi 500 cần được report để sửa chữa ngay.
