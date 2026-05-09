-- ===================================================================
-- V4__create_user_sessions.sql
-- Auth Service — Tạo bảng lưu trữ phiên đăng nhập của người dùng
-- ===================================================================

CREATE TABLE IF NOT EXISTS user_sessions (
    id BIGSERIAL PRIMARY KEY,
    session_id VARCHAR(255) UNIQUE,
    user_id BIGINT NOT NULL,
    token VARCHAR(255),
    ip_address VARCHAR(255),
    device_name VARCHAR(255),
    os_name VARCHAR(255),
    location VARCHAR(255),
    login_time TIMESTAMP NOT NULL,
    last_activity TIMESTAMP NOT NULL,
    is_current BOOLEAN NOT NULL DEFAULT FALSE
);

-- Index để tối ưu truy vấn theo người dùng và session_id
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_session_id ON user_sessions(session_id);
