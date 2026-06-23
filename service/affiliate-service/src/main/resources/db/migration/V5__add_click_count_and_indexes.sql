-- ===================================================================
-- V5__add_click_count_and_indexes.sql
-- Thêm cột click_count và tối ưu Index cho Analytics
-- ===================================================================

-- 1. Thêm cột click_count vào bảng affiliate_products
ALTER TABLE affiliate_products ADD COLUMN IF NOT EXISTS click_count INTEGER DEFAULT 0;

-- 2. Thêm cột tracking_id vào bảng affiliate_click_logs (TSID để đối soát sub_id)
ALTER TABLE affiliate_click_logs ADD COLUMN IF NOT EXISTS tracking_id VARCHAR(36);

-- 3. Index cho query: "Top sản phẩm ACTIVE được click nhiều nhất"
CREATE INDEX IF NOT EXISTS idx_products_status_clicks
    ON affiliate_products(status, click_count DESC);

-- 4. Composite Index cho query: "Top 10 sản phẩm click nhiều nhất trong tháng"
CREATE INDEX IF NOT EXISTS idx_click_logs_product_clicked
    ON affiliate_click_logs(product_id, clicked_at DESC);

-- 5. Index cho tìm kiếm click log theo tracking_id (đối soát Shopee)
CREATE INDEX IF NOT EXISTS idx_click_logs_tracking_id
    ON affiliate_click_logs(tracking_id);
