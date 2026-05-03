-- ===================================================================
-- V2__add_composite_indexes.sql
-- Notification Service — B+Tree Composite Indexes
-- Theo blueprint: Task 2.1 (B+Tree Composite Index cho notifications)
-- ===================================================================

-- 1. Composite B+Tree index: tìm theo recipient + sort theo created_at
--    Dùng cho query: findByRecipientOrderByCreatedAtDesc
--    PostgreSQL sẽ dùng Index-Only Scan thay vì Full Table Scan + Sort
CREATE INDEX IF NOT EXISTS idx_notifications_recipient_created
    ON notifications(recipient, created_at DESC);

-- 2. Partial Index: chỉ index notifications CHƯA đọc
--    Tiết kiệm ~80% dung lượng index (hầu hết notifications sẽ được đọc)
--    Dùng cho "badge count" / unread notifications
CREATE INDEX IF NOT EXISTS idx_notifications_unread
    ON notifications(recipient, created_at DESC)
    WHERE is_read = false;

-- 3. BRIN Index trên created_at cho range queries (timestamp tăng dần tự nhiên)
--    Thích hợp hơn B+Tree cho dữ liệu "thêm mới liên tục theo thời gian"
CREATE INDEX IF NOT EXISTS idx_notifications_created_brin
    ON notifications USING BRIN(created_at);
