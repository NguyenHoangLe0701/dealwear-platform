-- ===================================================================
-- V6__ensure_moderation_columns.sql
-- Forcefully ensure moderation columns exist in shop_products
-- ===================================================================

DO $$
DECLARE
    t_name TEXT := 'shop_products';
BEGIN
    -- reject_reason
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = t_name AND COLUMN_NAME = 'reject_reason') THEN
        EXECUTE format('ALTER TABLE %I ADD COLUMN reject_reason TEXT', t_name);
    END IF;

    -- moderated_by
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = t_name AND COLUMN_NAME = 'moderated_by') THEN
        EXECUTE format('ALTER TABLE %I ADD COLUMN moderated_by VARCHAR(100)', t_name);
    END IF;

    -- moderated_at
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = t_name AND COLUMN_NAME = 'moderated_at') THEN
        EXECUTE format('ALTER TABLE %I ADD COLUMN moderated_at TIMESTAMP', t_name);
    END IF;

    -- version
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = t_name AND COLUMN_NAME = 'version') THEN
        EXECUTE format('ALTER TABLE %I ADD COLUMN version BIGINT DEFAULT 0', t_name);
    END IF;

    -- created_at
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = t_name AND COLUMN_NAME = 'created_at') THEN
        EXECUTE format('ALTER TABLE %I ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP', t_name);
    END IF;

    -- updated_at
    IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = t_name AND COLUMN_NAME = 'updated_at') THEN
        EXECUTE format('ALTER TABLE %I ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP', t_name);
    END IF;
END $$;
