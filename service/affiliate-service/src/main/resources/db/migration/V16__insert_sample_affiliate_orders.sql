-- V16: Insert sample completed affiliate orders for live revenue analytics demonstration
INSERT INTO affiliate_schema.affiliate_orders (order_sn, click_id, product_id, order_time, status, order_value, commission, created_at, updated_at)
VALUES 
('ORD-20260808-001', 1, 5552341001, NOW() - INTERVAL '3 hours', 'COMPLETED', 5990000.00, 299500.00, NOW() - INTERVAL '3 hours', NOW()),
('ORD-20260808-002', 2, 5552341002, NOW() - INTERVAL '2 hours', 'PAID', 500000.00, 50000.00, NOW() - INTERVAL '2 hours', NOW()),
('ORD-20260808-003', 4, 5552341002, NOW() - INTERVAL '30 minutes', 'COMPLETED', 250000.00, 25000.00, NOW() - INTERVAL '30 minutes', NOW())
ON CONFLICT (order_sn) DO NOTHING;
