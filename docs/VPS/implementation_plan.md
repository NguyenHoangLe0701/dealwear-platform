# Phân tích Hiệu năng và Kế hoạch Dọn dẹp Code rườm rà

Dựa trên yêu cầu của bạn, mình đã quét cấu trúc thư mục và mã nguồn hiện tại để tìm ra những điểm "rườm rà" cần loại bỏ, cũng như đánh giá các thiết lập hiệu năng của hệ thống.

## User Review Required
> [!IMPORTANT]
> Mình đã ghi đè cấu hình gọn nhẹ (bỏ Grafana, Loki...) đè thẳng lên file gốc `docker-compose.yml` theo ý bạn.
> Dưới đây là danh sách các file rác/rườm rà nằm ở thư mục gốc mình đề xuất XÓA. Bạn vui lòng xem qua và xác nhận để mình chạy lệnh xóa sạch nhé.

## Open Questions
- Bạn có đang sử dụng các file `.json` và file `.js` ở thư mục gốc cho mục đích test thủ công nào không? Nếu không, mình sẽ xóa chúng để root folder sạch sẽ.

---

## 1. Phân tích Hiệu năng Hiện tại (Performance Audit)

Nhìn chung, dự án của bạn được viết rất "chuẩn bài" và đã có những cơ chế tối ưu rất tốt:
- **Tối ưu Database (Supabase Pooler):** Bạn đang dùng đường dẫn Supabase port `6543` với tham số `prepareThreshold=0`. Đây là cấu hình chuẩn của **PgBouncer (Connection Pooling)**. Nó giúp giải quyết triệt để tình trạng sập DB do cạn kiệt Connection khi có quá nhiều User truy cập cùng lúc.
- **Tối ưu Cache (Redis):** Trong `ProductService` và `AffiliateService`, bạn đã sử dụng Annotation `@Cacheable` rất triệt để. Code không bị rườm rà (không phải viết if/else để check cache), mà Spring Boot tự động chặn request và trả data từ Redis. Điều này giúp API phản hồi cực nhanh.
- **Tối ưu Băng thông (Nginx):** Cấu hình Nginx đã bật `gzip` cho các file tĩnh và API JSON, giúp giảm tới 70% dung lượng dữ liệu truyền qua mạng.

**=> Kết luận:** Về mặt hiệu năng Code, hệ thống hiện tại **rất tốt và không có đoạn code nào quá rườm rà làm chậm hệ thống**.

---

## Proposed Changes: Dọn dẹp File Không cần thiết

Để dự án gọn gàng và ra dáng Production, chúng ta cần "tổng vệ sinh" thư mục gốc, xóa bỏ các tàn dư của quá trình test và cấu hình cũ.

### XÓA bỏ các file cấu hình Kubernetes (Vì đã chốt dùng Docker)
- #### [DELETE] [k3s-rendered.yaml](file:///d:/Workspace/dealwear-platform/k3s-rendered.yaml)
  File rác sinh ra từ lúc test K3S (Nặng tới 60KB, cực kỳ rườm rà).
- #### [DELETE] [kind-config.yaml](file:///d:/Workspace/dealwear-platform/kind-config.yaml)
  File cấu hình cụm Kubernetes ảo, không còn giá trị sử dụng.

### XÓA bỏ các file Test/Script thừa ở thư mục gốc
- #### [DELETE] [campaign_payload.json](file:///d:/Workspace/dealwear-platform/campaign_payload.json)
- #### [DELETE] [real_campaign_payload.json](file:///d:/Workspace/dealwear-platform/real_campaign_payload.json)
  Các file chứa JSON payload dùng để test API bằng Postman. Nên chuyển vào thư mục `postman/` hoặc xóa đi.
- #### [DELETE] [update-dark-mode.js](file:///d:/Workspace/dealwear-platform/update-dark-mode.js)
  Script lẻ loi nằm ngoài thư mục gốc, gây lộn xộn.
- #### [DELETE] [docker-compose.prod.yml](file:///d:/Workspace/dealwear-platform/docker-compose.prod.yml)
  Vì mình đã copy nội dung của nó đè lên file chính `docker-compose.yml`, nên file này hiện tại là dư thừa.

## Verification Plan
- Chạy các lệnh xóa file (`rm`) để làm sạch thư mục gốc.
- Kiểm tra lại bằng lệnh `ls` để đảm bảo thư mục root chỉ chứa các file tiêu chuẩn (`pom.xml`, `.env`, `docker-compose.yml`, `README.md`...).
