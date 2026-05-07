# 🔍 Kiến trúc Tìm kiếm Hiệu năng cao (Search Engine Architecture)

Tài liệu này giải thích cách DealWear xử lý tìm kiếm sản phẩm và dữ liệu người dùng với tốc độ cực nhanh, sẵn sàng cho quy mô 1 triệu user.

---

## 1. 🔄 Luồng đồng bộ dữ liệu Real-time (Data Sync Flow)

![Luồng đồng bộ dữ liệu](./data_sync_flow.png)

Để đảm bảo tìm kiếm nhanh mà không làm chậm việc bán hàng, chúng tôi sử dụng kiến trúc **Event-Driven (Dựa trên sự kiện)**:

1.  **Ghi dữ liệu (Write)**: Khi quản trị viên thêm/sửa sản phẩm, `Product Service` lưu dữ liệu vào PostgreSQL (DB chính).
2.  **Bắn sự kiện (Publish)**: Ngay lập tức, một `ProductEvent` được gửi vào **Kafka Message Bus**.
3.  **Hấp thụ dữ liệu (Consume)**: `Search Service` lắng nghe Kafka và lấy sự kiện đó về.
4.  **Đánh chỉ mục (Index)**: Dữ liệu được đẩy vào **Elasticsearch** để sẵn sàng cho việc tìm kiếm.

### 🚀 Tại sao cách này lại nhanh?
*   **Tách biệt trách nhiệm (CQRS)**: DB chính chỉ lo ghi, Elasticsearch chỉ lo đọc/tìm kiếm. Không ai làm phiền ai.
*   **Tính nhất quán sau (Eventual Consistency)**: Dữ liệu có thể mất vài miligiây để cập nhật sang Search, nhưng đổi lại hệ thống có khả năng mở rộng (Scalability) cực lớn.

---

## 2. ⚡ Bí quyết tìm kiếm "Xé gió"

### Tại sao không dùng SQL `LIKE`?
*   SQL phải quét qua từng dòng trong hàng triệu bản ghi -> Cực chậm.
*   Elasticsearch dùng **Inverted Index (Chỉ mục đảo ngược)**: Giống như mục lục ở cuối cuốn sách, nó biết chính xác từ khóa nằm ở trang nào mà không cần đọc hết cuốn sách.

### Các kỹ thuật tối ưu chuẩn Production:
*   **Vietnamese Analyzer**: Hiểu tiếng Việt (ví dụ: tìm "áo" có thể ra "áo sơ mi", "áo khoác").
*   **Fuzzy Search**: Tìm kiếm gần đúng (ví dụ: gõ "ao" vẫn có thể ra "áo").
*   **Autocomplete**: Gợi ý từ khóa ngay khi người dùng đang gõ.
*   **Redis Caching Layer**: Với các từ khóa cực hot (ví dụ: "iPhone 15"), kết quả được lưu vào Redis để trả về trong < 1ms.

---

## 3. 👥 Làm sao để lấy thông tin Người dùng nhanh?

Tương tự như Sản phẩm, thông tin User được tối ưu qua:
1.  **JWT Metadata**: Lưu các thông tin cơ bản (Role, Name) ngay trong Token để không phải truy vấn DB mỗi lần User click.
2.  **User Cache (Redis)**: Thông tin Profile chi tiết được cache trong Redis với thời gian sống (TTL) ngắn.
3.  **Read Replicas**: Các tác vụ xem Profile sẽ đọc từ bản sao Database (Slave), dành Database chính (Master) cho việc cập nhật thông tin.

---
## 🏁 Tổng kết
Bằng cách kết hợp **Kafka + Elasticsearch + Redis**, hệ thống DealWear đảm bảo người dùng luôn tìm thấy thứ họ cần ngay lập tức, dù hệ thống có đang phục vụ hàng triệu người cùng lúc.
