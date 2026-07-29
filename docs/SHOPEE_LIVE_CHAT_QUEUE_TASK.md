# 🚀 TASK IMPLEMENTATION PLAN: SHOPEE-STYLE LIVE CHAT CSKH QUEUE & REALTIME AGENT

> **Dự án**: DealWear Platform  
> **Tính năng**: Chuyển cuộc trò chuyện từ Bot sang Hàng đợi Nhân viên CSKH trực tiếp (Shopee Live Agent Queue)  
> **Mục tiêu**: Người dùng có thể yêu cầu gặp tư vấn viên con người, tự động xếp vào hàng đợi trực tuyến và nhắn tin 2 chiều Realtime với Admin CSKH qua WebSocket.

---

## 📌 1. TỔNG QUAN LUỒNG HOẠT ĐỘNG (WORKFLOW)

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng (Client Chatbox)
    participant WS as WebSocket Broker (STOMP)
    actor Admin as Nhân viên CSKH (Admin Dashboard)

    User->>User: Bấm nút "💬 Gặp Nhân viên CSKH"
    User->>WS: Gửi tín hiệu Yêu cầu vào Hàng đợi (/app/chat.joinQueue)
    WS->>Admin: Phát thông báo có Khách hàng mới vào Hàng đợi (/topic/admin/queue)
    User->>User: Màn hình hiển thị "Đang kết nối... Vị trí hàng đợi #1"
    Admin->>WS: Admin chấp nhận chat (/app/chat.acceptSession)
    WS->>User: Thông báo "Nhân viên Nguyễn Văn A đã tham gia tư vấn!"
    Admin->>WS: Gửi tin nhắn trả lời (/app/chat.sendMessage)
    WS->>User: Hiển thị tin nhắn của Nhân viên Realtime
```

---

## 🛠️ 2. PHÂN CHIA HẠNG MỤC CẦN TRIỂN KHAI (TASK CHECKLIST)

### 🔹 TASK 1: Nâng cấp Giao diện Chatbox Khách hàng (`AiSupportWidget.jsx`)
- [ ] **Thêm nút Chuyển đổi Hàng đợi**:
  - Bổ sung nút bấm `"💬 Gặp Nhân viên CSKH"` ở thanh Quick Action Chips hoặc Header Chatbox.
- [ ] **Xây dựng Màn hình Hàng Đợi (Queue State)**:
  - Thêm state `isWaitingInQueue` (boolean) và `queuePosition` (number).
  - Giao diện thông báo thân thiện:  
    `🟢 Đang kết nối với Nhân viên CSKH DealWear. Vui lòng đợi trong giây lát (Vị trí hàng đợi: #1)...`
- [ ] **Tích hợp WebSocket Client (STOMP / SockJS)**:
  - Lắng nghe sự kiện kết nối thành công từ Admin qua channel `/topic/support/session/{sessionId}`.
  - Tự động chuyển màn hình sang chế độ **Tư vấn viên trực tiếp (Agent Connected)** khi Admin chấp nhận chat.

---

### 🔹 TASK 2: Xây dựng Backend WebSocket Live Chat (Spring Boot / Gateway)
- [ ] **Cấu hình WebSocket Broker (`WebSocketConfig.java`)**:
  - Đăng ký endpoint `/ws-chat` cho phép SockJS kết nối.
  - Mở các prefix `/app` (App destination) và `/topic` (Broker destination).
- [ ] **Tạo WebSocket Controller (`LiveChatController.java`)**:
  - `@MessageMapping("/chat.joinQueue")`: Tiếp nhận khách hàng xin tham gia hàng đợi.
  - `@MessageMapping("/chat.sendMessage")`: Chuyển tiếp tin nhắn 2 chiều giữa Khách hàng và Admin.
  - `@MessageMapping("/chat.acceptSession")`: Ghi nhận Admin tiếp nhận cuộc trò chuyện.
- [ ] **Quản lý Hàng đợi trong Bộ nhớ / Redis (`ChatQueueManager.java`)**:
  - Đẩy session vào danh sách `ConcurrentLinkedQueue<ChatSession>`.
  - Cập nhật số thứ tự hàng đợi tự động cho các khách hàng đang chờ.

---

### 🔹 TASK 3: Xây dựng Màn hình Admin CSKH Live Chat (`AdminLiveChatPage.jsx`)
- [ ] **Bảng điều khiển CSKH dành cho Admin**:
  - **Cột trái**: Danh sách hàng đợi chờ xử lý (`Waiting Queue List`) + Các phiên chat đang tư vấn (`Active Chats`).
  - **Cột giữa**: Khung chat nhắn tin 2 chiều Realtime với khách hàng.
  - **Cột phải**: Thông tin khách hàng, lịch sử xem deal, danh sách voucher đã lấy.
- [ ] **Âm thanh & Notification báo có khách mới**:
  - Phát âm thanh "Ting ting" và hiển thị Toast khi có khách hàng vừa vào hàng đợi.

---

## 🧪 3. KỊCH BẢN KIỂM THỬ (VERIFICATION & TESTING PLAN)

### 1. Kiểm thử Luồng Hàng Đợi (Queue Flow):
1. Mở trang người dùng `http://localhost:5173/products` và bật Chatbox.
2. Bấm nút `"💬 Gặp Nhân viên CSKH"`.
3. **Xác nhận**: Màn hình chuyển sang trạng thái chờ với thông báo vị trí hàng đợi `#1`.

### 2. Kiểm thử Nhắn Tin Realtime 2 Chiều (Realtime Messaging):
1. Mở song song trang Admin CSKH `http://localhost:5173/admin/live-chat`.
2. Admin bấm nút `"Tiếp nhận chat"`.
3. **Xác nhận**: Bên Chatbox của Khách hàng hiển thị thông báo *"Nhân viên CSKH đã tham gia tư vấn"*.
4. Gõ tin nhắn từ Admin ➔ Khách nhận tức thì (dưới 100ms). Gõ tin nhắn từ Khách ➔ Admin nhận tức thì.

---

## 📂 4. CÁC FILE CẦN THAM CHIẾU VÀ NÂNG CẤP

- 📄 `c:\HKDN\dealwear-platform\frontend\my-app\src\components\common\AiSupportWidget.jsx` *(Giao diện Chatbox Client)*
- 📄 `c:\HKDN\dealwear-platform\frontend\my-app\src\pages\admin\AdminLiveChatPage.jsx` *(Giao diện Admin CSKH - Mới)*
- 📄 `c:\HKDN\dealwear-platform\gateway\src\main\java\com\dealwear\gateway\config\WebSocketConfig.java` *(Cấu hình WebSocket)*
