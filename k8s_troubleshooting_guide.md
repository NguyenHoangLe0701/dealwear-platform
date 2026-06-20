# 🔧 DealWear K8s Deployment — Troubleshooting & Fix Guide

## Tổng quan vấn đề

Hệ thống có **3 lỗi cùng lúc** tạo thành chuỗi sập dây chuyền:

```mermaid
graph TD
    A["🔴 host.docker.internal<br/>DNS không phân giải được<br/>trên Worker Nodes"] --> B["🔴 Redis & Kafka<br/>Connection Refused"]
    B --> C["🔴 /actuator/health/readiness<br/>trả về 503"]
    C --> D["🔴 Kubernetes đánh dấu<br/>Pod = NOT READY"]
    D --> E["🔴 Rolling Update treo<br/>ProgressDeadlineExceeded"]
    E --> F["🔴 0/3 Available"]
```

---

## Lỗi 1: `host.docker.internal` không hoạt động trên Multi-node Kind

### Nguyên nhân gốc

`host.docker.internal` chỉ hoạt động **bên trong Docker container** khi Docker Desktop tự inject DNS entry. Trong cụm **Kind multi-node**, mỗi Worker Node là một container Docker riêng biệt, nhưng các **Pod chạy bên trong container đó** không được Docker Desktop inject DNS — chúng dùng CoreDNS của Kubernetes.

> [!CAUTION]
> Đây là bẫy phổ biến nhất khi chuyển từ Docker Compose sang Kind/Minikube multi-node. Tuyệt đối KHÔNG dùng `host.docker.internal` làm hostname cho Kafka/Redis trong K8s manifests.

### Giải pháp: Tạo ExternalName Service hoặc Endpoints trỏ về Host IP

**Cách 1: Dùng host.docker.internal nếu bạn dùng Kind (Khuyên dùng)**

Tạo file mới `infrastructure/helm/dealwear/templates/external-services.yaml`:

```yaml
# ===================================================================
# ExternalName Services: Cho phép Pod trong cụm K8s
# kết nối tới Kafka & Redis đang chạy trên máy Host
# ===================================================================

# --- Redis trên Host ---
apiVersion: v1
kind: Service
metadata:
  name: redis-host
spec:
  type: ExternalName
  externalName: host.docker.internal
  # Kind cluster tự inject host.docker.internal vào mỗi Node.
  # Nếu bạn dùng Minikube, thay bằng IP thật của máy host.
---
# --- Kafka trên Host ---
apiVersion: v1
kind: Service
metadata:
  name: kafka-host
spec:
  type: ExternalName
  externalName: host.docker.internal
```

> [!IMPORTANT]
> Trên **Kind**, `host.docker.internal` chỉ phân giải được **ở cấp Node** (container Docker), không phải ở cấp Pod. Để Pod dùng được, cần trỏ qua K8s Service. Nếu ExternalName không hoạt động, dùng **Cách 2** bên dưới.

**Cách 2: Dùng Endpoints thủ công (Chắc chắn hoạt động 100%)**

Tìm IP thật của máy Host:
```powershell
# Trên Windows (lấy IP của adapter đang kết nối mạng)
ipconfig | findstr "IPv4"
# Ví dụ kết quả: 192.168.1.100
```

Tạo file `infrastructure/helm/dealwear/templates/external-services.yaml`:

```yaml
# --- Redis ---
apiVersion: v1
kind: Service
metadata:
  name: redis-host
spec:
  ports:
    - port: 6379
      targetPort: 6379
---
apiVersion: v1
kind: Endpoints
metadata:
  name: redis-host  # Phải trùng tên Service
subsets:
  - addresses:
      - ip: "192.168.1.100"  # ← IP máy Host của bạn
    ports:
      - port: 6379
---
# --- Kafka ---
apiVersion: v1
kind: Service
metadata:
  name: kafka-host
spec:
  ports:
    - port: 9092
      targetPort: 9092
---
apiVersion: v1
kind: Endpoints
metadata:
  name: kafka-host
subsets:
  - addresses:
      - ip: "192.168.1.100"  # ← IP máy Host của bạn
    ports:
      - port: 9092
```

### Cập nhật `values.yaml`

