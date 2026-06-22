# 📘 CẨM NANG TOÀN DIỆN VỀ KUBERNETES (K8S) & HELM
> **Dự án:** DealWear Microservices Platform  
> **Mục tiêu:** Tài liệu hướng dẫn giám sát, vận hành, kiểm tra và gỡ lỗi (debug) hệ thống từ môi trường Local cho đến Production.

---

## 🧭 LỘ TRÌNH KIẾN THỨC (ROADMAP)

```mermaid
graph TD
    A["Cơ bản (Beginner)"] --> B["Gỡ lỗi & Giám sát (Intermediate)"]
    B --> C["Quản trị bằng Helm (Advanced)"]
    C --> D["Tiêu chuẩn Production (Expert)"]
```

---

## 🟢 PHẦN 1: CÁC LỆNH THAO TÁC CƠ BẢN (BEGINNER LEVEL)

Đây là các lệnh cơ bản nhất dùng để tương tác với cụm K8s hàng ngày. Hầu hết các lệnh đều tuân theo cấu trúc:  
`kubectl <hành_động> <loại_tài_nguyên> <tên_tài_nguyên> [cờ_bổ_trợ]`

### 1. Xem danh sách tài nguyên (`kubectl get`)
Dùng để kiểm tra nhanh số lượng, trạng thái và thời gian chạy của tài nguyên.
* **Xem toàn bộ các pod đang chạy:**
  ```bash
  kubectl get pods
  ```
* **Xem toàn bộ các service (IP nội bộ, cổng):**
  ```bash
  kubectl get svc
  ```
* **Xem toàn bộ các Ingress (Bộ định tuyến tên miền):**
  ```bash
  kubectl get ingress
  ```
* **Xem toàn bộ tài nguyên (Pods, Services, Deployments, ReplicaSets):**
  ```bash
  kubectl get all
  ```
* **Chế độ xem thời gian thực (Watch - Tự động cập nhật khi trạng thái thay đổi):**
  ```bash
  kubectl get pods -w
  ```

### 2. Xem chi tiết cấu hình (`kubectl describe`)
Khi một tài nguyên gặp lỗi hoặc bạn muốn xem chi tiết sự kiện (Events), hãy dùng `describe`.
* **Mô tả chi tiết cấu hình và lịch sử sự kiện của một Pod:**
  ```bash
  # Cú pháp: kubectl describe pod <tên-pod>
  kubectl describe pod gateway-787f6dd6b4-6tr4c
  ```

### 3. Xem Log của ứng dụng (`kubectl logs`)
Đây là công cụ quan trọng nhất để xem lỗi logic code của Spring Boot hay các service khác.
* **Xem log thời gian thực (tương tự tail -f):**
  ```bash
  kubectl logs -f deployment/search-service
  ```
* **Xem log của một Pod cụ thể:**
  ```bash
  kubectl logs <tên-pod>
  ```
* **Xem log của Pod đã bị restart (lấy log phiên cũ trước khi crash):**
  ```bash
  kubectl logs <tên-pod> --previous
  ```

### 4. Truy cập Terminal bên trong Container (`kubectl exec`)
Dùng để chui vào bên trong container kiểm tra file, kết nối mạng hoặc môi trường.
* **Mở Bash/Sh terminal của container:**
  ```bash
  kubectl exec -it <tên-pod> -- sh
  ```

---

## 🟡 PHẦN 2: KỸ NĂNG GỠ LỖI & GIÁM SÁT (INTERMEDIATE LEVEL)

> [!IMPORTANT]
> Khi deploy hệ thống lên K8s, bạn sẽ thường xuyên gặp một số trạng thái lỗi của Pod. Dưới đây là cách chẩn đoán và khắc phục.

### 1. Phân loại các trạng thái lỗi thường gặp

