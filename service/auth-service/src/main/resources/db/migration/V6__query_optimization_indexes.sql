-- ===================================================================
-- V6__query_optimization_indexes.sql
-- Auth Service — Sprint 2: Database Index Optimization
-- ===================================================================
-- Tối ưu query performance theo ROADMAP_HOANG_LE_BACKEND_SECURITY.md:
-- "Đánh Index cho: slug, category_id, status, created_at"
-- ===================================================================

-- Index cho tìm kiếm user theo email (đã có UNIQUE nhưng thêm rõ ràng)
-- Hỗ trợ: findByEmail(), login(), forgotPassword()
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Index cho lọc user theo role (admin dashboard)
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

-- Index cho lọc user theo status
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);

-- Index cho sắp xếp theo created_at (user list pagination)
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at DESC);

-- Composite index cho user sessions lookup
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_time
    ON user_sessions(user_id, login_time DESC);