```diff
  global:
    env:
      eurekaServerUrl: "http://discovery-server:8761/eureka/"
-     kafkaServers: "host.docker.internal:9092"
-     redisHost: "host.docker.internal"
+     kafkaServers: "kafka-host:9092"
+     redisHost: "redis-host"
      dbUrl: "jdbc:postgresql://aws-1-ap-northeast-1.pooler.supabase.com:6543/postgres?prepareThreshold=0"
```

---

## Lỗi 2: Health Probes quá nhạy — DB/Kafka/Redis lỗi = Pod bị kill

### Nguyên nhân gốc

Hiện tại, Helm template cấu hình probe như sau:

```yaml
livenessProbe:
  httpGet:
    path: /actuator/health/liveness
    port: {{ $serviceConfig.containerPort }}
  initialDelaySeconds: 60
  periodSeconds: 15
readinessProbe:
  httpGet:
    path: /actuator/health/readiness
    port: {{ $serviceConfig.containerPort }}
  initialDelaySeconds: 60
  periodSeconds: 15
```

Spring Boot Actuator mặc định bao gồm **tất cả health indicators** (DB, Redis, Kafka, Eureka...) vào endpoint `/actuator/health`. Khi bất kỳ dependency nào mất kết nối → Health trả `503 Service Unavailable` → K8s đánh dấu Pod `NOT READY` → Rolling Update treo.

> [!WARNING]
> **Liveness Probe** fail = K8s **restart Pod**. Nếu DB tạm mất kết nối 30 giây, toàn bộ Pod bị restart hàng loạt → **Cascading Failure**. Liveness chỉ nên kiểm tra "app có sống không?", KHÔNG kiểm tra dependency bên ngoài.

### Giải pháp: Tách biệt Liveness vs Readiness

#### Bước 1: Cấu hình Spring Boot Actuator (tất cả services)

Thêm các dòng sau vào file `application.properties` (hoặc `application.yml`) của **mỗi service**:

```properties
# ===================================================================
# KUBERNETES HEALTH PROBES — Tách biệt Liveness / Readiness
# ===================================================================
# Bật Kubernetes probes riêng biệt
management.endpoint.health.probes.enabled=true
management.health.livenessState.enabled=true
management.health.readinessState.enabled=true

# Liveness: Chỉ kiểm tra JVM còn sống không (KHÔNG check DB/Redis/Kafka)
management.endpoint.health.group.liveness.include=livenessState
management.endpoint.health.group.liveness.show-details=never

# Readiness: Kiểm tra DB + Redis (Kafka tự reconnect, không cần block traffic)
management.endpoint.health.group.readiness.include=readinessState,db
management.endpoint.health.group.readiness.show-details=always
```

**Giải thích:**

| Probe | Endpoint | Kiểm tra gì? | Fail = ? |
|-------|----------|---------------|----------|
| **Liveness** | `/actuator/health/liveness` | JVM process còn sống | K8s **restart** Pod |
| **Readiness** | `/actuator/health/readiness` | DB connection OK | K8s **ngừng gửi traffic**, nhưng **KHÔNG restart** |

#### Bước 2: Cập nhật Helm Template — Probes thông minh hơn