| Trạng thái lỗi | Ý nghĩa thực tế | Cách kiểm tra & Khắc phục |
| :--- | :--- | :--- |
| **`ImagePullBackOff`** / **`ErrImagePull`** | K8s không thể tải được ảnh Docker của dịch vụ từ Registry. | **Nguyên nhân:** Viết sai tên/tag của image hoặc chưa build/push image đó. <br>**Cách sửa:** Chạy script build local `build-all-images.bat` trước để nạp ảnh vào Docker Daemon của máy. |
| **`CrashLoopBackOff`** / **`Error`** | Ứng dụng đã khởi động được nhưng sau đó bị lỗi code/config và tự crash liên tục. | **Nguyên nhân:** Lỗi thiếu thuộc tính Main-class (`app.jar`), mất kết nối Database, Redis, Kafka hoặc lỗi cấu hình `application.yml`. <br>**Cách sửa:** Dùng `kubectl logs deployment/<tên-service>` để đọc Stack Trace lỗi. |
| **`Pending`** | Pod chưa được xếp lịch chạy trên bất kỳ node nào. | **Nguyên nhân:** Máy chủ hết RAM/CPU hoặc đang đợi ổ đĩa (Persistent Volume) được khởi tạo. <br>**Cách sửa:** Chạy `kubectl describe pod <tên-pod>` và đọc phần **Events** ở cuối. |
| **`OOMKilled`** | Container bị hệ thống K8s cưỡng chế tắt vì sử dụng quá giới hạn RAM cho phép. | **Nguyên nhân:** Memory leak hoặc cài giới hạn RAM (`limits.memory`) quá thấp so với mức hoạt động tối thiểu của JVM. <br>**Cách sửa:** Tăng dung lượng `limits.memory` trong `values.yaml`. |

### 2. Quy trình gỡ lỗi chuẩn 3 bước (Troubleshooting Workflow)

```mermaid
flowchart TD
    A["Bước 1: Chạy 'kubectl get pods'"] --> B{"Pod có trạng thái Running?"}
    B -- "Không (ErrImage/Crash)" --> C["Bước 2a: Chạy 'kubectl describe pod <pod-name>' để xem Event lỗi K8s"]
    B -- "Có (nhưng không gọi được API)" --> D["Bước 2b: Chạy 'kubectl logs <pod-name> --tail=100' xem log ứng dụng"]
    C --> E["Bước 3: Sửa lỗi cấu hình hoặc rebuild Docker image tương ứng"]
    D --> E
```

### 3. Port-Forwarding (Test nhanh API không qua Ingress)
Nếu bạn muốn test trực tiếp một microservice nội bộ mà không cần đi qua Gateway hay Ingress:
```bash
# Cú pháp: kubectl port-forward svc/<tên-service> <cổng-máy-tính>:<cổng-service>
kubectl port-forward svc/product-service 8081:8081
```
*Lúc này, bạn có thể gọi thẳng địa chỉ `http://localhost:8081` từ Postman trên máy tính của mình.*

---

## 🟠 PHẦN 3: QUẢN TRỊ BẰNG HELM (ADVANCED LEVEL)

Helm đóng vai trò như "App Store" của Kubernetes, giúp bạn quản lý cả cụm microservices thông qua các tham số tập trung trong file `values.yaml`.

### 1. Các lệnh Helm cốt lõi

* **Cài đặt mới toàn bộ hệ thống:**
  ```powershell
  cd infrastructure/helm
  helm install dealwear ./dealwear
  ```
* **Cập nhật cấu hình (Sau khi sửa file `values.yaml` hoặc code):**
  ```powershell
  helm upgrade dealwear ./dealwear
  ```
* **Gỡ bỏ sạch sẽ toàn bộ dịch vụ:**
  ```powershell
  helm uninstall dealwear
  ```
* **Xem lịch sử các phiên bản release (Rollback):**
  ```powershell
  helm history dealwear
  ```
* **Quay lại phiên bản cấu hình trước đó khi bị lỗi:**
  ```powershell
  # Cú pháp: helm rollback <tên-release> <số-phiên-bản-revision>
  helm rollback dealwear 1
  ```

### 2. Mẹo kiểm thử file cấu hình trước khi chạy thật (Dry-run)
Nếu bạn vừa chỉnh sửa file `values.yaml` và muốn kiểm tra xem cú pháp YAML sinh ra có bị lỗi không mà không muốn cài đè lên hệ thống đang chạy:
```powershell
helm install dealwear ./dealwear --dry-run --debug
```

---

## 🔴 PHẦN 4: TIÊU CHUẨN KUBERNETES PRODUCTION (EXPERT LEVEL)

