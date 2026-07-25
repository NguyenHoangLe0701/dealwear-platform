-- Migration to fix any shop products set to 'ACTIVE' by mistake back to 'APPROVED'
-- Approved products should have status 'APPROVED' to be shown on the public shelves

UPDATE shop_products 
SET status = 'APPROVED' 
WHERE status = 'ACTIVE' OR status = 'active';
