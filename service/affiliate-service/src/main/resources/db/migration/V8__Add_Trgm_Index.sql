-- Enable pg_trgm extension for fast text search
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Create GIN index for affiliate_products name column
CREATE INDEX IF NOT EXISTS idx_products_name_trgm ON affiliate_products USING gin (LOWER(name) gin_trgm_ops);