Sửa file [services.yaml](file:///d:/Workspace/dealwear-platform/infrastructure/helm/dealwear/templates/services.yaml):

```diff
          livenessProbe:
            httpGet:
              path: /actuator/health/liveness
              port: {{ $serviceConfig.containerPort }}
-           initialDelaySeconds: 60
-           periodSeconds: 15
+           initialDelaySeconds: 90
+           periodSeconds: 30
+           timeoutSeconds: 5
+           failureThreshold: 5
+           successThreshold: 1
          readinessProbe:
            httpGet:
              path: /actuator/health/readiness
              port: {{ $serviceConfig.containerPort }}
-           initialDelaySeconds: 60
-           periodSeconds: 15
+           initialDelaySeconds: 30
+           periodSeconds: 10
+           timeoutSeconds: 5
+           failureThreshold: 3
+           successThreshold: 1
+         startupProbe:
+           httpGet:
+             path: /actuator/health/liveness
+             port: {{ $serviceConfig.containerPort }}
+           initialDelaySeconds: 30
+           periodSeconds: 10
+           failureThreshold: 15
+           timeoutSeconds: 5
```

> [!TIP]
> **Startup Probe** là giải pháp quan trọng nhất ở đây. Spring Boot cần 30-90 giây để khởi động. Startup Probe cho phép Pod có **30 + (15 × 10) = 180 giây** để start xong mà không bị Liveness/Readiness kill sớm. Sau khi Startup Probe pass, Liveness/Readiness mới bắt đầu chạy.

---

## Lỗi 3: Deployment Progress Deadline Exceeded & ReplicaSets cũ treo

### Nguyên nhân

Kubernetes mặc định cho Deployment 600 giây (10 phút) để hoàn tất Rolling Update. Nếu các Pod mới không bao giờ Ready (do lỗi 1 + lỗi 2 ở trên), Deployment sẽ báo `ProgressDeadlineExceeded` và các ReplicaSet cũ bị treo lại.

### Giải pháp: Dọn dẹp & Restart sạch

#### Bước 1: Xem trạng thái hiện tại
```bash
# Liệt kê tất cả deployments
kubectl get deployments -o wide

# Xem chi tiết deployment bị lỗi
kubectl describe deployment product-service

# Xem tất cả ReplicaSets (bao gồm cũ)
kubectl get rs
```

#### Bước 2: Dọn dẹp ReplicaSets cũ đang treo
```bash
# Xóa toàn bộ ReplicaSet có 0 Pods desired (cũ, không dùng)
kubectl get rs --no-headers | awk '$2 == 0 && $3 == 0 && $4 == 0 {print $1}' | xargs kubectl delete rs

# Hoặc trên Windows PowerShell:
kubectl get rs --no-headers | ForEach-Object { $cols = $_ -split '\s+'; if ($cols[1] -eq '0' -and $cols[2] -eq '0' -and $cols[3] -eq '0') { kubectl delete rs $cols[0] } }
```

#### Bước 3: Restart tất cả Deployments (sau khi đã fix lỗi 1 & 2)
```bash
# Cách 1: Rollout restart từng service
kubectl rollout restart deployment product-service
kubectl rollout restart deployment notification-service
kubectl rollout restart deployment search-service
kubectl rollout restart deployment auth-service
kubectl rollout restart deployment gateway

# Cách 2: Restart tất cả deployments trong namespace
kubectl rollout restart deployment --all

# Cách 3: Nếu vẫn bị treo, xóa và deploy lại bằng Helm
helm upgrade --install dealwear ./infrastructure/helm/dealwear --force
```

#### Bước 4: Theo dõi tiến trình rollout
```bash
# Watch trạng thái rollout
kubectl rollout status deployment/product-service --watch

# Xem logs của Pod mới
kubectl logs -f deployment/product-service --tail=100

# Kiểm tra health endpoint trực tiếp từ Pod
kubectl exec -it $(kubectl get pod -l app=product-service -o jsonpath='{.items[0].metadata.name}') -- curl -s http://localhost:8081/actuator/health | python -m json.tool
```

---

## Tóm tắt: Thứ tự thực hiện

| Bước | Hành động | File cần sửa |
|------|-----------|--------------|
| 1 | Tạo External Services cho Redis & Kafka | `templates/external-services.yaml` (tạo mới) |
| 2 | Cập nhật biến môi trường | `values.yaml` (sửa `kafkaServers`, `redisHost`) |
| 3 | Cấu hình tách biệt Liveness/Readiness | `application.properties` của mỗi service |
| 4 | Thêm Startup Probe + Tune Probes | `templates/services.yaml` |
| 5 | Helm upgrade | `helm upgrade --install dealwear ./infrastructure/helm/dealwear` |
| 6 | Dọn dẹp ReplicaSets cũ | `kubectl` commands |
| 7 | Verify | `kubectl rollout status`, `kubectl logs` |

> [!NOTE]
> Sau khi fix xong, tất cả services sẽ chuyển từ `0/3 → 3/3 Ready` vì:
> - Pod kết nối được Redis/Kafka qua K8s Service DNS (`redis-host:6379`, `kafka-host:9092`)
> - Liveness Probe không bị ảnh hưởng bởi DB/Redis tạm mất kết nối
> - Startup Probe cho Spring Boot đủ thời gian khởi động
