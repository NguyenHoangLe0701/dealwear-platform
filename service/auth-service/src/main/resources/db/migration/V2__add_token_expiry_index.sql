-- ===================================================================
-- V2__add_token_expiry_index.sql
-- Auth Service — Index cho token cleanup scheduler
-- ===================================================================

-- B+Tree index trên expiry_date
-- Hỗ trợ TokenCleanupScheduler: DELETE FROM refresh_tokens WHERE expiry_date < NOW()
-- Không có index → full table scan mỗi đêm 2AM
-- Có index → index scan, chỉ tìm đúng tokens hết hạn
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_expiry
    ON refresh_tokens(expiry_date);
