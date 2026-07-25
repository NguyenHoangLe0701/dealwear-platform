-- Migration V16: Add display_limit to partner_shops
ALTER TABLE partner_shops ADD COLUMN IF NOT EXISTS display_limit INT NOT NULL DEFAULT 8;
