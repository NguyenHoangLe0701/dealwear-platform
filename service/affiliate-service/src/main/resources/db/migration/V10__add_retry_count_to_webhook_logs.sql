-- ===================================================================
-- V10__add_retry_count_to_webhook_logs.sql
-- Add retry_count column to shopee_webhook_logs
-- ===================================================================

ALTER TABLE shopee_webhook_logs 
ADD COLUMN IF NOT EXISTS retry_count INTEGER NOT NULL DEFAULT 0;
