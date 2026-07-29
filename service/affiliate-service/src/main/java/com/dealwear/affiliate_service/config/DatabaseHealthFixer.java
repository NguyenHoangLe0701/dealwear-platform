package com.dealwear.affiliate_service.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class DatabaseHealthFixer implements CommandLineRunner {

    private final JdbcTemplate jdbcTemplate;

    @Override
    public void run(String... args) {
        log.info("Checking database integrity for affiliate-service...");
        try {
            // Check if table exists
            jdbcTemplate.execute("SELECT 1 FROM affiliate_products LIMIT 1");
            log.info("Database table 'affiliate_products' is present.");
        } catch (Exception e) {
            log.warn("Table 'affiliate_products' missing or corrupted. Attempting manual fix...");
            try {
                log.info("Creating tables manually...");
                jdbcTemplate.execute("CREATE TABLE IF NOT EXISTS affiliate_products (" +
                        "id BIGINT PRIMARY KEY, " +
                        "name VARCHAR(255) NOT NULL, " +
                        "sku VARCHAR(255) UNIQUE, " +
                        "description TEXT, " +
                        "price DECIMAL(15,2), " +
                        "original_price DECIMAL(15,2), " +
                        "discount INTEGER, " +
                        "commission DOUBLE PRECISION, " +
                        "category VARCHAR(255), " +
                        "brand VARCHAR(255), " +
                        "stock INTEGER, " +
                        "image_url VARCHAR(1024), " +
                        "affiliate_link VARCHAR(1024) NOT NULL, " +
                        "status VARCHAR(50), " +
                        "created_at TIMESTAMP, " +
                        "updated_at TIMESTAMP)");
                
                jdbcTemplate.execute("CREATE TABLE IF NOT EXISTS affiliate_click_logs (" +
                        "id BIGSERIAL PRIMARY KEY, " +
                        "product_id BIGINT NOT NULL, " +
                        "ip_address VARCHAR(255), " +
                        "user_agent TEXT, " +
                        "clicked_at TIMESTAMP NOT NULL)");

                jdbcTemplate.execute("CREATE TABLE IF NOT EXISTS affiliate_orders (" +
                        "id BIGSERIAL PRIMARY KEY, " +
                        "order_sn VARCHAR(255) NOT NULL UNIQUE, " +
                        "click_id BIGINT, " +
                        "product_id BIGINT, " +
                        "order_time TIMESTAMP, " +
                        "status VARCHAR(50), " +
                        "order_value DECIMAL(15,2), " +
                        "commission DECIMAL(15,2), " +
                        "created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, " +
                        "updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)");

                log.info("Database tables verified/created successfully.");
            } catch (Exception ex) {
                log.error("Failed to create tables: {}", ex.getMessage());
            }
        }

        // Always check count and log
        try {
            log.info("Performing detailed integrity check...");
            Integer count = jdbcTemplate.queryForObject("SELECT count(*) FROM affiliate_products", Integer.class);
            log.info("Current product count in 'affiliate_products': {}", count);
            
            if (count == null || count == 0) {
                log.info("Table is empty. Inserting sample data...");
                jdbcTemplate.execute("INSERT INTO affiliate_products (id, name, sku, description, price, original_price, discount, commission, category, brand, stock, image_url, affiliate_link, status, created_at, updated_at) VALUES " +
                        "(5552341001, 'Tai nghe Bluetooth Apple AirPods Pro 2', 'AP-PRO-2', 'Tai nghe chống ồn chủ động cao cấp từ Apple', 5990000.00, 6500000.00, 8, 5.0, 'Electronics', 'Apple', 100, 'https://down-vn.img.susercontent.com/file/vn-11134207-7r98o-lnlpdj2j3w3a3c', 'https://shope.ee/8pJlK9qE7o', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP) ON CONFLICT(id) DO NOTHING");
                log.info("Sample data inserted successfully.");
            }
            
            // Fix missing products for seeded campaigns
            try {
                jdbcTemplate.execute("INSERT INTO affiliate_products (id, name, sku, description, price, original_price, discount, commission, category, brand, stock, image_url, affiliate_link, status, created_at, updated_at) VALUES " +
                        "(869827773756532700, 'Áo Thun Nam Cổ Tròn', 'AT-01', 'Áo thun nam cotton thoáng mát', 150000.00, 250000.00, 40, 10.0, 'Thời trang', 'LocalBrand', 100, 'https://down-vn.img.susercontent.com/file/vn-11134207-7r98o-lnlpdj2j3w3a3c', 'https://shope.ee/test', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP) ON CONFLICT (id) DO NOTHING");
                jdbcTemplate.execute("INSERT INTO affiliate_products (id, name, sku, description, price, original_price, discount, commission, category, brand, stock, image_url, affiliate_link, status, created_at, updated_at) VALUES " +
                        "(869827773756532768, 'Áo Thun Nam Cổ Tròn Premium', 'AT-01-P', 'Áo thun nam cotton thoáng mát', 150000.00, 250000.00, 40, 10.0, 'Thời trang', 'LocalBrand', 100, 'https://down-vn.img.susercontent.com/file/vn-11134207-7r98o-lnlpdj2j3w3a3c', 'https://shope.ee/test', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP) ON CONFLICT (id) DO NOTHING");
                jdbcTemplate.execute("INSERT INTO affiliate_products (id, name, sku, description, price, original_price, discount, commission, category, brand, stock, image_url, affiliate_link, status, created_at, updated_at) VALUES " +
                        "(869967867416067000, 'Quần Short Kaki', 'QS-01', 'Quần short nam thoải mái', 180000.00, 280000.00, 35, 12.0, 'Thời trang', 'LocalBrand', 150, 'https://down-vn.img.susercontent.com/file/vn-11134207-7r98o-lnlpdj2j3w3a3c', 'https://shope.ee/test', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP) ON CONFLICT (id) DO NOTHING");
                jdbcTemplate.execute("INSERT INTO affiliate_products (id, name, sku, description, price, original_price, discount, commission, category, brand, stock, image_url, affiliate_link, status, created_at, updated_at) VALUES " +
                        "(869967867416066958, 'Quần Short Kaki Premium', 'QS-01-P', 'Quần short nam thoải mái', 180000.00, 280000.00, 35, 12.0, 'Thời trang', 'LocalBrand', 150, 'https://down-vn.img.susercontent.com/file/vn-11134207-7r98o-lnlpdj2j3w3a3c', 'https://shope.ee/test', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP) ON CONFLICT (id) DO NOTHING");
                jdbcTemplate.execute("INSERT INTO affiliate_products (id, name, sku, description, price, original_price, discount, commission, category, brand, stock, image_url, affiliate_link, status, created_at, updated_at) VALUES " +
                        "(869957477512690600, 'Sơ Mi Tay Ngắn', 'SM-01', 'Áo sơ mi nam', 220000.00, 350000.00, 37, 15.0, 'Thời trang', 'LocalBrand', 200, 'https://down-vn.img.susercontent.com/file/vn-11134207-7r98o-lnlpdj2j3w3a3c', 'https://shope.ee/test', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP) ON CONFLICT (id) DO NOTHING");
                jdbcTemplate.execute("INSERT INTO affiliate_products (id, name, sku, description, price, original_price, discount, commission, category, brand, stock, image_url, affiliate_link, status, created_at, updated_at) VALUES " +
                        "(869957477512690567, 'Sơ Mi Tay Ngắn Premium', 'SM-01-P', 'Áo sơ mi nam', 220000.00, 350000.00, 37, 15.0, 'Thời trang', 'LocalBrand', 200, 'https://down-vn.img.susercontent.com/file/vn-11134207-7r98o-lnlpdj2j3w3a3c', 'https://shope.ee/test', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP) ON CONFLICT (id) DO NOTHING");
                jdbcTemplate.execute("INSERT INTO affiliate_products (id, name, sku, description, price, original_price, discount, commission, category, brand, stock, image_url, affiliate_link, status, created_at, updated_at) VALUES " +
                        "(869831763323971600, 'Áo Khoác Nam', 'AK-01', 'Áo khoác chống nắng', 250000.00, 400000.00, 37, 15.0, 'Thời trang', 'LocalBrand', 50, 'https://down-vn.img.susercontent.com/file/vn-11134207-7r98o-lnlpdj2j3w3a3c', 'https://shope.ee/test', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP) ON CONFLICT (id) DO NOTHING");
                jdbcTemplate.execute("INSERT INTO affiliate_products (id, name, sku, description, price, original_price, discount, commission, category, brand, stock, image_url, affiliate_link, status, created_at, updated_at) VALUES " +
                        "(869831763323971618, 'Áo Khoác Nam Premium', 'AK-01-P', 'Áo khoác chống nắng', 250000.00, 400000.00, 37, 15.0, 'Thời trang', 'LocalBrand', 50, 'https://down-vn.img.susercontent.com/file/vn-11134207-7r98o-lnlpdj2j3w3a3c', 'https://shope.ee/test', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP) ON CONFLICT (id) DO NOTHING");
            } catch (Exception ex) {
                log.warn("Could not insert extra sample products: {}", ex.getMessage());
            }
        } catch (Exception e) {
            log.error("Integrity check failed: {}", e.getMessage());
        }
    }
}
