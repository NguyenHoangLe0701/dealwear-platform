-- V5__create_user_push_tokens.sql
-- Create user_push_tokens table for browser / extension / app push notifications
CREATE TABLE IF NOT EXISTS user_push_tokens (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(36) NOT NULL,
    device_token TEXT NOT NULL,
    device_type VARCHAR(20) NOT NULL DEFAULT 'WEB', -- WEB, CHROME_EXT, ANDROID, IOS
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_push_tokens_user_id ON user_push_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_push_tokens_device_type ON user_push_tokens(device_type);
