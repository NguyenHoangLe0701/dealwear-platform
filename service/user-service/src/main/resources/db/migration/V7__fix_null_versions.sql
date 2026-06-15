-- Migration: Set null versions to 0
-- Service: user-service

UPDATE users SET version = 0 WHERE version IS NULL;
