-- V8__create_vouchers_and_reports.sql
-- Create vouchers table for promotional codes / coupons
CREATE TABLE IF NOT EXISTS vouchers (
    id VARCHAR(36) PRIMARY KEY,
    shop_id VARCHAR(36),
    code VARCHAR(50) NOT NULL,
    discount_text VARCHAR(255) NOT NULL,
    min_order_value DECIMAL(15,2) DEFAULT 0.00,
    affiliate_url TEXT NOT NULL,
    usage_limit INT DEFAULT 0,
    start_date TIMESTAMP,
    end_date TIMESTAMP,
    status VARCHAR(20) DEFAULT 'ACTIVE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_vouchers_code ON vouchers(code);
CREATE INDEX IF NOT EXISTS idx_vouchers_shop_id ON vouchers(shop_id);
CREATE INDEX IF NOT EXISTS idx_vouchers_status ON vouchers(status);

-- Create deal_reports table for users to report expired / broken deal links
CREATE TABLE IF NOT EXISTS deal_reports (
    id VARCHAR(36) PRIMARY KEY,
    product_id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36),
    reason VARCHAR(50) NOT NULL, -- EXPIRED, WRONG_PRICE, BROKEN_LINK, OUT_OF_STOCK
    description TEXT,
    status VARCHAR(20) DEFAULT 'PENDING', -- PENDING, RESOLVED, DISMISSED
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_deal_reports_product_id ON deal_reports(product_id);
CREATE INDEX IF NOT EXISTS idx_deal_reports_status ON deal_reports(status);
