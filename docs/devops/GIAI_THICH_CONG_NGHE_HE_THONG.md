# 🛠️ GIẢI THÍCH CHI TIẾT CÔNG NGHỆ TRIỂN KHAI (DEVOPS & INFRA)

Tài liệu này giải thích lý do và cách thức hoạt động của các công nghệ đã được áp dụng vào hệ thống DealWear để đạt chuẩn Production.

---

## 1. Kubernetes (K8s) - Orchestration

**Tại sao dùng?** Thay vì chạy từng container bằng Docker Compose (khó quản lý khi hệ thống lớn), K8s giúp quản lý hàng trăm container tự động.

- **Tự phục hồi (Self-healing):** Nếu một Service bị lỗi và sập, K8s sẽ tự động tạo một cái mới thay thế ngay lập tức.
- **Zero Downtime:** Khi cập nhật phiên bản mới, K8s sẽ thay thế từng container một, giúp người dùng không bị gián đoạn truy cập.

## 2. Helm - Package Manager cho K8s

**Tại sao dùng?** K8s có rất nhiều file cấu hình (YAML). Helm giúp đóng gói tất cả lại thành một bộ (Chart).

- **Quản lý tập trung:** Bạn chỉ cần sửa thông số trong file `values.yaml` là toàn bộ hệ thống sẽ thay đổi theo.
- **Quản lý phiên bản:** Có thể rollback (quay lại) phiên bản cũ chỉ bằng một câu lệnh nếu việc triển khai mới bị lỗi.

## 3. Ingress Controller (NGINX) - Điều phối traffic

**Tại sao dùng?** Thay vì mở rất nhiều Port (8080, 8081, 8082...), Ingress đóng vai trò như một "Lễ tân" duy nhất tại cổng 80/443.

- **Routing:** Dựa vào tên miền (Ví dụ: `api.dealwear.local` hay `auth.dealwear.local`) để dẫn khách đến đúng Service bên trong Cluster.
- **Bảo mật:** Là nơi tập trung để cài đặt chứng chỉ SSL/TLS (HTTPS).

## 4. Horizontal Pod Autoscaler (HPA) - Tự động giãn nở

**Tại sao dùng?** Giúp hệ thống "co giãn" theo lượng người dùng.

- **Cơ chế:** Khi CPU của một Service vượt quá ngưỡng (ví dụ 75%), HPA sẽ tự động ra lệnh tạo thêm các bản sao (Pod) để chia sẻ tải. Khi hết giờ cao điểm, nó sẽ tự động xóa bớt để tiết kiệm tài nguyên.

## 5. Kubernetes Secrets - Quản lý bảo mật

**Tại sao dùng?** Không bao giờ được để mật khẩu hay Key bí mật dưới dạng văn bản thuần (Plain text).

- **Cơ chế:** Các thông tin như `JWT_SECRET`, `DB_PASSWORD` được mã hóa và lưu trữ an toàn trong K8s. Ứng dụng chỉ đọc được các thông tin này khi đang chạy (Runtime).

## 6. PLG Stack (Prometheus, Loki, Grafana) - Giám sát & Log

Đây là "Mắt và Tai" của hệ thống:

- **Prometheus:** Thu thập các con số (Metrics) như CPU, RAM, số lượng request/giây.
- **Loki:** Thu thập toàn bộ nội dung Log (Text) từ tất cả các container về một nơi duy nhất.
- **Grafana:** Giao diện hiển thị các biểu đồ đẹp mắt, giúp Admin nhìn vào là biết hệ thống đang khỏe hay yếu.

## 7. CI/CD Pipeline (GitHub Actions) - Tự động hóa

**Tại sao dùng?** Loại bỏ thao tác thủ công, giảm thiểu sai sót con người.

- **Luồng hoạt động:** Code mới merge vào nhánh chính -> Tự động chạy Test -> Tự động Build Docker Image -> Tự động Push lên GitHub Registry -> Sẵn sàng để Deploy.

## 8. GitOps (ArgoCD) - Quản lý triển khai tự động

**Tại sao dùng?** Đây là đỉnh cao của DevOps. Thay vì dùng lệnh `helm install` bằng tay, ArgoCD sẽ tự động canh chừng mã nguồn trên GitHub.

- **Cơ chế:** Khi bạn push code mới hoặc thay đổi cấu hình YAML trên Git, ArgoCD sẽ phát hiện sự thay đổi và tự động cập nhật hệ thống trên Kubernetes Cluster để khớp với Git.
- **Tính đồng bộ:** Đảm bảo môi trường Production luôn khớp 100% với những gì được khai báo trong code, tránh việc sửa tay (hotfix) lung tung trên server.

## 9. Network Policy - Tường lửa nội bộ

**Tại sao dùng?** Trong một hệ thống Microservices, không phải service nào cũng nên mở cửa cho tất cả.

- **Cơ chế:** Thiết lập các quy tắc để chỉ cho phép traffic hợp lệ đi qua. Ví dụ: Chỉ Gateway mới được gọi vào User Service. 
- **Lợi ích:** Tăng cường bảo mật theo mô hình "Zero Trust". Kẻ xấu nếu xâm nhập được 1 chỗ cũng khó có thể tấn công sang các phần khác của hệ thống.

## 10. Database Backup - Bảo hiểm dữ liệu

**Tại sao dùng?** Dữ liệu là tài sản quý nhất của dự án. 

- **Cơ chế:** Tự động dump dữ liệu định kỳ (ví dụ mỗi đêm) và lưu trữ ở một nơi an toàn (như AWS S3).
- **Lợi ích:** Giúp team an tâm thực hiện các thay đổi lớn. Nếu có sự cố (lỗi logic làm mất dữ liệu hoặc server hỏng), chúng ta luôn có bản dự phòng để khôi phục lại trạng thái cũ.

---
*Tài liệu được biên soạn chi tiết bởi Antigravity AI - Đồng hành cùng DealWear Platform.*
