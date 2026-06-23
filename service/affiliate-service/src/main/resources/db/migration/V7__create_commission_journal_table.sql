-- V7__create_commission_journal_table.sql
CREATE TABLE IF NOT EXISTS commission_journal (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT NOT NULL REFERENCES affiliate_orders(id),
    old_commission DECIMAL(15, 2),
    new_commission DECIMAL(15, 2),
    old_status VARCHAR(50),
    new_status VARCHAR(50),
    reason TEXT,
    changed_by VARCHAR(255) DEFAULT 'SYSTEM',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_commission_journal_order_id ON commission_journal(order_id);
CREATE INDEX IF NOT EXISTS idx_commission_journal_created_at ON commission_journal(created_at);
