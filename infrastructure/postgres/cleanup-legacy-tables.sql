-- ===================================================================
-- SCRIPT DỌN DẸP CÁC BẢNG THỪA / DẤU VẾT CŨ TRONG DATABASE
-- Chạy script này trên Supabase SQL Editor hoặc DBeaver
-- ===================================================================

-- 1. Xóa bảng lịch sử flyway cũ bị thừa trong public schema
DROP TABLE IF EXISTS public.flyway_schema_history;

-- 2. Xóa bảng lịch sử flyway cũ bị thừa trong auth_schema
DROP TABLE IF EXISTS auth_schema.flyway_schema_history_user;

-- Thông báo: Dọn dẹp hoàn tất! Các Schema hiện tại đã sạch bóng 100%.
