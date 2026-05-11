-- ===================================================================
-- V9__remove_unique_user_id_refresh_tokens.sql
-- Auth Service — Allow multiple refresh tokens per user
-- ===================================================================

-- 1. Drop the unique constraint on user_id in refresh_tokens table.
-- The constraint name from the error log was "uk7tdcd6ab5wsgoudnvj7xf1b7l".
-- We use a more generic approach to find and drop it if possible, 
-- but since we have the name from the log, we can use it directly.

ALTER TABLE refresh_tokens DROP CONSTRAINT IF EXISTS uk7tdcd6ab5wsgoudnvj7xf1b7l;

-- Also try the default name pattern if the above doesn't match some environments
ALTER TABLE refresh_tokens DROP CONSTRAINT IF EXISTS refresh_tokens_user_id_key;

-- 2. Ensure we have an index for user_id since it's no longer a unique key
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON refresh_tokens(user_id);
