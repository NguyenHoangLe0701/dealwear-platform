-- Insert Sample Data for Affiliate Products
INSERT INTO affiliate_products (id, name, sku, description, price, original_price, discount, commission, category, brand, stock, image_url, affiliate_link, status, created_at, updated_at) VALUES 
(5552341001, 'Tai nghe Bluetooth Apple AirPods Pro 2', 'AP-PRO-2', 'Tai nghe chống ồn chủ động cao cấp từ Apple', 5990000.00, 6500000.00, 8, 5.0, 'Electronics', 'Apple', 100, 'https://down-vn.img.susercontent.com/file/vn-11134207-7r98o-lnlpdj2j3w3a3c', 'https://shope.ee/8pJlK9qE7o', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP), -- NOSONAR
(5552341002, 'Áo Khoác Nỉ Hoodie Form Rộng DealWear', 'HOODIE-01', 'Áo hoodie unisex form rộng cực chất', 250000.00, 350000.00, 28, 10.0, 'Fashion', 'DealWear', 500, 'https://down-vn.img.susercontent.com/file/vn-11134201-23030-x0m...', 'https://shope.ee/99xT2...', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP), -- NOSONAR
(5552341003, 'Sạc dự phòng Anker PowerCore 10000mAh', 'ANKER-10K', 'Sạc dự phòng nhỏ gọn, sạc nhanh 20W', 450000.00, 500000.00, 10, 8.5, 'Accessories', 'Anker', 200, 'https://down-vn.img.susercontent.com/file/vn-11134207-7r98o-lmq...', 'https://shope.ee/100K2...', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT (id) DO NOTHING; -- NOSONAR
-- Insert Sample Click Logs
INSERT INTO affiliate_click_logs (product_id, ip_address, user_agent, clicked_at) VALUES
(5552341001, '192.168.1.1', 'Mozilla/5.0 (Windows NT 10.0)', CURRENT_TIMESTAMP - INTERVAL '1 hour'),
(5552341001, '192.168.1.2', 'Mozilla/5.0 (iPhone)', CURRENT_TIMESTAMP - INTERVAL '2 hours'),
(5552341001, '192.168.1.3', 'Mozilla/5.0 (Macintosh)', CURRENT_TIMESTAMP - INTERVAL '5 minutes'),
(5552341002, '192.168.1.4', 'Mozilla/5.0 (Windows NT 10.0)', CURRENT_TIMESTAMP - INTERVAL '30 minutes'),
(5552341002, '192.168.1.5', 'Mozilla/5.0 (Android)', CURRENT_TIMESTAMP - INTERVAL '15 minutes');
