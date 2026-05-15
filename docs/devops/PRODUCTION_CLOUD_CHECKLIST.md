# 🚀 DANH SÁCH KIỂM TRA LÊN CLOUD (GO-LIVE CHECKLIST)

Tài liệu này dành cho team khi quyết định mua server Cloud thật (AWS, GCP, Azure) để chạy dự án DealWear.

---

## 1. Hạ tầng (Infrastructure)

- [ ] **Cloud Cluster:** Tạo cụm K8s thật (AWS EKS, GCP GKE hoặc DigitalOcean KKS).
- [ ] **Load Balancer:** Cập nhật Ingress annotations để nhận diện Load Balancer của hãng (ví dụ: `service.beta.kubernetes.io/aws-load-balancer-type: nlb`).
- [ ] **Persistent Volume:** Thay đổi `storageClassName` từ `standard` hoặc `hostPath` sang `gp2` (AWS) hoặc `standard-rwo` (GCP).

## 2. Bảo mật & Tên miền (Security & Networking)

- [ ] **Domain thật:** Mua tên miền (ví dụ `dealwear.vn`) và trỏ bản ghi CNAME về địa chỉ Load Balancer Cloud.
- [ ] **SSL thật:** Cấu hình Cert-Manager để sử dụng `Issuer` là Let's Encrypt (thay vì self-signed như hiện tại) để trình duyệt không báo đỏ.
- [ ] **IAM Roles:** Sử dụng IAM Roles cho Service Accounts (IRSA) để cấp quyền cho Pod truy cập S3/ECR mà không cần dùng Access Key.

## 3. Dữ liệu (Data Management)

- [ ] **External DB:** Chuyển `DB_URL` sang địa chỉ của Database Managed (AWS RDS).
- [ ] **Backup off-site:** Cấu hình CronJob backup để đẩy file `.sql` lên **AWS S3** hoặc **Google Cloud Storage** thay vì lưu trên ổ cứng server.

## 4. Giám sát & Cảnh báo (Monitoring & Alerting)

- [ ] **Alertmanager:** Cấu hình thêm bộ cảnh báo để gửi thông báo về **Telegram / Slack / Email** khi:
  - Một Service bị sập (Pod Restart).
  - RAM/CPU vượt quá 90%.
  - Ổ cứng sắp đầy.

---

## 💡 Các bước chuyển đổi nhanh (Quick Migration)

Khi đã có Cloud Cluster, bạn chỉ cần chạy lệnh sau để cập nhật toàn bộ hệ thống:

```powershell
# Ví dụ cài đặt trên AWS với các giá trị thực tế
helm upgrade dealwear ./dealwear \
  --set global.domain=api.dealwear.vn \
  --set secrets.dbPassword=your_rds_password \
  --set ingress.annotations."kubernetes\.io/ingress\.class"=alb
```

---
*Chúc dự án DealWear Go-Live thành công! - Antigravity AI*
