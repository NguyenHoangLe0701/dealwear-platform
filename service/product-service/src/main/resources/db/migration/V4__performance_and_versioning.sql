-- Migration: Add version and indexes for performance
-- Service: product-service

-- Add version column for Optimistic Locking
ALTER TABLE partner_shops ADD COLUMN IF NOT EXISTS version BIGINT DEFAULT 0;
ALTER TABLE shop_products ADD COLUMN IF NOT EXISTS version BIGINT DEFAULT 0;

-- Add Composite Indexes for performance
CREATE INDEX IF NOT EXISTS idx_shop_product_shop_status ON shop_products(shop_id, status);
CREATE INDEX IF NOT EXISTS idx_shop_product_category ON shop_products(category);
CREATE INDEX IF NOT EXISTS idx_shop_product_status ON shop_products(status);
