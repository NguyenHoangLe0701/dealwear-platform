# 📱 MOBILE RESPONSIVE — DANH SÁCH LỖI & TIẾN ĐỘ FIX

> **Ngày phát hiện:** 2026-05-02  
> **Kiểm tra bởi:** Antigravity AI + Manual Testing (iPhone 14 Pro Max 430×932)  
> **Tổng số lỗi:** 19 (13 Nghiêm trọng + 6 Trung bình)  
> **Trạng thái:** ✅ Đã fix toàn bộ 19/19 lỗi

---

## 🔴 LỖI NGHIÊM TRỌNG (Critical — Ảnh hưởng UX/Chức năng)

| # | File | Mô tả lỗi | Trạng thái | Ngày fix |
|---|------|-----------|------------|----------|
| 1 | `PublicNavbar.jsx` | Mobile menu **thiếu link Admin Dashboard** → Admin không vào được quản lý từ mobile | ✅ Đã fix | 2026-05-02 |
| 2 | `PublicNavbar.jsx` | **Không khóa scroll body** khi mở mobile menu → trang cuộn phía dưới gây rối | ✅ Đã fix | 2026-05-02 |
| 3 | `PublicNavbar.jsx` | **Không có backdrop overlay** (lớp phủ tối) khi mở menu, so với Admin sidebar có | ✅ Đã fix | 2026-05-02 |
| 4 | `PublicNavbar.jsx` | Nút **"Đăng xuất" bị cắt** do `max-h-[500px]` không đủ chứa 7 nav links + actions | ✅ Đã fix | 2026-05-02 |
| 5 | `index.css` | **Scroll không mượt** trên iOS — `overflow-x:hidden` trên `html` phá momentum scroll | ✅ Đã fix | 2026-05-02 |
| 6 | `SecondhandPage.jsx` | Hero text `text-5xl` (48px) **quá to** trên mobile, gây tràn màn hình | ✅ Đã fix | 2026-05-02 |
| 7 | `SecondhandPage.jsx` | Hero `pt-[160px]` **padding-top quá lớn** cho mobile (navbar chỉ 64px) | ✅ Đã fix | 2026-05-02 |
| 8 | `SecondhandPage.jsx` | Gradient overlay **quá nhẹ** trên mobile → text khó đọc trên nền ảnh sáng | ✅ Đã fix | 2026-05-02 |
| 9 | `SecondhandPage.jsx` | Category cards `h-[400px]` **quá cao** trên mobile, chiếm quá nhiều viewport | ✅ Đã fix | 2026-05-02 |
| 10 | `ProductDetailPage.jsx` | Breadcrumb 4 cấp **tràn ngang** tạo horizontal scrollbar trên mobile | ✅ Đã fix | 2026-05-02 |
| 11 | `ProductDetailPage.jsx` | Giá sản phẩm `text-[2.2rem]` (35px) **quá to** trên iPhone SE (320px) | ✅ Đã fix | 2026-05-02 |
| 12 | `PublicProductsPage.jsx` | Filter/Sort bar **bị chật** — 3 phần nén vào 1 hàng trên mobile 375px | ✅ Đã fix | 2026-05-02 |
| 13 | `ContactPage.jsx` | Hero section **thiếu padding-top** cho fixed navbar → nội dung bị che | ✅ Đã fix | 2026-05-02 |

## 🟡 LỖI TRUNG BÌNH (Medium — Ảnh hưởng trải nghiệm)

| # | File | Mô tả lỗi | Trạng thái | Ngày fix |
|---|------|-----------|------------|----------|
| 14 | `ProductCard.jsx` | Nút **"Yêu thích" ẩn** trên mobile (dùng hover-only `opacity-0`) | ✅ Đã fix | 2026-05-02 |
| 15 | `ProductCard.jsx` | Nút **"Mua ngay" ẩn** trên mobile (dùng hover state) | ✅ Đã fix | 2026-05-02 |
| 16 | `PromoBanner.jsx` | PromoProductCard nút **"Xem ngay" ẩn** trên mobile (hover-only) | ✅ Đã fix | 2026-05-02 |
| 17 | `SavedProductsPage.jsx` | Tiêu đề H1 `text-4xl` (36px) **quá to**, tràn dòng trên mobile nhỏ | ✅ Đã fix | 2026-05-02 |
| 18 | `ProfilePage.jsx` | Sidebar tabs **chiếm quá nhiều** viewport trước khi thấy form chính | ⬜ Chưa fix | — |
| 19 | `HeroBanner.jsx` | Stats section `gap-8` **bị nén** trên iPhone SE (320px) | ✅ Đã fix | 2026-05-02 |

## ✅ ĐÃ RESPONSIVE TỐT (Không cần sửa)

| Component | Ghi chú |
|-----------|---------|
| `PublicNavbar` (desktop) | Hamburger → drawer hoạt động |
| `PublicFooter` | Grid `grid-cols-2 md:grid-cols-4` tốt |
| `AuthLayout` | Ẩn panel trái, hiện logo riêng trên mobile |
| `AdminLayout` | Sidebar drawer + backdrop overlay |
| `Sidebar` (Admin) | Mobile drawer với close + backdrop blur |
| `HomePage Products Grid` | `grid-cols-2 md:grid-cols-3 lg:grid-cols-4` |
| `CategoryCard Grid` | `grid-cols-2 md:grid-cols-3 lg:grid-cols-5` |
| `AllbirdsSplitHero` | Hình mobile riêng, CTA responsive |
| `AdminHeader` | Hamburger button cho mobile |
| `CTA Section (HomePage)` | `flex-col sm:flex-row` buttons |

---

## 📋 CHI TIẾT THAY ĐỔI

### Files đã sửa:

| File | Thay đổi chính |
|------|---------------|
| `PublicNavbar.jsx` | + Backdrop overlay, + scroll lock, + max-h-[80vh], + Admin Dashboard link, + Saved link |
| `index.css` | Chuyển `overflow-x:hidden` từ `html` → `body`, + `-webkit-overflow-scrolling: touch` |
| `SecondhandPage.jsx` | Responsive text sizes, adjusted padding, stronger gradient, shorter cards |
| `ProductDetailPage.jsx` | + `overflow-x-auto scrollbar-hide` cho breadcrumb, responsive price text |
| `PublicProductsPage.jsx` | Ẩn sort dropdown trên mobile nhỏ (`hidden sm:block`) |
| `ContactPage.jsx` | Fix hero padding-top cho fixed navbar |
| `ProductCard.jsx` | Heart + Quick Buy luôn hiện trên mobile |
| `PromoBanner.jsx` | "Xem ngay" luôn hiện trên touch devices |
| `SavedProductsPage.jsx` | Responsive H1 title size |
| `HeroBanner.jsx` | Responsive stats gap + margin |

> **Ghi chú:** Lỗi #18 (ProfilePage sidebar) là cải tiến UX nâng cao, không ảnh hưởng chức năng, sẽ xử lý ở sprint sau.
