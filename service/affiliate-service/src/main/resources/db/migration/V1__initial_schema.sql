-- ===================================================================
-- V1__initial_schema.sql
-- Affiliate Service — Initial Schema
-- Ghi chú: affiliate-service hiện đang trong giai đoạn phát triển.
-- File này được tạo để Flyway quản lý schema history từ đầu.
-- Khi thêm entity, tạo V2__... để migrate.
-- ===================================================================

-- Placeholder: entity và bảng sẽ được thêm vào V2+ 
-- Ví dụ tương lai: affiliates, commissions, affiliate_links, clicks, payouts...

-- Đảm bảo extension sẵn sàng
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- hỗ trợ full-text search