> [!NOTE]
> Để đưa hệ thống DealWear lên production an toàn, ổn định và tự động khôi phục khi có lỗi, chúng ta áp dụng các tiêu chuẩn kiến trúc sau:

### 1. Quản lý tài nguyên chuẩn (Resource Limits & Requests)
Mỗi Pod đều được thiết lập giới hạn tài nguyên rõ ràng để tránh hiện tượng "noisy neighbor" (một service bị lỗi ngốn hết RAM của cả server vật lý làm sập các service khác).
* **Requests:** Mức RAM/CPU tối thiểu mà K8s cam kết cấp phát cho Container để khởi chạy.
* **Limits:** Mức RAM/CPU tối đa container được phép sử dụng. Nếu vượt quá CPU, container sẽ bị bóp hiệu năng (Throttled); if vượt quá RAM, container sẽ bị giết ngay lập tức (`OOMKilled`).

*Ví dụ cấu hình tối ưu cho Gateway trong [values.yaml](file:///d:/Workspace/dealwear-platform/infrastructure/helm/dealwear/values.yaml#L49-L55):*
```yaml
resources:
  requests:
    cpu: 250m     # Cần tối thiểu 0.25 Core CPU để khởi chạy
    memory: 256Mi # Cần tối thiểu 256MB RAM
  limits:
    cpu: 500m     # Cho phép tăng tối đa lên 0.5 Core CPU khi chịu tải
    memory: 512Mi # Bị giới hạn tối đa 512MB RAM
```

### 2. Tự động co giãn (Horizontal Pod Autoscaler - HPA)
Hệ thống sẽ tự động tăng số lượng bản sao (Replicas) của service khi lượng người dùng tăng đột biến và tự động giảm về mức tối thiểu khi hết tải để tiết kiệm chi phí.
* Cấu hình HPA hoạt động dựa trên mức sử dụng CPU/RAM trung bình của các Pod:
```yaml
hpa:
  enabled: true
  minReplicas: 2                     # Luôn giữ tối thiểu 2 pod chạy active-active để đảm bảo High Availability (HA)
  maxReplicas: 10                    # Tự động scale lên tối đa 10 pod khi tải cao
  targetCPUUtilizationPercentage: 70 # Tự động tạo thêm pod mới khi CPU trung bình vượt ngưỡng 70%
```

### 3. Cơ chế tự phục hồi (Health Checks - Probes)
Kubernetes sử dụng các đầu dò (Probes) để kiểm tra tình trạng sức khỏe của ứng dụng.
* **Startup Probe:** Kiểm tra xem ứng dụng đã hoàn thành quá trình khởi động ban đầu chưa (rất quan trọng với Java Spring Boot vì thời gian start thường lâu từ 15-40s).
* **Liveness Probe:** Kiểm tra xem container còn hoạt động không. Nếu ứng dụng bị treo cứng (Deadlock), K8s sẽ tự động hủy Pod cũ và tạo Pod mới thay thế.
* **Readiness Probe:** Kiểm tra xem ứng dụng đã sẵn sàng tiếp nhận traffic của người dùng chưa. Nếu chưa sẵn sàng (đang kết nối DB), K8s sẽ rút Pod ra khỏi bộ định tuyến Ingress để người dùng không nhận lỗi 502/503.

### 4. Bảo mật mạng (Network Policies)
Theo mặc định trong K8s, tất cả các Pod đều có thể kết nối chéo với nhau. Trên Production, chúng ta thiết lập Network Policies cô lập mạng:
* Chỉ cho phép **Gateway** nhận traffic trực tiếp từ **Ingress** bên ngoài.
* Các **Business Services** (Product, Order, Search) chỉ nhận kết nối nội bộ từ **Gateway**, tuyệt đối cấm truy cập trực tiếp từ mạng Internet.
* Chỉ các service được cấp quyền mới được kết nối đến Database hoặc hệ thống cache Redis.

## 🔴 PHẦN 5: ĐÁNH GIÁ TRẠNG THÁI HIỆN TẠI & LỘ TRÌNH LÊN PRODUCTION

### 1. Đánh giá Trạng thái Hiện tại của Cụm DealWear (Current Local State)
Hiện tại, dự án DealWear đã được cấu hình chạy thử nghiệm ổn định trên môi trường **Local Kubernetes** (Docker Desktop) với các đặc điểm:
* **Đóng gói mã nguồn (Đã sửa):** File `search-service` đã được sửa cấu hình đóng gói Maven (`<skip>false</skip>`) giúp tạo file JAR thực thi chuẩn Spring Boot.
* **Đóng gói Docker local:** Đã có hệ thống script `build-all-images.bat` tự động biên dịch nhanh cả 9 dịch vụ trên môi trường local.
* **Cấu hình Middleware tích hợp:** Tập tin `values.yaml` đã được trỏ về các container trung gian (Redis, Kafka) đang chạy sẵn ở máy host (`host.docker.internal`) và trỏ database về Supabase Cloud để giảm tải RAM/CPU cho máy cá nhân khi test cụm K8s.

> [!WARNING]
> Cấu hình hiện tại là **tối ưu cho phát triển (Development)** nhưng **CHƯA ĐỦ ĐỂ ĐƯA LÊN PRODUCTION**. Môi trường Production đòi hỏi mức độ bảo mật, chịu tải và tính sẵn sàng cao hơn rất nhiều.

### 2. Sự khác biệt & Lộ trình chuẩn hóa lên Production (Production Gap Analysis)

Để chính thức đưa cụm DealWear lên các nhà cung cấp đám mây lớn (AWS EKS, Google GKE, Azure AKS) hoặc cụm On-Premise thật sự, bạn cần thực hiện 5 nâng cấp chiến lược sau:

```mermaid
graph TD
    A["Môi trường Local"] -->|Nâng cấp| B["1. Clustered Middleware"]
    A -->|Nâng cấp| C["2. Secret Vaults"]
    A -->|Nâng cấp| D["3. HTTPS & Cert-Manager"]
    A -->|Nâng cấp| E["4. K8s Observability"]
    A -->|Nâng cấp| F["5. GitOps CI/CD (ArgoCD)"]
    B & C & D & E & F --> G["Hệ thống Production Sẵn Sàng (99.99% Uptime)"]
```

#### A. Chuyển đổi Middleware từ Local sang Managed Service (Clustering)
* **Local:** Đang dùng Redis/Kafka chạy đơn lẻ ở máy Host thông qua `host.docker.internal`.
* **Production:**
  * **Database:** Nâng cấp Supabase lên gói Production hoặc chuyển sang AWS RDS PostgreSQL hỗ trợ backup tự động, phân tách Read/Write (Replicas).
  * **Redis Cache:** Sử dụng dịch vụ Managed Redis (như AWS ElastiCache hoặc Redis Enterprise) chạy chế độ Cluster / Sentinel để đảm bảo không mất cache khi có sự cố.
  * **Message Queue:** Chuyển sang cụm Kafka Cluster (Bitnami Helm chart với 3 Zookeepers + 3 Kafka Brokers hoặc sử dụng Managed Kafka như Confluent Cloud).

#### B. Bảo mật thông tin nhạy cảm (Secrets Management)
* **Local:** Đang lưu trực tiếp DB Password, Redis Password, JWT Secret dạng chữ thường (Plaintext) ngay trong file `values.yaml`.
* **Production:**
  * **Tuyệt đối cấm** commit mật khẩu lên Git.
  * Phải sử dụng **Kubernetes Secrets** (mã hóa Base64) được tiêm trực tiếp vào Pod thông qua Environment Variables.
  * Tốt nhất là tích hợp giải pháp quản lý Secret tự động như **HashiCorp Vault**, **Sealed Secrets**, hoặc các dịch vụ Secret Manager của AWS/Google.

#### C. Quản lý Tên miền & SSL/TLS tự động
* **Local:** Đang định cấu hình binding cục bộ tên miền giả lập `dealwear.local` qua file `/etc/hosts` hoặc Ingress cơ bản.
* **Production:**
  * Mua tên miền thật (ví dụ: `dealwear.com` hoặc `dealwear.vn`) và trỏ bản ghi DNS về IP ngoại vi (LoadBalancer) của Kubernetes.
  * Cài đặt **cert-manager** để tự động cấp phát và gia hạn chứng chỉ HTTPS miễn phí từ Let's Encrypt (tự động cập nhật 3 tháng một lần).

#### D. Giám sát & Ghi log tập trung (Observability Stack)
* **Local:** Đang chạy Docker-compose đơn lẻ cho Prometheus, Grafana, Loki.
* **Production:**
  * Triển khai bộ công cụ **kube-prometheus-stack** trực tiếp vào cụm K8s bằng Helm.
  * Cấu hình tự động thu thập thông tin (Scrape metrics) từ các Pod Spring Boot qua Actuator.
  * Tích hợp hệ thống ghi log tập trung như **EFK Stack** (Elasticsearch, Fluentd, Kibana) hoặc **PLG Stack** (Prometheus, Loki, Grafana) để giám sát hiệu năng toàn hệ thống 24/7 và cảnh báo qua Slack/Telegram khi có sự cố.

#### E. Tự động hóa CI/CD & GitOps
* **Local:** Đang build Docker thủ công bằng file `.bat` và triển khai bằng lệnh `helm install` gõ tay.
* **Production:**
  * Xây dựng **CI Pipeline** (GitHub Actions / GitLab CI): Khi lập trình viên push code lên nhánh `main`, hệ thống tự động chạy Unit Test, build Docker image, quét mã độc bằng SonarQube và push ảnh lên Registry bảo mật (GHCR/AWS ECR) với số tag phiên bản rõ ràng (không dùng tag `latest`).
  * Xây dựng **GitOps CD Workflow** (sử dụng **ArgoCD** hoặc **Flux**): Lắng nghe sự thay đổi của Helm Chart trên Git để tự động đồng bộ hóa trạng thái cụm K8s thật trùng khớp 100% với Git, giảm thiểu rủi ro thao tác tay của con người.

## 🔴 PHẦN 6: DANH SÁCH NHIỆM VỤ CHI TIẾT (ACTIONABLE TASK LIST)

Để triển khai dự án này một cách có cấu trúc, hãy phân bổ các công việc theo 6 giai đoạn (Phase) hành động dưới đây. Bạn có thể đánh dấu `[x]` vào các ô tương ứng khi hoàn thành.

### Giai đoạn 1: Ổn định hóa cụm Local (Local Cluster Stabilization)
* [ ] **Task 1.1:** Click đúp chạy file `build-all-images.bat` tại máy host để hoàn tất build Docker image cho cả 9 microservices.
* [ ] **Task 1.2:** Sử dụng lệnh `kubectl get nodes` để đảm bảo đang kết nối đúng cụm Kubernetes nội bộ (`docker-desktop`).
* [ ] **Task 1.3:** Thực hiện deploy lại Helm Chart: `helm uninstall dealwear` sau đó `helm install dealwear ./dealwear` tại thư mục Helm.
* [ ] **Task 1.4:** Giám sát trạng thái Pod (`kubectl get pods -w`) đảm bảo cả 9 pod chuyển sang trạng thái `Running (1/1)` và không có pod nào bị crash.
* [ ] **Task 1.5:** Cấu hình file `hosts` trên máy Windows của bạn (thêm dòng `127.0.0.1 dealwear.local`) và kiểm tra truy cập Gateway qua cổng HTTP của Ingress-Nginx.

### Giai đoạn 2: Tách biệt Môi trường & Quản lý Cấu hình (Configuration & Profiles)
* [ ] **Task 2.1:** Chia nhỏ file `values.yaml` thành các file cấu hình chuyên biệt: `values-dev.yaml`, `values-staging.yaml` và `values-prod.yaml`.
* [ ] **Task 2.2:** Cấu hình Config Server đọc file cấu hình `.yml` trực tiếp từ một Git repository bảo mật thay vì lưu file native trong folder cục bộ.
* [ ] **Task 2.3:** Loại bỏ toàn bộ plaintext password khỏi các file `values-*.yaml`. Chuyển sang lưu trữ trong file `templates/secrets.yaml` dạng mã hóa Base64 và liên kết động vào các Deployment.

### Giai đoạn 3: Hạ tầng trung gian chuẩn Production (Production Infrastructure)
* [ ] **Task 3.1:** Chuyển đổi Supabase Free Tier sang AWS RDS PostgreSQL. Cấu hình Connection Pool (HikariCP) tối ưu trong Spring Boot và áp dụng Flyway để tự động migration schema khi Pod chạy.
* [ ] **Task 3.2:** Triển khai cụm Redis có tính sẵn sàng cao (High-Availability Redis Cluster) sử dụng Bitnami Helm Chart hoặc AWS ElastiCache.
* [ ] **Task 3.3:** Triển khai Kafka Cluster (tối thiểu 3 Brokers + 3 Zookeepers) đảm bảo không mất mát thông báo (Message Loss) và cấu hình Partition chuẩn cho các Topic giao dịch.

### Giai đoạn 4: Thiết lập Ingress, HTTPS & Bảo mật mạng (Network & Security)
* [ ] **Task 4.1:** Cài đặt Ingress Nginx Controller chính thức trong cụm Production thông qua Helm Chart của hãng.
* [ ] **Task 4.2:** Triển khai Jetstack `cert-manager` và viết cấu hình `ClusterIssuer` kết nối với Let's Encrypt CA để tự động lấy chứng chỉ SSL.
* [ ] **Task 4.3:** Cập nhật file Ingress template trong Helm để tích hợp TLS Secret và bật tính năng tự động chuyển hướng HTTP sang HTTPS (301 Redirect).
* [ ] **Task 4.4:** Áp dụng `NetworkPolicies` riêng cho từng namespace để chặn toàn bộ các kết nối trực tiếp đến Database và các Business services từ bên ngoài, ngoại trừ Gateway.

### Giai đoạn 5: Giám sát toàn diện & Cảnh báo (Observability Stack)
* [ ] **Task 5.1:** Deploy gói giám sát toàn diện **kube-prometheus-stack** vào K8s.
* [ ] **Task 5.2:** Kích hoạt các endpoint `/actuator/prometheus` trong toàn bộ dự án Spring Boot và cấu hình Prometheus Scraper tự động phát hiện Pod để thu thập chỉ số.
* [ ] **Task 5.3:** Triển khai **Loki** và **Promtail** trong cụm để gom toàn bộ log (Stdout/Stderr) của các container về một mối.
* [ ] **Task 5.4:** Thiết lập các Dashboard Grafana giám sát 4 tín hiệu vàng (Latency, Traffic, Errors, Saturation) và cấu hình Alert manager gửi tin nhắn cảnh báo ngay lập tức về Telegram/Slack khi ứng dụng bị sập hoặc hết RAM.

### Giai đoạn 6: Tự động hóa CI/CD & GitOps (Continuous Delivery)
* [ ] **Task 6.1:** Viết file cấu hình pipeline `.github/workflows/ci.yml` tự động chạy mỗi khi có code mới: chạy kiểm thử Maven, quét chất lượng SonarQube, build Docker image và gắn tag theo commit SHA.
* [ ] **Task 6.2:** Đẩy Docker image lên kho lưu trữ bảo mật (GitHub Container Registry hoặc AWS ECR) và cấu hình ImagePullSecrets trong K8s.
* [ ] **Task 6.3:** Cài đặt **ArgoCD** trên cụm K8s Production.
* [ ] **Task 6.4:** Tạo file manifest `ArgoCD Application` trỏ đến Helm Chart của DealWear để kích hoạt chế độ GitOps tự động đồng bộ hóa trạng thái (Self-healing và Auto-sync) mỗi khi file cấu hình trên Git thay đổi.

---

## 🗃️ THƯ MỤC CÁC FILE LIÊN QUAN

* **[build-all-images.ps1](file:///d:/Workspace/dealwear-platform/build-all-images.ps1):** Script PowerShell tự động đóng gói toàn bộ microservices.
* **[build-all-images.bat](file:///d:/Workspace/dealwear-platform/build-all-images.bat):** File chạy nhanh dạng click đúp chuột bypass bảo mật Windows.
* **[values.yaml](file:///d:/Workspace/dealwear-platform/infrastructure/helm/dealwear/values.yaml):** File cấu hình thông số tài nguyên, secrets, domain và database tập trung của cụm DealWear.
* **[services.yaml](file:///d:/Workspace/dealwear-platform/infrastructure/helm/dealwear/templates/services.yaml):** File template định nghĩa Deployment & Service của K8s.

---
*Tài liệu được biên soạn và tối ưu hóa bởi Antigravity AI - 2026*
