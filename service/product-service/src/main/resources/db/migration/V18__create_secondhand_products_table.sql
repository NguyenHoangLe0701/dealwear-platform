CREATE TABLE IF NOT EXISTS secondhand_items (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    seller_name VARCHAR(255) NOT NULL,
    seller_email VARCHAR(255) NOT NULL,
    seller_trust_score INT DEFAULT 80,
    category VARCHAR(100) NOT NULL,
    condition_percent INT NOT NULL,
    price NUMERIC(15, 2) NOT NULL,
    original_price NUMERIC(15, 2) NOT NULL,
    image_url VARCHAR(500),
    description TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING', -- NOSONAR
    reject_reason TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_secondhand_status ON secondhand_items(status);
CREATE INDEX IF NOT EXISTS idx_secondhand_created_at ON secondhand_items(created_at DESC);

-- Seed initial items to match Frontend Mock Data
INSERT INTO secondhand_items (id, name, seller_name, seller_email, seller_trust_score, category, condition_percent, price, original_price, image_url, description, status, created_at, updated_at)
VALUES 
('SH-1001', 'Áo Hoodie Essentials Fear of God Cũ', 'Trần Văn A', 'vana@gmail.com', 85, 'Thời trang', 95, 850000, 2500000, 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=400&q=80', 'Áo mình mặc được 3 lần, còn tag cổ. Cần pass lại do chật. Đảm bảo real bao check auth.', 'PENDING', '2026-05-02 10:15:00', '2026-05-02 10:15:00'), -- NOSONAR
('SH-1002', 'Giày Nike Air Force 1 Trắng Size 42', 'Bùi Thị B', 'thib@gmail.com', 92, 'Giày dép', 90, 600000, 2200000, 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=400&q=80', 'Giày đi hơi mòn gót nhẹ, đã vệ sinh sạch sẽ ở Extrim. Fix nhẹ cho ai lấy nhanh.', 'PENDING', '2026-05-02 09:30:00', '2026-05-02 09:30:00'), -- NOSONAR
('SH-1003', 'Túi xách Gucci Marmont Auth 100%', 'Lê Hoàng C', 'hoangc@gmail.com', 40, 'Túi xách', 99, 1500000, 45000000, 'https://images.unsplash.com/photo-1584916201218-f4242ceb4809?auto=format&fit=crop&w=400&q=80', 'Túi như mới, hàng like auth 1:1 siêu cấp.', 'PENDING', '2026-05-02 08:45:00', '2026-05-02 08:45:00'), -- NOSONAR
('SH-0999', 'Áo khoác The North Face', 'Đặng D', 'dangd@gmail.com', 98, 'Thời trang', 85, 450000, 1200000, 'https://images.unsplash.com/photo-1551028719-0c122811a528?auto=format&fit=crop&w=400&q=80', 'Áo chống nước tốt, hơi sờn tay áo trái.', 'APPROVED', '2026-05-01 14:20:00', '2026-05-01 14:20:00') -- NOSONAR
ON CONFLICT (id) DO NOTHING;
