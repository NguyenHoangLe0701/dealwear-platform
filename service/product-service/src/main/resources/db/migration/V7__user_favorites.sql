-- User Favorites table: stores per-user saved/favorited products
CREATE TABLE IF NOT EXISTS user_favorites (
    id BIGSERIAL PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    product_id BIGINT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),

    -- Each user can only favorite a product once
    CONSTRAINT uq_user_favorites_user_product UNIQUE (user_id, product_id)
);

-- Index for fast lookup by user
CREATE INDEX IF NOT EXISTS idx_user_favorites_user_id ON user_favorites (user_id);

-- Index for finding how many users favorited a product (analytics)
CREATE INDEX IF NOT EXISTS idx_user_favorites_product_id ON user_favorites (product_id);
