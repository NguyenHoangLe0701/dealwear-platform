-- Thêm cột deleted_at để hỗ trợ tính năng Soft Delete (Xóa mềm) cho User entity
ALTER TABLE users ADD COLUMN deleted_at TIMESTAMP;
