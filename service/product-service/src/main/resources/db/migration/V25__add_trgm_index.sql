-- Migration: Add pg_trgm extension and indexes for search performance
-- Service: product-service

-- Enable pg_trgm extension for full-text search capabilities
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Create GIN indexes for name and brand columns to speed up LIKE %keyword% searches
CREATE INDEX IF NOT EXISTS idx_products_name_trgm ON products USING GIN (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_products_brand_trgm ON products USING GIN (brand gin_trgm_ops);
