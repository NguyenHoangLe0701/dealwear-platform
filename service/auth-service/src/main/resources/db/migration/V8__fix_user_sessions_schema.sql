-- ===================================================================
-- V8__fix_user_sessions_schema.sql
-- Auth Service — Fix user_sessions table to align with BaseEntity
-- Problem: Table was created with login_time/last_activity columns,
--          but UserSession entity extends BaseEntity which uses
--          created_at, updated_at, and version.
-- ===================================================================

-- 1. Add missing columns from BaseEntity
ALTER TABLE user_sessions
    ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE,
    ADD COLUMN IF NOT EXISTS version    BIGINT DEFAULT 0;

-- 2. Backfill updated_at where null
UPDATE user_sessions SET updated_at = created_at WHERE updated_at IS NULL;

-- 3. Remove old columns that are no longer used by the entity
ALTER TABLE user_sessions
    DROP COLUMN IF EXISTS login_time,
    DROP COLUMN IF EXISTS last_activity;
