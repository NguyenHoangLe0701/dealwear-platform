# Phân tích Lựa chọn Triển khai: Docker Compose vs K3S (Single VPS)

Tài liệu này phân tích chi tiết lý do tại sao kiến trúc của **DealWear Platform** trên máy chủ giới hạn (1 VPS 4 vCPU, 8GB RAM) nên sử dụng **Docker Compose** và tuyệt đối nên tránh sử dụng **K3S** (Kubernetes) ở giai đoạn hiện tại.

---

## 1. Bản chất của công cụ

### K3S là gì?
K3S là một phiên bản Kubernetes (K8S) được thu gọn và tối ưu hóa bởi Rancher. Nó loại bỏ các thành phần rườm rà của K8S truyền thống để nhẹ hơn, thường được dùng cho Edge Computing hoặc các cụm IoT. 
Mặc dù được gắn mác "siêu nhẹ" (Lightweight), nó vẫn mang trong mình đầy đủ kiến trúc phức tạp của một hệ sinh thái phân tán (Orchestration).

### Docker Compose là gì?
Là công cụ mặc định đi kèm với Docker, cho phép bạn định nghĩa và chạy nhiều container trên **cùng một máy chủ duy nhất** thông qua một file `docker-compose.yml`.

---

## 2. Bài toán Tài nguyên (Resource Overhead)

Nút thắt cổ chai lớn nhất của server hiện tại là **4 vCPU**.

| Yếu tố | Docker Compose | K3S (Kubernetes) |
| :--- | :--- | :--- |
| **Overhead (Chi phí chạy ngầm)** | **~ 0%** CPU, ~ 50MB RAM | **~ 10-15%** CPU (1 Core), **~ 1GB** RAM |
| **Thành phần chạy ngầm** | Chỉ có Docker Daemon (cực nhẹ) | Kube-API Server, Kubelet, Scheduler, Kube-Proxy, CoreDNS, Flannel |
| **Lãng phí tài nguyên** | Bằng 0. 100% tài nguyên dành cho App. | Mất trắng 25% CPU và 12% RAM chỉ để duy trì hệ thống quản lý. |

> [!CAUTION]
> Nếu bạn cài K3S lên VPS 4 CPU, máy chủ của bạn thực chất chỉ còn lại khoảng **3 CPU và 7GB RAM** để phục vụ các service Java. Điều này đi ngược lại hoàn toàn với nỗ lực cắt giảm cụm Monitoring (Grafana/Loki) mà chúng ta vừa làm để tiết kiệm CPU.

---

## 3. Bài toán Tính sẵn sàng cao (High Availability)

Tính năng "ăn tiền" nhất của Kubernetes (K3S) là khả năng **High Availability (HA)** và **Self-healing**. 
- Nếu bạn có 3 máy chủ (Nodes), khi 1 máy bị cháy, K3S sẽ tự động di chuyển các container sang 2 máy còn lại để app không bị sập.
- Nhưng **bạn chỉ có 1 VPS duy nhất**. Nếu con VPS này bị sập (do nhà mạng, do đầy ổ cứng, do cháy RAM), thì dù có chạy K3S hay Docker Compose, hệ thống của bạn vẫn sẽ "chết đứng".

=> **Kết luận:** Chạy K8S/K3S trên 1 Node (Single Node Cluster) là một sự dư thừa tính năng vô ích.

---

## 4. Bài toán Vận hành (Operation)

- **Với Docker Compose:** Bạn chỉ cần đúng 1 file `docker-compose.yml`. Khi cập nhật code, chỉ việc `docker compose up -d` là xong. Việc xem log, vào shell cực kỳ đơn giản qua Portainer.
- **Với K3S:** Bạn phải học cách viết file Deployment, Service, Ingress, ConfigMap, Secret. Thay vì quản lý 1 file, bạn phải quản lý hàng chục file YAML. Nếu xảy ra lỗi mạng nội bộ giữa các pod (Flannel CNI lỗi), việc debug trên K3S sẽ là cơn ác mộng đối với một team không có kỹ sư DevOps chuyên nghiệp.

---

## 5. Khi nào DealWear NÊN chuyển sang K3S?

Hãy coi Docker Compose là "Xe máy" và K3S là "Xe tải". Bạn không dùng xe tải để đi chợ mua mớ rau. K3S chỉ thực sự đáng giá khi dự án DealWear đạt đến các cột mốc sau:
1. **Có ngân sách thuê từ 3 Server VPS trở lên** (Tạo thành 1 cụm Cluster thực thụ để chống lỗi).
2. Lượng truy cập quá lớn khiến 1 server không thể gánh nổi, cần tự động nhân bản (Auto-scale) các service lên nhiều máy chủ khác nhau.
3. Có yêu cầu triển khai tính năng **Zero-Downtime Deployment** (Cập nhật phiên bản mới mà khách hàng không hề hay biết).

## 6. Lời khuyên cuối cùng
Ở giai đoạn hiện tại, **Docker Compose kết hợp với Portainer** là "Chân ái". Kiến trúc này giúp bạn tối ưu hóa 100% tài nguyên phần cứng, tiết kiệm chi phí Cloud và giải phóng nhân lực để tập trung hoàn toàn vào việc code tính năng phục vụ khách hàng thay vì loay hoay sửa lỗi hệ thống.
