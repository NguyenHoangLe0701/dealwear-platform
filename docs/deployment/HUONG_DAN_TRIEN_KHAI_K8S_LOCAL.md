# 📘 HƯỚNG DẪN TRIỂN KHAI KUBERNETES TRÊN LOCALHOST (DEALWEAR)

Tài liệu này hướng dẫn bạn cách chạy toàn bộ hệ thống microservices của DealWear trên máy tính cá nhân bằng Kubernetes (K8s) và Helm.

---

## 🛠️ 1. Chuẩn bị (Prerequisites)

1. **Docker Desktop:** 
   - Mở Docker Desktop Settings.
   - Chọn mục **Kubernetes**.
   - Tích vào **Enable Kubernetes** và nhấn **Apply & Restart**.
2. **Helm:** Cài đặt Helm nếu chưa có ([Link tải](https://helm.sh/docs/intro/install/)).
3. **Ingress Controller (NGINX):** Lệnh cài đặt bộ điều phối traffic:
   ```powershell
   kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.8.2/deploy/static/provider/cloud/deploy.yaml
   ```

---

## 🌐 2. Cấu hình Tên miền giả (Local Domain)

Vì chưa có domain thật, chúng ta cần lừa máy tính rằng `dealwear.local` là máy của chính mình.

1. Mở **Notepad** bằng quyền **Administrator**.
2. Mở file: `C:\Windows\System32\drivers\etc\hosts`
3. Thêm các dòng sau vào cuối file:
   ```text
   127.0.0.1   api.dealwear.local
   127.0.0.1   auth.dealwear.local
   127.0.0.1   discovery.dealwear.local
   ```
4. Lưu file lại.

---

## 🚀 3. Triển khai bằng Helm (Deployment)

Mở terminal tại thư mục gốc của dự án và chạy các lệnh sau:

### ✅ Cài đặt mới (Install)
```powershell
cd infrastructure/helm
helm install dealwear ./dealwear
```

### 🔄 Cập nhật khi có thay đổi (Upgrade)
Nếu bạn sửa file `values.yaml` hoặc code, hãy chạy:
```powershell
helm upgrade dealwear ./dealwear
```

### ❌ Gỡ bỏ hoàn toàn (Uninstall)
```powershell
helm uninstall dealwear
```

---

## 🔍 4. Kiểm tra & Giám sát

### Xem danh sách các dịch vụ đang chạy:
```powershell
kubectl get pods
```
*(Nếu trạng thái là `Running` là đã thành công).*

### Xem Log của một service (để debug):
```powershell
# Ví dụ xem log của auth-service
kubectl logs -f deployment/auth-service
```

### Truy cập các đường dẫn sau trên trình duyệt:
- **API Gateway:** `http://api.dealwear.local/`
- **Auth Service UI (Swagger):** `http://auth.dealwear.local/api/swagger-ui.html`
- **Discovery Server (Eureka):** `http://discovery.dealwear.local/`

---

## ⚠️ Lưu ý quan trọng
- **Database:** Hiện tại Helm Chart đang trỏ tới Database PostgreSQL bên ngoài (như Supabase). Nếu bạn muốn chạy DB trong K8s luôn, hãy báo cho AI để bổ sung manifest cho Postgres.
- **Resources:** Nếu máy bạn bị lag, hãy giảm `replicaCount` xuống `1` trong file `values.yaml`.

---
*Tài liệu được tạo tự động bởi Antigravity AI - 2026*
