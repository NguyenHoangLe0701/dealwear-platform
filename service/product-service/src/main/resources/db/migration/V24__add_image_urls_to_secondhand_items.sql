-- V24__add_image_urls_to_secondhand_items.sql
-- Add image_urls column to support multiple consignment images in backend
ALTER TABLE secondhand_items ADD COLUMN IF NOT EXISTS image_urls TEXT;
