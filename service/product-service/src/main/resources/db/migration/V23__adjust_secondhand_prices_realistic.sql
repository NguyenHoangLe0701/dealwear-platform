-- V23__adjust_secondhand_prices_realistic.sql
-- Adjust secondhand product prices to be realistic and affordable for streetwear & casual fashion (from 150,000 VND to 2,500,000 VND)

UPDATE secondhand_items SET price = 450000, original_price = 1200000 WHERE id = 'SH-0999';
UPDATE secondhand_items SET price = 350000, original_price = 950000 WHERE id = 'SH-0998';
UPDATE secondhand_items SET name = 'Túi Chéo MLB NY Monogram Auth', price = 450000, original_price = 1450000 WHERE id = 'SH-0997';
UPDATE secondhand_items SET name = 'Túi Da Nam Pedro Casual Messenger', price = 650000, original_price = 1800000 WHERE id = 'SH-0996';
UPDATE secondhand_items SET price = 850000, original_price = 2200000 WHERE id = 'SH-0995';
UPDATE secondhand_items SET name = 'Đồng Hồ Casio Edifice Chronograph Auth', price = 1250000, original_price = 3500000 WHERE id = 'SH-0994';
UPDATE secondhand_items SET name = 'Túi Bao Tử Coach Leather Belt Bag', price = 1150000, original_price = 3200000 WHERE id = 'SH-0993';
UPDATE secondhand_items SET name = 'Đồng Hồ Seiko 5 Automatic Quân Đội', price = 1850000, original_price = 4500000 WHERE id = 'SH-0992';
UPDATE secondhand_items SET name = 'Giày Nike Air Force 1 All White Cũ', price = 650000, original_price = 2300000 WHERE id = 'SH-0991';
UPDATE secondhand_items SET name = 'Kính Mát Ray-Ban Aviator Classic Auth', price = 1200000, original_price = 3800000 WHERE id = 'SH-0990';
UPDATE secondhand_items SET name = 'Túi Da Bò Nam Handmade Vintage', price = 550000, original_price = 1500000 WHERE id = 'SH-0989';
UPDATE secondhand_items SET name = 'Áo Khoác Denim Jacket Levi''s Trucker', price = 480000, original_price = 1600000 WHERE id = 'SH-0988';
UPDATE secondhand_items SET name = 'Túi Tote Bag Canvas Dickies', price = 180000, original_price = 550000 WHERE id = 'SH-0987';
UPDATE secondhand_items SET name = 'Giày Adidas Samba OG Black White', price = 950000, original_price = 2600000 WHERE id = 'SH-0986';
UPDATE secondhand_items SET name = 'Đồng Hồ Orient Bambino Gen 2 Auth', price = 2100000, original_price = 5500000 WHERE id = 'SH-0985';
UPDATE secondhand_items SET name = 'Áo Phông Stussy Basic Logo T-Shirt', price = 280000, original_price = 850000 WHERE id = 'SH-0984';
UPDATE secondhand_items SET name = 'Túi Đeo Chéo Supreme Shoulder Bag', price = 420000, original_price = 1200000 WHERE id = 'SH-0983';
UPDATE secondhand_items SET price = 850000, original_price = 2400000 WHERE id = 'SH-0982';
UPDATE secondhand_items SET name = 'Đồng Hồ Citizen Eco-Drive Titanium', price = 1650000, original_price = 4800000 WHERE id = 'SH-0981';
UPDATE secondhand_items SET name = 'Áo Hoodie ADLV Baby Face Form Rộng', price = 550000, original_price = 1800000 WHERE id = 'SH-0980';
UPDATE secondhand_items SET name = 'Túi Xách Da Nam Zara Man Business', price = 490000, original_price = 1400000 WHERE id = 'SH-0979';
UPDATE secondhand_items SET name = 'Giày New Balance 530 White Silver Cũ', price = 750000, original_price = 2200000 WHERE id = 'SH-0978';
UPDATE secondhand_items SET name = 'Kính Mát Gentle Monster South Side', price = 1100000, original_price = 3200000 WHERE id = 'SH-0977';
UPDATE secondhand_items SET name = 'Ví Da Bò Nam Tommy Hilfiger Auth', price = 350000, original_price = 1100000 WHERE id = 'SH-0976';

-- Safety clamp for any other secondhand items with high price
UPDATE secondhand_items 
SET price = LEAST(price, 2500000), 
    original_price = LEAST(original_price, 6500000) 
WHERE price > 3000000;
