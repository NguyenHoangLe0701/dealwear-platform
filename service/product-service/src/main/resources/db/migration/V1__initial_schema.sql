-- ===================================================================
-- V1__initial_schema.sql
-- Product Service — Initial Schema
-- Ghi chú: product-service hiện chưa có entity JPA nào.
-- File này được tạo để Flyway nhận diện schema history.
-- Khi thêm entity mới, tạo V2__... để migrate.
-- ===================================================================

-- Placeholder: bảng sẽ được thêm vào V2 khi phát triển tính năng sản phẩm
-- Ví dụ tương lai: products, categories, product_images, ...

-- Đảm bảo extension uuid-ossp sẵn sàng (nếu cần UUID trong tương lai)
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- hỗ trợ full-text search tên sản phẩm (GIN index)
