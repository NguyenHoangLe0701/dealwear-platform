-- ===================================================================
-- V5__token_rotation_support.sql
-- Auth Service — Refresh Token Rotation & Replay Attack Detection
-- ===================================================================
-- Tham khảo: OWASP Token Best Practices
-- https://auth0.com/docs/secure/tokens/refresh-tokens/refresh-token-rotation
--
-- Thay đổi:
-- 1. Thêm cột token_family: nhóm các token trong cùng chuỗi rotation
-- 2. Thêm cột revoked: đánh dấu token đã bị vô hiệu hóa
-- 3. Xóa UNIQUE constraint trên user_id (1 user có thể có nhiều token)
-- 4. Thêm indexes cho tối ưu performance
-- ===================================================================

-- Bước 1: Xóa dữ liệu cũ (không tương thích với schema mới)
-- Token cũ không có token_family nên phải xóa sạch
TRUNCATE TABLE refresh_tokens;

-- Bước 2: Xóa UNIQUE constraint trên user_id
-- Một user giờ có thể có nhiều refresh token (multi-device + rotation chain)
ALTER TABLE refresh_tokens DROP CONSTRAINT IF EXISTS refresh_tokens_user_id_key;

-- Bước 3: Thêm cột token_family — nhóm các token rotation lại với nhau
ALTER TABLE refresh_tokens
    ADD COLUMN token_family VARCHAR(255) NOT NULL DEFAULT '';

-- Bước 4: Thêm cột revoked — đánh dấu token cũ sau mỗi lần rotation
ALTER TABLE refresh_tokens
    ADD COLUMN revoked BOOLEAN NOT NULL DEFAULT false;

-- Bước 5: Indexes cho Token Rotation
-- Index tìm kiếm theo family (cho Replay Attack Detection: revoke toàn bộ family)
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_family
    ON refresh_tokens(token_family);

-- Index cho batch cleanup revoked tokens
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_revoked
    ON refresh_tokens(revoked) WHERE revoked = true;

-- Composite index: user + revoked (tìm token active của user)
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_active
    ON refresh_tokens(user_id, revoked) WHERE revoked = false;
