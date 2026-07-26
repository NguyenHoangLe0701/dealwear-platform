-- V13__add_more_luxury_secondhand_products.sql
-- Expand Secondhand Marketplace seed data with high-end luxury products & beautiful Unsplash imagery

INSERT INTO secondhand_items (id, name, seller_name, seller_email, seller_trust_score, category, condition_percent, price, original_price, image_url, description, status, created_at, updated_at)
VALUES 
-- PENDING (Chờ duyệt - 12 items)
('SH-1004', 'Đồng Hồ Rolex Submariner Date 40mm Ceramic', 'Nguyễn Quốc D', 'quocd@gmail.com', 96, 'Đồng hồ', 95, 285000000, 350000000, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80', 'Đồng hồ mua năm 2023, fullbox thẻ bảo hành toàn cầu. Zin nguyên bản 100%.', 'PENDING', '2026-05-02 11:20:00', '2026-05-02 11:20:00'),
('SH-1005', 'Túi Chanel Classic Double Flap Bag Caviar', 'Phạm Thu H', 'thuh@gmail.com', 94, 'Túi xách', 98, 125000000, 220000000, 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80', 'Da caviar bền bỉ, khóa vàng sắc nét, không một vết xước góc. Thẻ card đầy đủ.', 'PENDING', '2026-05-02 12:10:00', '2026-05-02 12:10:00'),
('SH-1006', 'Kính Mát Prada Symbole Sunglasses Black', 'Vũ Minh T', 'minht@gmail.com', 90, 'Phụ kiện', 99, 6500000, 12500000, 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=600&q=80', 'Kính đeo rất sang, gọng acetate chắc chắn. Tặng kèm hộp khăn lau chính hãng.', 'PENDING', '2026-05-02 13:00:00', '2026-05-02 13:00:00'),
('SH-1007', 'Giày Adidas Yeezy Boost 350 V2 Bone Size 41', 'Đỗ Hải Đ', 'haid@gmail.com', 89, 'Giày dép', 95, 4500000, 7800000, 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=600&q=80', 'Boost êm ái, thân giày trắng sạch đẹp không ố vàng. Auth 100%.', 'PENDING', '2026-05-02 14:15:00', '2026-05-02 14:15:00'),
('SH-1008', 'Túi Louis Vuitton Monogram Speedy Bandoulière 30', 'Lý Lan P', 'lanp@gmail.com', 93, 'Túi xách', 92, 22000000, 48000000, 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=600&q=80', 'Mẫu kinh điển, quai da ngả màu honey đều đẹp rất vintage. Kèm dây đeo chéo.', 'PENDING', '2026-05-02 15:30:00', '2026-05-02 15:30:00'),
('SH-1009', 'Đồng Hồ Omega Speedmaster Professional Moonwatch', 'Hoàng Anh V', 'anhv@gmail.com', 97, 'Đồng hồ', 96, 95000000, 165000000, 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=600&q=80', 'Huyền thoại Moonwatch máy cơ lên dây cót tay. Ngoại hình cực đẹp, chạy chuẩn giờ.', 'PENDING', '2026-05-02 16:00:00', '2026-05-02 16:00:00'),
('SH-1010', 'Áo Khoác Denim Balenciaga Logo Back Vintage', 'Trịnh Phương N', 'phuongn@gmail.com', 87, 'Thời trang', 94, 14500000, 32000000, 'https://images.unsplash.com/photo-1551537482-f2075a1d41f2?auto=format&fit=crop&w=600&q=80', 'Form oversize chuẩn Balenciaga, sau lưng thêu logo cực chất. Vải denim dày dặn.', 'PENDING', '2026-05-02 16:45:00', '2026-05-02 16:45:00'),
('SH-1011', 'Giày Balenciaga Triple S White Clear Sole Size 40', 'Cao Thanh S', 'thanhs@gmail.com', 91, 'Giày dép', 90, 8500000, 24000000, 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=600&q=80', 'Đế trong suốt cực đẹp, giày nặng đầm chân, hack chiều cao tốt. Đã giặt spa.', 'PENDING', '2026-05-02 17:20:00', '2026-05-02 17:20:00'),
('SH-1012', 'Ví Cầm Tay Bottega Veneta Intrecciato Leather', 'Mai Ngọc L', 'ngocl@gmail.com', 95, 'Phụ kiện', 99, 9500000, 18500000, 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=600&q=80', 'Da đan thủ công đặc trưng của Bottega, siêu mềm mại. Mới 99% không tì vết.', 'PENDING', '2026-05-02 18:00:00', '2026-05-02 18:00:00'),
('SH-1013', 'Áo Hoodie Off-White Caravaggio Arrow Print', 'Võ Duy K', 'duyk@gmail.com', 88, 'Thời trang', 92, 8900000, 19500000, 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=600&q=80', 'Áo mua tại Milan, họa tiết in lưng cực nét, chất cotton dày dặn đứng form.', 'PENDING', '2026-05-02 19:10:00', '2026-05-02 19:10:00'),
('SH-1014', 'Giày Nike Dunk Low Retro White Black Panda Size 43', 'Đinh Khắc M', 'khacm@gmail.com', 95, 'Giày dép', 95, 2200000, 4500000, 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=600&q=80', 'Panda kinh điển dễ phối đồ, giày ít mang đế chưa mòn. Box thay thế.', 'PENDING', '2026-05-02 20:00:00', '2026-05-02 20:00:00'),
('SH-1015', 'Túi Celine Triomphe Canvas Ava Shoulder Bag', 'Hồ Yến N', 'yenn@gmail.com', 99, 'Túi xách', 99, 32000000, 52000000, 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&q=80', 'Túi kẹp nách siêu hot của Celine, họa tiết Triomphe sang chảnh không tì vết.', 'PENDING', '2026-05-02 20:45:00', '2026-05-02 20:45:00'),

-- APPROVED (Đang hoạt động - 6 items)
('SH-0998', 'Đồng Hồ Cartier Tank Louis Gold 18K Vintage', 'Lê Gia H', 'giah@gmail.com', 99, 'Đồng hồ', 95, 145000000, 240000000, 'https://images.unsplash.com/photo-1508615039623-a25605d2b022?auto=format&fit=crop&w=600&q=80', 'Thiết kế quý tộc vượt thời gian, mặt số La Mã nguyên bản, dây da cá sấu xịn.', 'APPROVED', '2026-05-01 11:10:00', '2026-05-01 11:10:00'),
('SH-0997', 'Túi Hermès Birkin 30 Togo Gold Hardware', 'Nguyễn Thị M', 'thim@gmail.com', 100, 'Túi xách', 99, 350000000, 550000000, 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&w=600&q=80', 'Siêu phẩm Birkin 30 da Togo màu đen kinh điển khoá vàng. Fullset đầy đủ.', 'APPROVED', '2026-04-30 09:15:00', '2026-04-30 09:15:00'),
('SH-0996', 'Túi Saint Laurent LouLou Medium Shoulder Bag', 'Trần Mỹ T', 'myt@gmail.com', 94, 'Túi xách', 96, 28000000, 58000000, 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80', 'Đường chần chỉ chữ V sắc nét, logo YSL kim loại sáng bóng. Sang trọng dễ phối đồ.', 'APPROVED', '2026-04-29 16:30:00', '2026-04-29 16:30:00'),
('SH-0995', 'Nước Hoa Le Labo Santal 33 100ml Còn 90%', 'Bùi Đăng K', 'dangk@gmail.com', 92, 'Phụ kiện', 90, 3200000, 6500000, 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=600&q=80', 'Mùi hương gỗ đàn hương đỉnh cao, lưu hương trên 12 tiếng. Mua tại duty free.', 'APPROVED', '2026-04-28 10:00:00', '2026-04-28 10:00:00'),
('SH-0994', 'Đồng Hồ Tag Heuer Carrera Chronograph 41mm', 'Dương Anh P', 'anhp@gmail.com', 95, 'Đồng hồ', 94, 68000000, 115000000, 'https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=600&q=80', 'Đồng hồ bấm giờ thể thao phong cách tay đua, máy cơ tự động Calibre 16 bền bỉ.', 'APPROVED', '2026-04-27 15:20:00', '2026-04-27 15:20:00'),
('SH-0993', 'Túi Prada Re-Edition 2005 Nylon Mini Bag', 'Ngô Thanh Q', 'thanhq@gmail.com', 96, 'Túi xách', 97, 19500000, 38000000, 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&q=80', 'Chất liệu nylon Tessuto chống thấm nhẹ, quai xích kim loại và dây đeo bản to cá tính.', 'APPROVED', '2026-04-26 14:00:00', '2026-04-26 14:00:00'),

-- REJECTED (Bị từ chối - 3 items)
('SH-0991', 'Áo Len Celine Triomphe Wool Sweater Size M', 'Lê Cường P', 'cuongp@gmail.com', 65, 'Thời trang', 80, 3500000, 18000000, 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=600&q=80', 'Áo bị co rút nhẹ do giặt máy, mất tag phụ bên trong.', 'REJECTED', '2026-04-25 14:10:00', '2026-04-25 14:10:00'),
('SH-0990', 'Giày Adidas Samba OG Classic White Black Size 39', 'Phan Văn G', 'vang@gmail.com', 70, 'Giày dép', 75, 500000, 2600000, 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=80', 'Giày mòn nhiều đế, da phần mũi hơi bong tróc.', 'REJECTED', '2026-04-24 09:20:00', '2026-04-24 09:20:00'),
('SH-0989', 'Thắt Lưng Louis Vuitton LV Initiales 40mm Reversible', 'Vương Gia Q', 'giaq@gmail.com', 50, 'Phụ kiện', 70, 1200000, 14500000, 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=600&q=80', 'Khóa kim loại xước xát nhiều, lỗ thắt lưng bị dãn rộng.', 'REJECTED', '2026-04-23 15:45:00', '2026-04-23 15:45:00')

ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    seller_name = EXCLUDED.seller_name,
    seller_trust_score = EXCLUDED.seller_trust_score,
    category = EXCLUDED.category,
    condition_percent = EXCLUDED.condition_percent,
    price = EXCLUDED.price,
    original_price = EXCLUDED.original_price,
    image_url = EXCLUDED.image_url,
    description = EXCLUDED.description,
    status = EXCLUDED.status;
