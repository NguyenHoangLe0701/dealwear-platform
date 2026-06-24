-- V9__add_utm_to_click_logs.sql
ALTER TABLE affiliate_click_logs 
ADD COLUMN utm_source VARCHAR(255),
ADD COLUMN utm_campaign VARCHAR(255);
