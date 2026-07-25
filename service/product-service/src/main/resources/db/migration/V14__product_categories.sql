-- ============================================================
-- V8: Product Category System (WooCommerce-style)
-- ============================================================

-- 1. Bảng danh mục sản phẩm (hỗ trợ phân cấp cha-con)
CREATE TABLE IF NOT EXISTS product_categories (
    id            BIGINT PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    slug          VARCHAR(120) NOT NULL UNIQUE,
    description   TEXT,
    image_url     TEXT,
    parent_id     BIGINT REFERENCES product_categories(id) ON DELETE SET NULL,
    display_order INT NOT NULL DEFAULT 0,
    is_active     BOOLEAN NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMP DEFAULT NOW(),
    updated_at    TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_category_slug     ON product_categories(slug);
CREATE INDEX IF NOT EXISTS idx_category_parent   ON product_categories(parent_id);
CREATE INDEX IF NOT EXISTS idx_category_active   ON product_categories(is_active);

-- 2. Bảng quan hệ nhiều-nhiều: sản phẩm ↔ danh mục
CREATE TABLE IF NOT EXISTS shop_product_categories (
    product_id  BIGINT NOT NULL REFERENCES shop_products(id) ON DELETE CASCADE,
    category_id BIGINT NOT NULL REFERENCES product_categories(id) ON DELETE CASCADE,
    PRIMARY KEY (product_id, category_id)
);

CREATE INDEX IF NOT EXISTS idx_spc_product  ON shop_product_categories(product_id);
CREATE INDEX IF NOT EXISTS idx_spc_category ON shop_product_categories(category_id);

-- 3. Thêm cột featured và display_order vào shop_products
ALTER TABLE shop_products
    ADD COLUMN IF NOT EXISTS featured      BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS display_order INT NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_shop_product_featured ON shop_products(featured);

-- 4. Seed dữ liệu danh mục mặc định
-- Dùng ID cố định nhỏ để tránh xung đột với TSID generator (TSID > 1000000)
INSERT INTO product_categories (id, name, slug, display_order, parent_id) VALUES
    (1,  'Thời trang',   'thoi-trang',  1,  NULL),
    (2,  'Áo khoác',     'ao-khoac',    2,  1),
    (3,  'Áo',           'ao',          3,  1),
    (4,  'Áo phông',     'ao-phong',    4,  3),
    (5,  'Áo sơ mi',     'ao-so-mi',    5,  3),
    (6,  'Quần',         'quan',        6,  1),
    (7,  'Quần jeans',   'quan-jeans',  7,  6),
    (8,  'Quần short',   'quan-short',  8,  6),
    (9,  'Túi & Balo',   'tui-balo',    9,  NULL),
    (10, 'Phụ kiện',     'phu-kien',    10, NULL),
    (11, 'Giày dép',     'giay-dep',    11, NULL),
    (12, 'Mỹ phẩm',      'my-pham',     12, NULL),
    (13, 'Secondhand',   'secondhand',  13, NULL)
ON CONFLICT (id) DO NOTHING;
