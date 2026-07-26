-- V21__fix_all_secondhand_images.sql
-- Fix broken Unsplash image URLs and sky gradient placeholders in secondhand_items table

UPDATE secondhand_items 
SET image_url = 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'SH-0999';

UPDATE secondhand_items 
SET image_url = 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=600&q=80',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'SH-0998';
