# 🗺️ BẢN ĐỒ CHI TIẾT TỪNG BƯỚC HOÀN THIỆN DỰ ÁN (DEALWEAR PLATFORM)

Tài liệu này giải thích một cách **dễ hiểu nhất** về những thứ dự án đang thiếu và cách làm chi tiết để hoàn thiện hệ thống **Affiliate Shopee & Đồ Secondhand (Pass đồ)**.

---

## 🛠️ PHẦN 1: TÍNH NĂNG BACKEND (CÁC API CÒN THIẾU)

Định vị hệ thống của chúng ta: **Không phải web bán hàng lấy tiền trực tiếp**, mà là một Hub giới thiệu đồ (Affiliate) và Rao vặt đồ cũ (Second-hand). Điều này giúp tiết kiệm 80% công sức làm Giỏ hàng/Thanh toán.

### 1. Product Service (Quản lý Sản phẩm Affiliate & Second-hand)
*   **Các API cần code:**
    - [ ] **API Danh mục & Thương hiệu:** Tạo API để thêm (Áo thun, Quần Jean, Đồ 2Hand, Local Brand).
    - [ ] **API Sản phẩm Affiliate (Hàng mới):** Lưu thông tin sản phẩm (Tên, Ảnh, Giá) và quan trọng nhất là **Link Shopee Affiliate**. Không cần quản lý số lượng tồn kho.
    - [ ] **API Đăng bán đồ cũ (Second-hand):** Cho phép User bình thường (thành viên) tự đăng bài bán đồ cũ. Cần lưu Tình trạng đồ (Mới 90%, 99%), Giá thanh lý, và **Số điện thoại/Zalo liên hệ**.
    - [ ] **Lưu ảnh (Cloud):** API nhận file ảnh khi User đăng đồ cũ, đẩy thẳng lên Cloud (Supabase Storage/Amazon S3), lấy URL về.

### 2. Affiliate Service (Hệ thống Crawler & Link Tiếp thị)
**Tại sao cần?** Đây là cỗ máy in tiền của dự án.
*   **Các API cần code:**
    - [ ] **Shopee Crawler / Importer:** Tool tự động cào dữ liệu từ Shopee (hoặc Dán link Shopee vào là hệ thống tự lấy Ảnh, Tên, Giá về Web của mình).
    - [ ] **Tự động gắn mã Affiliate:** Chuyển đổi link Shopee gốc thành Link Affiliate của hệ thống (để khi khách click vào mua trên Shopee, DealWear nhận hoa hồng).

### 3. Notification Service (Thông báo)
**Tại sao cần?** Kích thích người dùng tương tác.
*   **Các API cần code:**
    - [ ] **Thông báo hệ thống:** Bắn thông báo khi có hàng Local Brand mới ra mắt hoặc mã giảm giá Shopee ngon.
    - [ ] **Thông báo tương tác:** Báo cho User biết "Bài đăng đồ 2Hand của bạn vừa được Duyệt" hoặc "Có người bấm Lấy số điện thoại của bạn".

---

## 💻 PHẦN 2: GIAO DIỆN FRONTEND (UI/UX)

Hệ thống không có Giỏ hàng, nên UI sẽ cực kỳ mượt và tập trung vào **Khám phá (Discovery)**.

### 1. Khu vực Khách hàng (Storefront)
*   **Trang Chủ (Home):** 
    - [ ] Chia 2 phân khu rõ ràng: "🔥 Deal Shopee Hót" và "♻️ Chợ Pass Đồ 2Hand".
*   **Trang Chi Tiết Sản Phẩm Shopee (Affiliate):** 
    - [ ] Hiển thị hình ảnh, giá gốc, giá sale. 
    - [ ] Nút bấm cực to: **"👉 Mua ngay trên Shopee"** (Bấm vào sẽ nhảy sang App Shopee kèm link Affiliate).
*   **Trang Chi Tiết Đồ Second-hand:** 
    - [ ] Hiển thị thông tin người bán (Đánh giá uy tín). 
    - [ ] Nút bấm: **"📞 Hiện Số Điện Thoại"** hoặc **"💬 Nhắn tin Zalo"** để người mua tự liên hệ người bán.
*   **Trang Cá Nhân của User:** 
    - [ ] Nơi User có thể quản lý các bài đăng bán đồ cũ của mình (Đã bán, Đang ẩn, Chỉnh sửa giá).

### 2. Khu vực Quản trị (Admin Dashboard)
*   **Duyệt Bài Đăng (Kiểm duyệt):**
    - [ ] Bảng danh sách các món đồ cũ do User đăng. Admin có quyền Bấm "Duyệt" (mới được hiện lên web) hoặc "Từ chối" (nếu là hàng cấm/chửi tục).
*   **Quản lý Hàng Affiliate:**
    - [ ] Khung nhập Link Shopee: Admin dán link vào, hệ thống tự load thông tin và lưu thành bài trên Web.
*   **Thống kê (Analytics):**
    - [ ] Đếm số lượng Click out (Bao nhiêu người đã bấm nút sang Shopee). Đây là chỉ số quan trọng để biết web có hiệu quả không.

---

## 🚀 PHẦN 3: TRIỂN KHAI THỰC TẾ (DEPLOYMENT)

- [ ] **Tự động đẩy Code (CI/CD):** Cài đặt GitHub Actions để tự build Docker Image và ném lên Server.
- [ ] **Thuê Server (VPS):** Mua máy ảo AWS/VPS (chạy Docker/K8s). Vì không có luồng Thanh toán nặng nề, Server chỉ cần tập trung RAM để phản hồi ảnh và API nhanh là đủ.
- [ ] **Tên Miền & SSL:** Trỏ tên miền `dealwear.vn` về Server, cài đặt khóa xanh HTTPS (Let's Encrypt).
- [ ] **Giám sát (Monitoring):** Bật Grafana để Admin biết hôm nay có bao nhiêu người đang vào lướt web săn deal.

---
**💡 CÁCH LÀM (LỜI KHUYÊN DÀNH CHO TEAM):**
Mô hình này (Affiliate + Rao vặt) **rất nhẹ nhàng về Logic Hệ thống** (vì cắt bỏ hoàn toàn rủi ro lưu trữ tiền, thanh toán, quản lý tồn kho). 
👉 **Chiến lược:** Team Backend (Duy Cường) chỉ cần làm thật mượt chức năng Upload Ảnh, Phân quyền Đăng bài đồ cũ, và Tool cào link Shopee. Thời gian còn lại dồn 100% sức cho Frontend làm giao diện thật Đẹp, Vuốt thật mượt như TikTok/Instagram để lôi kéo User!
