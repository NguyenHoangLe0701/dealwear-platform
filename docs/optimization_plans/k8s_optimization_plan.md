# Kế Hoạch Tối Ưu Hóa & Giải Quyết Vấn Đề Triển Khai Kubernetes (K8s)

Tài liệu này phân tích nguyên nhân gốc rễ dẫn đến việc triển khai hệ thống trên Kubernetes (K8s) thường xuyên thất bại (sập, treo) và đề xuất giải pháp chuẩn xác từ góc độ chuyên gia K8s.

## 1. Phân Tích Hiện Trạng & Nguyên Nhân Gây Lỗi (Root Cause Analysis)

Sau khi quét toàn bộ mã nguồn và cấu hình Helm Charts, vấn đề lớn nhất của hệ thống nằm ở **sự xung đột về kiến trúc giữa Spring Cloud và Kubernetes**.

### 1.1. Anti-Pattern: Chạy Eureka (Discovery Server) bên trong K8s
- **Hiện trạng:** Dự án đang duy trì một service `discovery-server` (Netflix Eureka) và cấu hình các microservices đăng ký với nó thông qua biến môi trường `EUREKA_SERVER`.
- **Vấn đề:** Kubernetes đã tích hợp sẵn cơ chế Service Discovery cực kỳ mạnh mẽ thông qua **CoreDNS và K8s Services**. Việc chạy thêm Eureka tạo ra một "lớp mạng ảo thứ hai", gây ra:
  - **Lãng phí tài nguyên:** Tốn thêm CPU/RAM vô ích cho `discovery-server`.
  - **Độ trễ (Latency):** Các service phải tốn thời gian gọi lên Eureka để xin IP, sau đó mới gọi cho nhau.
  - **Split-brain / Mất đồng bộ:** Khi Pod K8s khởi động lại, IP thay đổi, K8s DNS cập nhật ngay lập tức nhưng Eureka thì cần thời gian để evict (loại bỏ) IP cũ, dẫn đến các request bị gửi vào "hố đen" (Dead Pods), gây lỗi 503, 504.

### 1.2. Nút Thắt Cổ Chai ở `initContainers` (Nguyên nhân chính làm treo hệ thống)
- **Hiện trạng:** Trong file `infrastructure/helm/dealwear/templates/services.yaml` có đoạn cấu hình sau:
  ```yaml
  initContainers:
    - name: wait-for-config-server
      command: ['sh', '-c', '... until wget -qO- http://config-server:8888/actuator/health ...']
    - name: wait-for-discovery-server
      command: ['sh', '-c', '... until wget -qO- http://discovery-server:8761/actuator/health ...']
  ```
- **Vấn đề:** Đây là nguyên nhân trực tiếp khiến hệ thống "toàn sập" hoặc "treo mãi không lên". K8s sẽ **không** khởi động container chính nếu `initContainers` chưa chạy xong. Nếu `discovery-server` hoặc `config-server` khởi động chậm, thiếu RAM, hoặc bị crash loop, **toàn bộ cụm microservices sẽ bị kẹt vĩnh viễn ở trạng thái `Init:0/1`**.

### 1.3. Sự Dư Thừa của Config Server
- **Hiện trạng:** Hệ thống đang dùng `config-server` làm nơi tập trung cấu hình.
- **Vấn đề:** Trong môi trường Cloud-Native, Kubernetes cung cấp **ConfigMap** và **Secret** để quản lý cấu hình và bảo mật. Việc dùng Spring Cloud Config Server đòi hỏi các service phải gọi qua HTTP để lấy cấu hình lúc khởi động, làm chậm quá trình boot.

---

## 2. Giải Pháp Tối Ưu Hóa K8s (Action Plan)

Để giải quyết dứt điểm tình trạng sập và chậm, chúng ta cần loại bỏ các thành phần Spring Cloud thừa thãi và "ôm trọn" các tính năng Native của Kubernetes.

### Bước 1: Khai tử Eureka (`discovery-server`)
1. **Xóa hoàn toàn** folder `infrastructure/discovery-server`.
2. **Xóa thư viện** `spring-cloud-starter-netflix-eureka-client` khỏi TẤT CẢ các file `pom.xml` của các microservices (product-service, user-service, v.v.).
3. **Cập nhật mã nguồn gọi API:** Chuyển từ việc gọi tên Eureka (VD: `http://product-service`) sang gọi tên DNS nội bộ của Kubernetes (VD: `http://product-service:8080`).

### Bước 2: Chuyển đổi Config Server sang Kubernetes ConfigMap/Secrets
1. **Xóa hoàn toàn** các folder `config-server` ở cả `service/` và `infrastructure/`.
2. **Cấu hình ConfigMap:** Chuyển các file `.yml` cấu hình hiện tại thành K8s `ConfigMap`.
3. Tận dụng `spring-cloud-kubernetes-config` (hoặc mount file trực tiếp qua volume) để Spring Boot tự động đọc cấu hình từ K8s ConfigMap/Secret mà không cần qua HTTP server trung gian.

### Bước 3: Dọn dẹp Helm Chart (`services.yaml`)
1. **Xóa bỏ toàn bộ block `initContainers`** chờ config-server và discovery-server.
2. Xóa các biến môi trường `EUREKA_SERVER` và `SPRING_CLOUD_CONFIG_URI`.
3. Thay vào đó, thiết lập lại `ReadinessProbe` và `LivenessProbe` cho chuẩn xác để K8s tự động kiểm soát luồng traffic an toàn.

## 3. Lợi Ích Mang Lại Sau Khi Tối Ưu
- **Tốc độ khởi động (Boot time):** Giảm từ vài phút xuống còn vài giây do các service không cần chờ đợi lẫn nhau.
- **Độ ổn định:** Loại bỏ điểm mù (Single Point of Failure). Từng service độc lập hoàn toàn. K8s tự động quản lý vòng đời và DNS cực chuẩn.
- **Tiết kiệm tài nguyên:** Tiết kiệm hàng GB RAM do không phải gánh Eureka và Config Server.
- **Clean Architecture:** Kiến trúc Cloud-Native đúng nghĩa.
