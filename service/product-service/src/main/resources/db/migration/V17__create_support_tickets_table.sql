CREATE TABLE IF NOT EXISTS support_tickets (
    id VARCHAR(50) PRIMARY KEY,
    ticket_code VARCHAR(50) UNIQUE NOT NULL,
    customer_name VARCHAR(150) NOT NULL,
    customer_email VARCHAR(150) NOT NULL,
    topic VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'NEW',
    priority VARCHAR(20) NOT NULL DEFAULT 'NORMAL',
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ticket_replies (
    id VARCHAR(50) PRIMARY KEY,
    ticket_id VARCHAR(50) NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
    sender_type VARCHAR(20) NOT NULL, -- 'ADMIN' or 'CUSTOMER'
    sender_name VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_support_tickets_status ON support_tickets(status);
CREATE INDEX IF NOT EXISTS idx_support_tickets_code ON support_tickets(ticket_code);
CREATE INDEX IF NOT EXISTS idx_support_tickets_created_at ON support_tickets(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ticket_replies_ticket_id ON ticket_replies(ticket_id);

-- Seed initial support tickets for demo and testing in production mode
INSERT INTO support_tickets (id, ticket_code, customer_name, customer_email, topic, message, status, priority, is_read, created_at, updated_at)
VALUES 
('TICK-1001', 'DW-2026-8801', 'Nguyễn Thu Hà', 'thuha.nguyen@gmail.com', 'Hỗ trợ đơn hàng & vận chuyển', 'Mình đã đặt mua chiếc túi xách Gucci secondhand (SH-1003) hôm qua nhưng chưa thấy shipper liên hệ giao hàng. Shop tra cứu giúp mình mã đơn với ạ!', 'NEW', 'HIGH', FALSE, '2026-07-25 09:15:00', '2026-07-25 09:15:00'),
('TICK-1002', 'DW-2026-8802', 'Lê Quốc Bảo', 'quocbao.le@gmail.com', 'Hỏi về thông tin sản phẩm', 'Cho mình hỏi đồng hồ Rolex Submariner (SH-1011) bên shop có sổ bảo hành chính hãng không và có hỗ trợ kiểm định tại trung tâm thứ 3 trước khi thanh toán không?', 'IN_PROGRESS', 'NORMAL', TRUE, '2026-07-25 08:30:00', '2026-07-25 10:00:00'),
('TICK-1003', 'DW-2026-8803', 'Trần Minh Tâm', 'minhtam.tran@yahoo.com', 'Hợp tác kinh doanh & Đại lý', 'Chào DealWear, mình là chủ cửa hàng Luxury Vintage tại Hà Nội, mình muốn ký gửi số lượng lớn 15 túi xách Hermès và Chanel lên nền tảng thì chính sách chiết khấu như thế nào?', 'RESOLVED', 'NORMAL', TRUE, '2026-07-24 14:20:00', '2026-07-24 16:45:00')
ON CONFLICT (id) DO NOTHING;

INSERT INTO ticket_replies (id, ticket_id, sender_type, sender_name, message, created_at)
VALUES 
('REP-1001', 'TICK-1002', 'ADMIN', 'DealWear Support Team', 'Chào anh Bảo, đồng hồ Rolex Submariner SH-1011 đầy đủ hộp sổ thẻ bảo hành chính hãng (Fullset). DealWear hỗ trợ anh mang sản phẩm đến bất kỳ trung tâm kiểm định uy tín nào tại TP.HCM để check trước khi giao dịch ạ!', '2026-07-25 10:00:00'),
('REP-1002', 'TICK-1003', 'ADMIN', 'DealWear Partner Relationship', 'Chào anh Tâm, DealWear rất hân hạnh được hợp tác cùng Luxury Vintage. Đối với đối tác ký gửi trên 10 sản phẩm Luxury, chiết khấu hoa hồng ưu đãi giảm chỉ còn 3% (mặc định 5%). Đội ngũ phát triển đối tác sẽ liên hệ qua Zalo/Email cho anh trong chiều nay ạ.', '2026-07-24 16:45:00')
ON CONFLICT (id) DO NOTHING;
