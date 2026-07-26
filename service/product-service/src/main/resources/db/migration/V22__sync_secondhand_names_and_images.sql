-- V22__sync_secondhand_names_and_images.sql
-- Sync product names, categories, prices, and descriptions in live database to match verified Unsplash images

UPDATE secondhand_items 
SET name = 'Áo Khoác Blazer Streetwear Zara Basic Form Rộng',
    category = 'Thời trang',
    price = 450000,
    original_price = 1200000,
    description = 'Áo blazer form rộng thời trang streetstyle, chất vải dày dặn đứng dáng.'
WHERE id = 'SH-0999';

UPDATE secondhand_items 
SET name = 'Bộ Trang Điểm Bobbi Brown & MAC Cosmetics Auth 95%',
    category = 'Phụ kiện',
    price = 1450000,
    original_price = 3200000,
    description = 'Bộ trang điểm chính hãng gồm phấn phủ Bobbi Brown và son MAC, mới test màu 1 lần.'
WHERE id = 'SH-0998';

UPDATE secondhand_items 
SET name = 'Túi Xách Valentino Pink Chevron Leather Shoulder Bag',
    category = 'Túi xách',
    price = 35000000,
    original_price = 55000000,
    description = 'Túi da thật họa tiết chevron màu hồng ngọt ngào sang trọng. Fullset hộp túi vải đầy đủ.'
WHERE id = 'SH-0997';

UPDATE secondhand_items 
SET name = 'Nước Hoa Chanel Coco Noir Eau De Parfum 100ml',
    category = 'Phụ kiện',
    price = 3200000,
    original_price = 6500000,
    description = 'Mùi hương quyến rũ sang chảnh đặc trưng của Chanel Coco Noir, lưu hương cực lâu. Còn 90%.'
WHERE id = 'SH-0995';
