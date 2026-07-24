# BÁO CÁO CHUYÊN ĐỀ: HỖ TRỢ NGƯỜI DÙNG VÀ TRỢ LÝ AI CSKH 24/7 (USER SUPPORT & AI CUSTOMER ASSISTANT)
**Dự Án**: DealWear Platform — Microservices & Distributed Architecture
**Đơn vị**: Báo cáo Đồ án / Khóa luận Tốt nghiệp Ngành Công nghệ Thông tin

---

## CHƯƠNG 1: TỔNG QUAN VỀ HỆ THỐNG HỖ TRỢ NGƯỜI DÙNG

Trong vận hành ứng dụng thương mại điện tử và nền tảng săn deal, **Chất lượng Hỗ trợ Người dùng (Customer Support Quality)** quyết định trực tiếp tới tỷ lệ giữ chân khách hàng (User Retention) và uy tín thương hiệu. 

Dự án **DealWear Platform** xây dựng **Hệ thống Hỗ trợ Người dùng Chuẩn Production (User Support System)** tích hợp cả **Backend Microservices** và **Giao diện Người dùng Frontend (React Component & UI Widget)**:

```mermaid
graph TD
    User[📱 Người Dùng / Khách Hàng DealWear]
    
    User -->|Floating Widget & Page| UI[💻 React Frontend UI: AiSupportWidget & SupportPage]
    UI -->|1. Hỏi đáp tức thì 24/7| AIChatbot[🤖 AI Support Assistant - Gemini AI]
    UI -->|2. Gửi sự cố / Khiếu nại| TicketSystem[🎟️ Support Ticket System]
    UI -->|3. Phản hồi deal hỏng| DealReport[⚠️ Deal Report Module]
    
    TicketSystem -->|Lưu vết hội thoại| DB_Support[(📂 notification_schema)]
    DB_Support -->|Cập nhật trạng thái| AdminPortal[👨‍💻 Admin Support Portal]
    AdminPortal -->|Phản hồi & Đổi status| TicketSystem
```

---

## CHƯƠNG 2: CHI TIẾT GIAO DIỆN FRONTEND HỖ TRỢ NGƯỜI DÙNG

### 2.1. Component Widget AI CSKH 24/7 Nổi Góc Màn Hình (`AiSupportWidget.jsx`)

* **Vị trí trong Code**: `frontend/my-app/src/components/common/AiSupportWidget.jsx`.
* **Đặc điểm Giao diện & Trải nghiệm (UI/UX)**:
  * Nút bấm nổi hình Robot phát sáng hiệu ứng pulse ở góc dưới bên phải màn hình.
  * Hộp thoại Chat mở rộng với hiệu ứng chuyển động mượt mà bằng **Framer Motion** (`m.div`, `AnimatePresence`).
  * Tích hợp các nút **Gợi ý câu hỏi nhanh (Quick Action Chips)**: *"Cách lấy mã Shopee?"*, *"Báo lỗi deal hết hạn"*, *"Cách dùng voucher độc quyền"*.
  * Hỗ trợ 2 Tab chức năng: **Chat với AI CSKH 24/7** và **Gửi Vé Hỗ Trợ (Support Ticket)** ngay trên Widget.

```jsx
// Giao diện Widget AI CSKH nổi tại AiSupportWidget.jsx
export default function AiSupportWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('chat');

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <m.div className="w-80 sm:w-96 h-[520px] bg-surface-900 border border-surface-700/80 rounded-2xl shadow-2xl flex flex-col">
            {/* Header, Quick Chips, Chat Messages, Form gửi Ticket */}
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
```

---

### 2.2. Trang Trung Tâm Hỗ Trợ Người Dùng & FAQ (`SupportPage.jsx`)

* **Vị trí trong Code**: `frontend/my-app/src/pages/user/SupportPage.jsx`.
* **Định tuyến URL**: `/support`.
* **Tính năng Giao diện**:
  * Hero Banner tìm kiếm từ khóa hỗ trợ với thanh tìm kiếm thông minh.
  * Danh mục **Vé Hỗ Trợ Của Tôi**: Hiển thị danh sách vé người dùng đã tạo kèm trạng thái xử lý (`OPEN`, `RESOLVED`).
  * Trung tâm **Câu Hỏi Thường Gặp (FAQ Help Center)**: Giải đáp chi tiết các thắc mắc phổ biến về lấy mã giảm giá, lỗi link hỏng và thanh toán.

---

## CHƯƠNG 3: CHI TIẾT MÃ NGUỒN BACKEND HỖ TRỢ NGƯỜI DÙNG

### 3.1. Trợ Lý AI CSKH 24/7 Tự Động (`AiSupportChatbotService.java`)

* **Vị trí trong Code**: `service/notification-service/src/main/java/com/dealwear/notification/service/AiSupportChatbotService.java`.
* **Endpoint API**: `POST /api/support/ai-assistant`.

