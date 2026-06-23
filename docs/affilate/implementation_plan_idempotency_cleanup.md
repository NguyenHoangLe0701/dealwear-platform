# Kế hoạch Tích hợp: Idempotency, State Machine & Data Retention

Chào bạn, 3 vấn đề bạn nêu ra hoàn toàn chính xác đối với các hệ thống phân tán (Distributed Systems) thực tế. Mình đã rà soát lại kiến trúc của `affiliate-service` và vạch ra giải pháp như sau:

## 1. Cơ chế Idempotency & Order State Machine
- **Tình trạng hiện tại:** Hàm `reconcileOrder` hiện tại cập nhật đè (Overwrite) mọi thông tin từ Webhook xuống Database bất kể trạng thái cũ là gì. Nhờ việc Dashboard của chúng ta tính tổng hoa hồng bằng truy vấn động (SUM SQL) nên không bị lỗi "nhân đôi tiền", nhưng nó lại dính lỗi **Cập nhật ngược (Out-of-order Delivery)**. Ví dụ: Đơn đã `COMPLETED`, tự dưng Shopee gửi lại 1 webhook cũ báo `PENDING`, hệ thống sẽ cập nhật lùi lại thành `PENDING` làm mất hoa hồng!
- **Giải pháp:** 
  - Đưa vào một `Order State Machine` chặn các luồng trạng thái phi logic. Chỉ cho phép tiến lên: `PENDING` -> `COMPLETED` / `CANCELLED`. Nếu trạng thái mới giống trạng thái cũ -> Bỏ qua (Idempotency chặn vòng lặp). Nếu đơn đã `CANCELLED` thì không cho phép cập nhật lại thành `PENDING`.
  - Cập nhật hàm `reconcileOrder` trong `ReconciliationService`.

## 2. Chiến lược Xóa rác Lưu trữ (Data Retention Strategy)
- **Tình trạng hiện tại:** Bảng `affiliate_click_logs` chỉ có Insert mà không có Delete. Với hệ thống lớn, bảng này sẽ nhanh chóng đạt hàng chục triệu dòng, gây phình to Storage và chậm Database.
- **Giải pháp:**
  - Viết một hàm Native Query trong `AffiliateClickLogRepository` để xóa các dòng log thỏa mãn 2 điều kiện: 
    1. Sinh ra cách đây > 90 ngày.
    2. Không có `click_id` nào tương ứng nằm trong bảng `affiliate_order` (tức là click rác, không ra đơn).
  - Tạo `ClickLogCleanupJob` chạy tự động vào 04:00 sáng mùng 1 hàng tháng để dọn dẹp.

## User Review Required
> [!IMPORTANT]
> - Về vấn đề Xóa Log Click cũ, mình dự định thiết lập thời gian Retention là **90 ngày (3 tháng)**. Bạn thấy khoảng thời gian này đã hợp lý chưa hay muốn đổi thành 30 hoặc 60 ngày?
> - Đối với cơ chế State Machine, ngoài 3 trạng thái `PENDING`, `COMPLETED`, `CANCELLED` thì bạn có định nghĩa thêm trạng thái nào khác không (ví dụ: `SETTLED`, `RETURNED`)? Nếu không, mình sẽ chốt State Machine với 3 trạng thái cơ bản này nhé.
>
> Bạn duyệt kế hoạch này rồi báo mình tiến hành Code nhé!
