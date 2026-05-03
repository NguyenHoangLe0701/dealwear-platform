CREATE TABLE IF NOT EXISTS shopee_webhook_logs (
    id BIGSERIAL PRIMARY KEY,
    order_sn VARCHAR(255) NOT NULL,
    event_type VARCHAR(100) NOT NULL,
    process_status VARCHAR(50) NOT NULL,
    raw_payload TEXT,
    error_message TEXT,
    received_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_shopee_webhook_logs_order_sn ON shopee_webhook_logs(order_sn);
CREATE INDEX idx_shopee_webhook_logs_status ON shopee_webhook_logs(process_status);
