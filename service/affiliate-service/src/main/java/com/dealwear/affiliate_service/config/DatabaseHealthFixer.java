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
                        "(5552341001, 'Tai nghe Bluetooth Apple AirPods Pro 2', 'AP-PRO-2', 'Tai nghe chống ồn chủ động cao cấp từ Apple', 5990000.00, 6500000.00, 8, 5.0, 'Electronics', 'Apple', 100, 'https://down-vn.img.susercontent.com/file/vn-11134207-7r98o-lnlpdj2j3w3a3c', 'https://shope.ee/8pJlK9qE7o', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)");
                log.info("Sample data inserted successfully.");
            }
        } catch (Exception e) {
            log.error("Integrity check failed: {}", e.getMessage());
        }
    }
}
