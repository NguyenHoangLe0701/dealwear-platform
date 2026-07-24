-- PostgreSQL Schema Initialization Script for DealWear Microservices Platform

CREATE SCHEMA IF NOT EXISTS auth_schema;
CREATE SCHEMA IF NOT EXISTS product_schema;
CREATE SCHEMA IF NOT EXISTS affiliate_schema;
CREATE SCHEMA IF NOT EXISTS notification_schema;
CREATE SCHEMA IF NOT EXISTS instagram;

-- Optional: Grant permissions to application DB user if dedicated user exists
-- GRANT ALL PRIVILEGES ON SCHEMA auth_schema TO dw_user;
-- GRANT ALL PRIVILEGES ON SCHEMA product_schema TO dw_user;
-- GRANT ALL PRIVILEGES ON SCHEMA affiliate_schema TO dw_user;
-- GRANT ALL PRIVILEGES ON SCHEMA notification_schema TO dw_user;
-- GRANT ALL PRIVILEGES ON SCHEMA instagram TO dw_user;
