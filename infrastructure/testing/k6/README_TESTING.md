# 🧪 HƯỚNG DẪN KIỂM THỬ TẢI (LOAD TESTING) VỚI K6

## 1. Giới thiệu
File `load_test_10k.js` được thiết kế để giả lập **10.000 người dùng đồng thời (CCU)** truy cập vào hệ thống DealWear. Kịch bản bao gồm:
- Xem sản phẩm nổi bật tại Trang chủ.
- Tìm kiếm sản phẩm theo từ khóa.
- Xem chi tiết một sản phẩm ngẫu nhiên.
- Thực hiện hành động "Click mua ngay" (Affiliate Tracking).

## 2. Cài đặt k6
Nếu chưa có k6, bạn có thể cài đặt nhanh qua:
- **Windows (Chocolatey)**: `choco install k6`
- **Windows (Winget)**: `winget install k6`
- **Docker**: Sử dụng image `loadimpact/k6`

## 3. Chạy bài Test

### Chạy tại Local (Máy cá nhân)
```bash
k6 run --env BASE_URL=http://localhost:8080 load_test_10k.js
```

### Chạy thông qua Docker (Khuyến nghị cho Infra)
```bash
docker run --rm -i loadimpact/k6 run - <load_test_10k.js
```

## 4. Các giai đoạn Test (Stages)
Hệ thống sẽ chạy theo biểu đồ hình thang:
1. **Ramp-up (0 - 5m)**: Tăng từ 0 lên 2.000 users.
2. **Ramp-up (5m - 10m)**: Tăng tiếp lên 10.000 users.
3. **Steady State (10m - 30m)**: Duy trì 10.000 users để kiểm tra rò rỉ bộ nhớ (Memory Leak).
4. **Ramp-down (30m - 35m)**: Giảm dần về 0.

## 5. Các chỉ số cần quan tâm (KPIs)
- **http_req_duration**: Thời gian phản hồi. Mục tiêu p(95) < 500ms.
- **error_rate**: Tỉ lệ lỗi. Mục tiêu < 1%.
- **total_requests**: Tổng số request hệ thống xử lý được trong 35 phút.

---
**Lưu ý**: Khi chạy test 10.000 users, hãy đảm bảo VPS của bạn có tối thiểu **4 Cores CPU** và **8GB RAM** để k6 không bị nghẽn tại chính máy thực hiện test.
