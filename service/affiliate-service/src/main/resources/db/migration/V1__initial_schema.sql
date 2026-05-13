-- ===================================================================
-- V1__initial_schema.sql
-- Affiliate Service — Consolidated Initial Schema
-- ===================================================================

CREATE EXTENSION IF NOT EXISTS "pg_trgm";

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

CREATE TABLE IF NOT EXISTS shopee_webhook_logs (
    id BIGSERIAL PRIMARY KEY,
    order_sn VARCHAR(255) NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    process_status VARCHAR(50) NOT NULL,
    raw_payload TEXT,
    error_message TEXT,
    received_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_affiliate_products_status ON affiliate_products(status);
CREATE INDEX IF NOT EXISTS idx_affiliate_click_logs_product_id ON affiliate_click_logs(product_id);
CREATE INDEX IF NOT EXISTS idx_shopee_webhook_logs_order_sn ON shopee_webhook_logs(order_sn);
CREATE INDEX IF NOT EXISTS idx_shopee_webhook_logs_status ON shopee_webhook_logs(process_status);
