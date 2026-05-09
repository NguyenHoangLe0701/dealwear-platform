-- ===================================================================
-- V2__partner_shops_schema.sql
-- DealWear Partner Shops — Affiliate business model
-- DealWear marks up shop prices, gives discount codes to customers.
-- ===================================================================

-- Partner Shops
CREATE TABLE IF NOT EXISTS partner_shops (
    id              BIGSERIAL PRIMARY KEY,
    slug            VARCHAR(255) NOT NULL UNIQUE,
    name            VARCHAR(255) NOT NULL,
    description     TEXT,
    logo            VARCHAR(500),
    cover_image     VARCHAR(500),
    category        VARCHAR(100) NOT NULL DEFAULT 'Thời trang',
    contact_phone   VARCHAR(20),
    contact_zalo    VARCHAR(500),
    contact_messenger VARCHAR(500),
    website         VARCHAR(500),
    address         VARCHAR(500),
    commission_rate DECIMAL(5,2) NOT NULL DEFAULT 15.00,
    discount_code   VARCHAR(50),
    discount_percent DECIMAL(5,2) NOT NULL DEFAULT 5.00,
    featured        BOOLEAN NOT NULL DEFAULT FALSE,
    status          VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Shop Products
CREATE TABLE IF NOT EXISTS shop_products (
    id              BIGSERIAL PRIMARY KEY,
    shop_id         BIGINT NOT NULL REFERENCES partner_shops(id) ON DELETE CASCADE,
    name            VARCHAR(255) NOT NULL,
    description     TEXT,
    image_url       VARCHAR(500),
    shop_price      DECIMAL(15,2) NOT NULL,
    dealwear_price  DECIMAL(15,2) NOT NULL,
    category        VARCHAR(100),
    sizes           TEXT,  -- JSON array stored as text: ["S","M","L"]
    colors          TEXT,  -- JSON array stored as text: ["Đen","Trắng"]
    status          VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_partner_shops_status ON partner_shops(status);
CREATE INDEX IF NOT EXISTS idx_partner_shops_slug ON partner_shops(slug);
CREATE INDEX IF NOT EXISTS idx_partner_shops_featured ON partner_shops(featured) WHERE featured = TRUE;
CREATE INDEX IF NOT EXISTS idx_shop_products_shop_id ON shop_products(shop_id);
CREATE INDEX IF NOT EXISTS idx_shop_products_status ON shop_products(status);

-- Full-text search index (pg_trgm was enabled in V1)
CREATE INDEX IF NOT EXISTS idx_partner_shops_name_trgm ON partner_shops USING gin (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_shop_products_name_trgm ON shop_products USING gin (name gin_trgm_ops);
