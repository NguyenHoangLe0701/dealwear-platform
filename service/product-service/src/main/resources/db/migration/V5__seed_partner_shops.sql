-- ===================================================================
-- V5__seed_partner_shops.sql
-- Seed real-world partner shops for demonstration
-- ===================================================================

-- 1. Shop: Au Agpt (Instagram: aphiau_garments)
INSERT INTO partner_shops (id, slug, name, description, logo, cover_image, category, website, commission_rate, discount_code, discount_percent, featured, status)
VALUES (1778600000001, 'aphiau-garments', 'Au Agpt (A Phi Âu) 👕', 'High-end streetwear and artisanal garments from Vietnam.', 
        '/src/image/auagpt.jpg', 
        '/src/image/auagpt.jpg', 
        'Thời trang', 'https://www.instagram.com/aphiau_garments/', 15.00, 'APHIAU10', 10.00, TRUE, 'active')
ON CONFLICT (slug) DO NOTHING;

-- 2. Shop: Beyond the Arch (Instagram: beyond.the.arch)
INSERT INTO partner_shops (id, slug, name, description, logo, cover_image, category, website, commission_rate, discount_code, discount_percent, featured, status)
VALUES (1778600000002, 'beyond-the-arch', 'Beyond the Arch 🏛️', 'Experimental fashion and conceptual design studio.', 
        '/src/image/beyond.jpg', 
        '/src/image/beyond.jpg', 
        'Thời trang', 'https://www.instagram.com/beyond.the.arch/', 12.00, 'ARCH5', 5.00, TRUE, 'active')
ON CONFLICT (slug) DO NOTHING;
