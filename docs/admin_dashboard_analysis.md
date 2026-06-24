# Phân tích Kỹ thuật Hệ thống Admin Dashboard (DealWear)

Tài liệu này cung cấp cái nhìn tổng quan và chi tiết về toàn bộ kiến trúc frontend của Admin Dashboard (`src/pages/admin`), nhằm xác định các tính năng đã hoàn thiện, các tính năng còn dang dở (placeholder), và các tính năng bị bỏ quên trong quá trình chuyển đổi (refactor) sang mô hình Pure Affiliate.

---

## 1. TỔNG QUAN KIẾN TRÚC & MENU
Hiện tại, menu bên trái (`menuItems.js`) chia làm 3 nhóm chính:
1. **Thống kê & Phân tích**: `DashboardPage`, `ReportsPage` (Vừa khôi phục), `CommissionsPage`.
2. **Vận hành AI Thương mại**: `PartnerShopsPage`, `ProductsPage`, `CrawlerJobsPage`, `AiProcessingPage`, `WorkflowStatusPage`.
3. **Hệ thống Quản trị**: `UsersPage`, `WebhookLogsPage`, `SettingsPage`.

---

## 2. PHÂN TÍCH CHI TIẾT TỪNG NHÓM TRANG

### 2.1 Nhóm Hoạt động Tốt (Core Affiliate Features)
Đây là các trang đã được lập trình hoàn chỉnh, logic phức tạp và tích hợp gọi API đầy đủ:
- **`DashboardPage.jsx`**: Tổng quan hệ thống. Tích hợp fetching KPI, Clicks, EPC, Doanh thu từ Backend. Đã áp dụng `useCallback` và `setTimeout` để tối ưu render.
- **`CommissionsPage.jsx`**: Trang quản lý hoa hồng, xử lý Import CSV báo cáo Shopee, tự động validate file size (tối đa 8MB) và định dạng.
- **`ReportsPage.jsx`**: Hệ thống báo cáo với Recharts. Hiển thị "Hiệu Suất Từng Sản Phẩm" và xuất file.
- **`ProductsPage.jsx` & `PartnerShopsPage.jsx`**: Trang quản lý sản phẩm và danh sách Cửa hàng đối tác. Có đầy đủ Filter, phân trang, và UI quản lý chuyên nghiệp.

### 2.2 Nhóm "Mock Data / Placeholder" (Chưa kết nối API)
Nhóm tính năng **Vận hành AI Thương mại** hiện tại chỉ là lớp vỏ (UI static). Hoàn toàn chưa có logic Backend:
- ⚠️ **`AiProcessingPage.jsx`**: Đang hiển thị HTML tĩnh các dòng log sinh Caption. Cần tích hợp với API Gemini để stream trạng thái thực.
- ⚠️ **`CrawlerJobsPage.jsx`**: Đang fix cứng số liệu Job "Đang chạy: 0, Lỗi: 2". Cần tích hợp với hệ thống Bot (Instagram/Shopee) để lấy log thực tế.
- ⚠️ **`WorkflowStatusPage.jsx`**: Đang hiển thị trạng thái ảo của n8n. Cần kết nối Webhook từ server n8n để theo dõi trạng thái các luồng.

> **Đề xuất nâng cấp:** Cần xây dựng các endpoint (có thể dùng WebSocket / Server-Sent Events) phía backend để đẩy real-time status cho 3 trang này.

### 2.3 Nhóm "Orphaned Pages" (Bị ẩn khỏi Menu)
Rất nhiều tính năng mạnh bị lạc lõng, chỉ có file Route (`AppRoutes.jsx`) nhưng mất nút bấm ở Sidebar:
- 🔗 **`ShopeeDealsPage.jsx`**: Công cụ "Shopee Hunter" gọi API lấy deal Flash Sale, gắn link Affiliate tự động. Code rất xịn nhưng lại không được cho lên Menu.
- 🔗 **`CampaignsPage.jsx`**: Quản lý chiến dịch Affiliate (tạo Tracking ID, Campaign Link). Đây là cốt lõi của Affiliate nhưng đang bị ẩn.
- 🔗 **`OrdersPage.jsx`**: Code quản lý đơn đặt hàng truyền thống.
- 🔗 **`ComplaintsPage.jsx`**: Quản lý khiếu nại khách hàng.
- 🔗 **`NotificationsPage.jsx`**: Giao diện gửi thông báo Push Notification.
- 🔗 **`SecondhandAdminPage.jsx`**: Hệ thống duyệt bài đăng Chợ đồ cũ.

> **Đề xuất nâng cấp:** Lập tức đưa `CampaignsPage` và `ShopeeDealsPage` quay lại `menuItems.js`. Xem xét xóa bỏ hẳn `OrdersPage` và `ComplaintsPage` nếu hệ thống không còn vận hành E-commerce vật lý.

---

## 3. CÁC TÍNH NĂNG CÒN THIẾU CẦN PHÁT TRIỂN THÊM
Để Dashboard Admin trở thành một nền tảng Affiliate chuẩn mực (như Ecomobi, Accesstrade), cần bổ sung:
1. **Quản lý Link Tracking (Tracking Links Manager)**: Công cụ tạo và quản lý UTM tags, Sub-ID cho từng chiến dịch một cách trực quan.
2. **Payout & Rút tiền (Withdrawal System)**: Tính năng cho phép đối tác yêu cầu rút tiền (Payout Request) và hệ thống duyệt tự động.
3. **Phân quyền nâng cao (RBAC)**: Tách biệt rõ quyền của Admin (Quản trị viên) và Affiliate (Cộng tác viên). Hiện tại toàn bộ đang dồn vào một luồng UI.
4. **Log kiểm toán (Audit Trail)**: Theo dõi xem Admin nào vừa sửa cấu hình gì, duyệt sản phẩm nào.

---
*Phân tích được thực hiện tự động ngày 24/06/2026 bởi Antigravity AI.*
