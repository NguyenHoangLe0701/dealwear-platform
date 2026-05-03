-- ===================================================================
-- V2__add_user_indexes.sql
-- User Service — B+Tree indexes cho các cột truy vấn thường xuyên
-- ===================================================================

-- Index trên email (nếu chưa có qua UNIQUE constraint)
-- Hỗ trợ findByEmail() — query xuất hiện ở hầu hết API
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Index trên status — hỗ trợ filter user theo trạng thái (ACTIVE, BANNED, ...)
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);

-- Index trên role — hỗ trợ filter user theo role (ROLE_USER, ROLE_ADMIN)
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Composite index trên (status, created_at DESC) — admin panel phân trang user
CREATE INDEX IF NOT EXISTS idx_users_status_created
    ON users(status, created_at DESC);
