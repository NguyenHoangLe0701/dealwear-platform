-- Thêm cột event_id để chống trùng lặp thông báo (Idempotency)
ALTER TABLE notifications ADD COLUMN event_id VARCHAR(255);
CREATE INDEX idx_notifications_event_id ON notifications(event_id);
