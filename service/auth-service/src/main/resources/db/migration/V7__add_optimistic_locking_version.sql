-- Migration: Add version column for Optimistic Locking
-- Service: auth-service

ALTER TABLE users ADD COLUMN IF NOT EXISTS version BIGINT DEFAULT 0;
