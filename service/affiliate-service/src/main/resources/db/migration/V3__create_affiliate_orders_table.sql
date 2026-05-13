-- V3: Create affiliate_orders table for reconciliation
CREATE TABLE IF NOT EXISTS affiliate_click_logs (
    id BIGSERIAL PRIMARY KEY,
    product_id BIGINT NOT NULL,
    ip_address VARCHAR(255),
    user_agent TEXT,
    clicked_at TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS affiliate_orders (
    id BIGSERIAL PRIMARY KEY,
    order_sn VARCHAR(255) NOT NULL UNIQUE,
    click_id BIGINT,
    product_id BIGINT,
    order_time TIMESTAMP,
    status VARCHAR(50),
    order_value DECIMAL(15,2),
    commission DECIMAL(15,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_affiliate_orders_click FOREIGN KEY (click_id) REFERENCES affiliate_click_logs(id)
);

CREATE INDEX IF NOT EXISTS idx_affiliate_orders_click_id ON affiliate_orders(click_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_orders_status ON affiliate_orders(status);
