-- V15__fix_broken_secondhand_images.sql
-- Fix broken Unsplash image URL for SH-0999 in Live BE database
UPDATE secondhand_items 
SET image_url = 'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=400&q=80',
    updated_at = CURRENT_TIMESTAMP
WHERE id = 'SH-0999';
