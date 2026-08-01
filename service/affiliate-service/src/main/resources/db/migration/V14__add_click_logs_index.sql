-- V14: Add index on clicked_at for affiliate_click_logs to optimize time-series queries
CREATE INDEX IF NOT EXISTS idx_affiliate_click_logs_clicked_at ON affiliate_click_logs(clicked_at DESC);
CREATE INDEX IF NOT EXISTS idx_affiliate_click_logs_product_clicked ON affiliate_click_logs(product_id, clicked_at DESC);
