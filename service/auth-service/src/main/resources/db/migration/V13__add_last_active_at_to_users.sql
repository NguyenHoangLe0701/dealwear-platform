-- Thêm cột last_active_at để theo dõi thời gian hoạt động cuối cùng của người dùng
ALTER TABLE users ADD COLUMN last_active_at TIMESTAMP;
