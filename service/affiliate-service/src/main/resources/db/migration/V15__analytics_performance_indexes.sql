-- V15: High-performance composite indexes for Analytics & Doanh Số Pro queries
CREATE INDEX IF NOT EXISTS idx_affiliate_orders_status_date 
ON affiliate_orders(status, order_time, created_at);

CREATE INDEX IF NOT EXISTS idx_affiliate_click_logs_clicked_at 
ON affiliate_click_logs(clicked_at, utm_source);

CREATE INDEX IF NOT EXISTS idx_affiliate_orders_product_status 
ON affiliate_orders(product_id, status);
