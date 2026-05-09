# Product Service - Partner Shops Architecture

`product-service` đóng vai trò quản lý sản phẩm cốt lõi của nền tảng DealWear, đặc biệt hỗ trợ mô hình kinh doanh **Affiliate (Tiếp thị liên kết)** thông qua tính năng **Partner Shops**.

## 1. Mục tiêu kiến trúc (Production-grade)
- **High Performance**: Ứng dụng Spring Boot kết nối PostgreSQL qua HikariCP (Connection Pool), được phân trang (Pagination) để xử lý lượng lớn dữ liệu (30-50+ sản phẩm mỗi shop).
- **Security (Bảo mật)**: Phân tách rõ ràng giữa DTO và Entity để chống lại lỗ hổng Mass Assignment (SonarQube S6809). Đầu vào được kiểm duyệt khắt khe qua Jakarta Validation.
- **Robust Error Handling**: Áp dụng `@RestControllerAdvice` (`GlobalExceptionHandler`) để chuẩn hóa toàn bộ JSON lỗi trả về cho Frontend, không làm rò rỉ stack trace.
- **Observability**: Gắn `@Slf4j` cho các Controller/Service để ghi lại Request và Exception, giúp truy vết lỗi dễ dàng trên môi trường Production.

## 2. Cấu trúc Database (Flyway)
File: `src/main/resources/db/migration/V2__partner_shops_schema.sql`

- Bảng `partner_shops`: Chứa thông tin về cửa hàng đối tác (tên, slug, % hoa hồng, % giảm giá, trạng thái...).
  - Index cho `slug` và `status` để tăng tốc độ truy vấn tìm kiếm.
- Bảng `shop_products`: Lưu danh sách sản phẩm thuộc mỗi shop (`shop_id`).
  - Sử dụng JSON array string để lưu danh sách kích cỡ (`sizes`) và màu sắc (`colors`).
  - Index cho `shop_id` để tối ưu truy vấn danh sách sản phẩm theo shop.

## 3. Các thành phần chính (Core Components)

### 3.1. Entity & Repository
- `PartnerShop` (One-to-Many) -> `ShopProduct`
- `PartnerShopRepository` & `ShopProductRepository` sử dụng Spring Data JPA, hỗ trợ tìm kiếm theo `keyword`, lọc theo `category`, `status` thông qua câu lệnh `@Query` và trả về dạng `Page<T>` (Phân trang).

### 3.2. Data Transfer Objects (DTO)
Chặn rủi ro bảo mật (Mass Assignment) bằng cách không phơi bày Entity trực tiếp ra API.
- **Request DTOs**: `PartnerShopRequest`, `ShopProductRequest` chứa các Annotation Validate như `@NotBlank`, `@DecimalMin`, `@Size`.
- **Response DTOs**: `PartnerShopResponse`, `ShopProductResponse` lọc những trường cần thiết để trả về an toàn cho Frontend.

### 3.3. Service Layer
- `PartnerShopService.java`: 
  - Chịu trách nhiệm chứa Business Logic.
  - Tự động sinh `slug` từ tên shop thông qua biểu thức chính quy (Regex).
  - Tự động Serialize/Deserialize mảng `sizes` và `colors` thành JSON String thông qua `ObjectMapper`.
  - Quản lý Transaction (`@Transactional`).

### 3.4. Exception Handling
- `GlobalExceptionHandler.java`:
  - `handleValidationExceptions`: Bắt các lỗi từ `@Valid` và trả về mã lỗi 400 cùng với danh sách chi tiết các trường bị lỗi (`details`).
  - `handleResourceNotFoundException`: Bắt lỗi 404 thân thiện.
  - `handleGlobalException`: Bắt các lỗi 500 bất ngờ và giấu lỗi thật (chỉ xuất qua log), trả về thông báo chung cho user.

### 3.5. REST API Controller
- **`GET /partner-shops`**: Lấy danh sách shop (có phân trang, search, lọc).
- **`GET /partner-shops/slug/{slug}`**: Lấy thông tin shop theo slug.
- **`POST /partner-shops`**: Tạo shop mới.
- **`PUT /partner-shops/{id}`**: Cập nhật shop.
- **`GET /partner-shops/{shopId}/products`**: Lấy danh sách sản phẩm của 1 shop.
- **`POST /partner-shops/{shopId}/products`**: Thêm sản phẩm vào shop.
- **`PUT /partner-shops/{shopId}/products/{productId}`**: Sửa sản phẩm.
- **`DELETE /partner-shops/{shopId}/products/{productId}`**: Xóa sản phẩm.

## 4. Hướng dẫn phát triển tiếp
- Các thay đổi cấu trúc DB sau này (nếu có) phải được viết thành file `V3__xxx.sql` mới, tuyệt đối không sửa file V2 đã chạy.
- Khuyến nghị sử dụng Postman hoặc Swagger (nếu tích hợp sau này) để test các DTO Validation constraints.
