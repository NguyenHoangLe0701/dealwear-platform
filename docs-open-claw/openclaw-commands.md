# Các lệnh làm việc với OpenClaw

Dưới đây là các lệnh quan trọng nhất để làm việc với OpenClaw trong các lần tiếp theo. Hãy lưu lại để sử dụng khi cần thiết.

## 1. Giao tiếp với Agent
- **`openclaw chat`**
  Mở giao diện chat trực tiếp với agent ngay trong Terminal. (Dùng phổ biến nhất để yêu cầu agent code hoặc kiểm tra lỗi).
  
- **`openclaw dashboard`**
  Mở giao diện Control UI (Giao diện Web) trực quan để quản lý agent, xem lịch sử chat và cấu hình hệ thống.

## 2. Các lệnh Cấu hình
- **`openclaw configure`**
  Chạy lại trình hướng dẫn cài đặt. Dùng khi bạn muốn đổi API Key, đổi Model khác (từ Claude sang OpenAI, Gemini) hoặc kết nối thêm kênh Telegram/Discord.
  
- **`openclaw setup --workspace .`**
  Set lại thư mục làm việc hiện tại cho Agent (nếu bạn chuyển sang project khác).

## 3. Quản lý trạng thái và Bộ nhớ
- **`openclaw memory`**
  Kiểm tra, tìm kiếm và quản lý các file bộ nhớ của agent (Agent sẽ tự học và lưu lại quá trình bạn làm việc).
  
- **`openclaw status`**
  Kiểm tra trạng thái kết nối của hệ thống (xem gateway đang chạy không, kênh chat nào đang mở).

- **`openclaw logs`**
  Xem log chi tiết (dùng khi bạn thấy agent bị lỗi không phản hồi để biết nguyên nhân).

## 4. Quản lý Background Tasks (Cron/Task)
- **`openclaw tasks`**
  Xem danh sách các tác vụ agent đang chạy ngầm.
  
- **`openclaw cron`**
  Quản lý các lịch trình định kỳ của agent.

---
*Ghi chú: Nếu cần tìm hiểu thêm bất kỳ lệnh nào, bạn chỉ cần gõ `openclaw <tên-lệnh> --help`. Ví dụ: `openclaw chat --help`*