```java
@Service
public class AiSupportChatbotService {

    public String answerSupportQuery(String userQuestion) {
        String systemInstruction = """
                Bạn là 'DealWear Assistant' - Trợ lý chăm sóc khách hàng 24/7 thông minh và thân thiện của DealWear.
                Nhiệm vụ của bạn: Hướng dẫn lấy mã giảm giá, cách báo lỗi deal hết hạn và giải thích cơ chế chuyển hướng Shopee.
                Nếu câu hỏi không liên quan tới mua sắm/deal/hỗ trợ, từ chối nhẹ nhàng.""";

        return webClient.post()
                .uri(apiUrl)
                .bodyValue(buildGeminiPayload(systemInstruction, userQuestion))
                .retrieve()
                .bodyToMono(Map.class)
                .map(this::extractText)
                .block();
    }
}
```

#### 3.1.2. Cơ Chế Xử Lý Câu Hỏi Không Liên Quan & Bảo Vệ An Toàn (Off-topic & Safety Guardrails)
Hệ thống tích hợp 2 Lớp Bảo Vệ nhằm ngăn chặn các trường hợp người dùng cố tình nhập câu hỏi không liên quan (thời tiết, chính trị, làm bài tập giúp) hoặc tấn công bối cảnh (Prompt Injection):
1. **Lớp 1 — Chỉ thị Hệ thống (System Instruction Prompt)**: AI tuân thủ chỉ thị nghiêm ngặt. Khi gặp câu hỏi nằm ngoài phạm vi DealWear, AI tự động từ chối lịch sự và định hướng người dùng quay lại chủ đề săn deal/sử dụng mã giảm giá.
2. **Lớp 2 — Cơ chế Dự phòng Ngoại lệ (Fallback Exception Handling)**: Khi người dùng nhập chuỗi vô nghĩa hoặc gặp sự cố gián đoạn kết nối API, Java Backend chủ động bắt ngoại lệ `try-catch` và trả về câu trả lời mặc định thân thiện hướng dẫn người dùng cách lấy mã voucher.

---

### 3.2. Controller Vé Hỗ Trợ Người Dùng & Admin (`UserSupportController.java` & `AdminSupportController.java`)

* **Vị trí trong Code**:
  - User API: `service/notification-service/src/main/java/com/dealwear/notification/controller/UserSupportController.java`.
  - Admin API: `service/notification-service/src/main/java/com/dealwear/notification/controller/AdminSupportController.java`.
* **Endpoints**:
  - `POST /api/support/tickets`: Người dùng tạo vé hỗ trợ.
  - `GET /api/admin/support/tickets`: Admin xem danh sách vé cần xử lý.
  - `POST /api/admin/support/tickets/{id}/reply`: Admin nhắn tin phản hồi và đổi trạng thái sang `RESOLVED`.

---

## CHƯƠNG 4: HƯỚNG DẪN CHỤP HÌNH THỰC NGHỆM CHO BÁO CÁO KHÓA LUẬN

*(Học viên chụp 3 tấm hình thực tế trên Giao diện Web / Postman và dán vào các khung hình dưới đây)*

### 4.1. Minh Chứng Giao Diện Widget AI CSKH 24/7 Nổi Trực Quan (`AiSupportWidget.jsx`)

> *(Chèn hình chụp Giao diện Web có Widget AI Chatbot 24/7 bật nổi ở góc dưới màn hình tại đây)*
> 
> **Hình 4.1**: *Giao diện Trợ lý AI CSKH DealWear 24/7 nổi trực quan trên nền tảng Web.*

---

### 4.2. Minh Chứng Giao Diện Trang Trung Tâm Hỗ Trợ & FAQ (`/support`)

> *(Chèn hình chụp Giao diện Trang SupportPage tại đường dẫn /support tại đây)*
> 
> **Hình 4.2**: *Giao diện Trang Trung tâm Hỗ trợ Khách hàng và Danh sách Vé Hỗ trợ.*

---

### 4.3. Minh Chứng Admin Phản Hồi Vé Hỗ Trợ & Cập Nhật Status (`POST /api/admin/support/tickets/{id}/reply`)

> *(Chèn hình chụp Postman Admin nhắn tin phản hồi và cập nhật ticket sang RESOLVED tại đây)*
> 
> **Hình 4.3**: *Giao diện Admin xử lý và phản hồi vé hỗ trợ người dùng.*

---

## CHƯƠNG 5: KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

Module **Hỗ Trợ Người Dùng & AI Customer Assistant 24/7** của dự án DealWear Platform đã hoàn thiện đồng bộ cả **Backend Java Microservices** và **Giao diện React Frontend**. Sự kết hợp giữa AI Chatbot tự động và hệ thống Support Ticket giúp nâng cao trải nghiệm mua sắm săn deal và đáp ứng xuất sắc các yêu cầu khóa luận tốt nghiệp.
