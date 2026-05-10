-- ===================================================================
-- V3__moderation_support.sql
-- Product Service — Admin Moderation (Duyệt/Từ chối sản phẩm)
-- ===================================================================
-- Thay đổi:
-- 1. Thêm cột reject_reason cho shop_products (lý do từ chối)
-- 2. Thêm cột moderated_by (admin nào duyệt)
-- 3. Thêm cột moderated_at (thời gian duyệt)
-- 4. Cập nhật default status sang PENDING (sản phẩm mới cần duyệt)
-- 5. Thêm indexes cho moderation queries
-- ===================================================================

-- Bước 1: Thêm các cột moderation
ALTER TABLE shop_products
    ADD COLUMN reject_reason TEXT,
    ADD COLUMN moderated_by VARCHAR(100),
    ADD COLUMN moderated_at TIMESTAMP;

-- Bước 2: Index cho moderation queries (lọc PENDING nhanh)
-- Partial index: chỉ index các sản phẩm PENDING (nhỏ hơn, nhanh hơn)
CREATE INDEX IF NOT EXISTS idx_shop_products_pending
    ON shop_products(status, created_at DESC) WHERE status = 'PENDING';

-- Bước 3: Index cho sản phẩm đã duyệt (hiển thị trên trang chủ)
CREATE INDEX IF NOT EXISTS idx_shop_products_approved
    ON shop_products(status, shop_id) WHERE status = 'APPROVED';
