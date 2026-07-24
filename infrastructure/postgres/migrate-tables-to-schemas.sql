-- ===================================================================
-- SCRIPT CHUYỂN TOÀN BỘ BẢNG TỪ PUBLIC SCHEMA SANG SCHEMA RIÊNG
-- Chạy script này trực tiếp trên DBeaver / DataGrip / pgAdmin
-- ===================================================================

-- Bước 1: Khởi tạo các Schema độc lập
CREATE SCHEMA IF NOT EXISTS auth_schema;
CREATE SCHEMA IF NOT EXISTS product_schema;
CREATE SCHEMA IF NOT EXISTS affiliate_schema;
CREATE SCHEMA IF NOT EXISTS notification_schema;

-- ===================================================================
-- Bước 2: Chuyển các bảng của AUTH SERVICE sang auth_schema
-- ===================================================================
ALTER TABLE IF EXISTS public.users SET SCHEMA auth_schema;
ALTER TABLE IF EXISTS public.refresh_tokens SET SCHEMA auth_schema;
ALTER TABLE IF EXISTS public.password_reset_tokens SET SCHEMA auth_schema;
ALTER TABLE IF EXISTS public.user_sessions SET SCHEMA auth_schema;
ALTER TABLE IF EXISTS public.flyway_schema_history_auth SET SCHEMA auth_schema;
ALTER TABLE IF EXISTS public.flyway_schema_history_user SET SCHEMA auth_schema;

-- ===================================================================
-- Bước 3: Chuyển các bảng của PRODUCT SERVICE sang product_schema
-- ===================================================================
ALTER TABLE IF EXISTS public.products SET SCHEMA product_schema;
ALTER TABLE IF EXISTS public.shop_products SET SCHEMA product_schema;
ALTER TABLE IF EXISTS public.product_categories SET SCHEMA product_schema;
ALTER TABLE IF EXISTS public.partner_shops SET SCHEMA product_schema;
ALTER TABLE IF EXISTS public.shop_product_categories SET SCHEMA product_schema;
ALTER TABLE IF EXISTS public.user_favorites SET SCHEMA product_schema;
ALTER TABLE IF EXISTS public.outbox SET SCHEMA product_schema;
ALTER TABLE IF EXISTS public.vouchers SET SCHEMA product_schema;
ALTER TABLE IF EXISTS public.deal_reports SET SCHEMA product_schema;
ALTER TABLE IF EXISTS public.flyway_schema_history_product SET SCHEMA product_schema;

-- ===================================================================
-- Bước 4: Chuyển các bảng của AFFILIATE SERVICE sang affiliate_schema
-- ===================================================================
ALTER TABLE IF EXISTS public.affiliate_products SET SCHEMA affiliate_schema;
ALTER TABLE IF EXISTS public.affiliate_click_logs SET SCHEMA affiliate_schema;
ALTER TABLE IF EXISTS public.affiliate_orders SET SCHEMA affiliate_schema;
ALTER TABLE IF EXISTS public.commission_journal SET SCHEMA affiliate_schema;
ALTER TABLE IF EXISTS public.shopee_webhook_logs SET SCHEMA affiliate_schema;
ALTER TABLE IF EXISTS public.webhook_events SET SCHEMA affiliate_schema;
ALTER TABLE IF EXISTS public.sys_configs SET SCHEMA affiliate_schema;
ALTER TABLE IF EXISTS public.flyway_schema_history_affiliate SET SCHEMA affiliate_schema;

-- ===================================================================
-- Bước 5: Chuyển các bảng của NOTIFICATION SERVICE sang notification_schema
-- ===================================================================
ALTER TABLE IF EXISTS public.notifications SET SCHEMA notification_schema;
ALTER TABLE IF EXISTS public.failed_emails SET SCHEMA notification_schema;
ALTER TABLE IF EXISTS public.user_push_tokens SET SCHEMA notification_schema;
ALTER TABLE IF EXISTS public.flyway_schema_history_notification SET SCHEMA notification_schema;

-- Kết thúc script. Bấm F5 / Refresh lại DBeaver để thấy các Schema mới!
