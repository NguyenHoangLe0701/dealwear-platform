-- Fix missing tables if Flyway was interrupted
CREATE TABLE IF NOT EXISTS affiliate_products (
    id BIGINT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(255) UNIQUE,
    description TEXT,
    price DECIMAL(15,2),
    original_price DECIMAL(15,2),
    discount INTEGER,
    commission DOUBLE PRECISION,
    category VARCHAR(255),
    brand VARCHAR(255),
    stock INTEGER,
    image_url VARCHAR(1024),
    affiliate_link VARCHAR(1024) NOT NULL,
    status VARCHAR(50),
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS affiliate_click_logs (
    id BIGSERIAL PRIMARY KEY,
    product_id BIGINT NOT NULL,
    ip_address VARCHAR(255),
    user_agent TEXT,
    clicked_at TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_affiliate_products_status ON affiliate_products(status);
CREATE INDEX IF NOT EXISTS idx_affiliate_click_logs_product_id ON affiliate_click_logs(product_id);
