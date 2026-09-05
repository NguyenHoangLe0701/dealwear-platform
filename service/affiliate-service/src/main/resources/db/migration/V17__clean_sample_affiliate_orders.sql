-- V17: Clean sample affiliate orders to ensure production dashboard reflects strictly real user data (0 commission when no real orders exist)
DELETE FROM affiliate_schema.affiliate_orders 
WHERE order_sn IN ('ORD-20260808-001', 'ORD-20260808-002', 'ORD-20260808-003');
