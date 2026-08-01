-- V26: Add composite index for product filtering by category and sorting by creation date
CREATE INDEX IF NOT EXISTS idx_products_category_created ON products(category, created_at DESC);
