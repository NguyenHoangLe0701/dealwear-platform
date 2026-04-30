/**
 * Mock data for Admin Dashboard.
 * Logic updated: DealWear is a Pro Affiliate platform, tracking Clicks, EPC, Campaigns.
 */

export const statsCards = [
  {
    id: 'clicks',
    label: 'Tổng lượt Click (Traffic)',
    value: 12845,
    change: 24.1,
    changeType: 'increase',
    format: 'number',
    gradient: 'from-sky-600 to-sky-400',
  },
  {
    id: 'commission',
    label: 'Hoa hồng ước tính (VND)',
    value: 42800000,
    change: 8.3,
    changeType: 'increase',
    format: 'currency',
    gradient: 'from-success-600 to-success-400',
  },
  {
    id: 'epc',
    label: 'EPC (Thu nhập trên Click)',
    value: 3332, // 42,800,000 / 12845
    change: 15.2,
    changeType: 'increase',
    format: 'currency',
    gradient: 'from-brand-600 to-brand-400',
  },
  {
    id: 'conversion',
    label: 'Tỉ lệ chuyển đổi (Ước tính)',
    value: 3.8,
    change: 0.5,
    changeType: 'increase',
    format: 'percent',
    gradient: 'from-amber-600 to-amber-400',
  },
];

export const revenueChartData = [
  { month: 'T1', revenue: 18000000, commission: 2700000 },
  { month: 'T2', revenue: 22000000, commission: 3300000 },
  { month: 'T3', revenue: 19500000, commission: 2925000 },
  { month: 'T4', revenue: 25000000, commission: 3750000 },
  { month: 'T5', revenue: 28000000, commission: 4200000 },
  { month: 'T6', revenue: 24000000, commission: 3600000 },
  { month: 'T7', revenue: 31000000, commission: 4650000 },
  { month: 'T8', revenue: 27000000, commission: 4050000 },
  { month: 'T9', revenue: 33000000, commission: 4950000 },
  { month: 'T10', revenue: 29000000, commission: 4350000 },
  { month: 'T11', revenue: 35000000, commission: 5250000 },
  { month: 'T12', revenue: 42800000, commission: 6420000 },
];

export const commissionDistribution = [
  { name: 'Thời trang', value: 35, color: '#6366f1' },
  { name: 'Điện tử', value: 25, color: '#0ea5e9' },
  { name: 'Mỹ phẩm', value: 20, color: '#f43f5e' },
  { name: 'Gia dụng', value: 12, color: '#10b981' },
  { name: 'Khác', value: 8, color: '#f59e0b' },
];

// Legacy export kept to prevent compilation errors in OrdersPage.jsx
export const recentOrders = [];

export const recentClicks = [
  { id: 'CLK-85739', user: 'Khách vãng lai', product: 'Áo Hoodie Streetwear', source: 'facebook_ads', platform: 'Shopee', date: '2026-04-17T10:30:15', status: 'redirected' },
  { id: 'CLK-85740', user: 'Lê Minh Cường', product: 'Tai nghe Bluetooth Pro', source: 'tiktok_review_1', platform: 'Shopee', date: '2026-04-17T09:15:22', status: 'redirected' },
  { id: 'CLK-85741', user: 'Nguyễn Văn An', product: 'Balo Laptop chống sốc', source: 'zalo_group', platform: 'Shopee', date: '2026-04-16T22:45:00', status: 'redirected' },
  { id: 'CLK-85742', user: 'Khách vãng lai', product: 'Serum dưỡng da Vitamin C', source: 'tiktok_bio', platform: 'Shopee', date: '2026-04-16T18:20:10', status: 'bounced' },
  { id: 'CLK-85743', user: 'Hoàng Anh Tuấn', product: 'Giày thể thao Air Max', source: 'seo_blog', platform: 'Shopee', date: '2026-04-16T14:00:05', status: 'redirected' },
  { id: 'CLK-85744', user: 'Khách vãng lai', product: 'Đèn LED Decor phòng ngủ', source: 'google_search', platform: 'Shopee', date: '2026-04-16T11:30:45', status: 'redirected' },
];

export const topProducts = [
  { id: 1, name: 'Áo Hoodie Streetwear Premium', category: 'Thời trang', clicks: 3420, revenue: 153900000, commission: 23085000, rate: 15, epc: 6750 },
  { id: 2, name: 'Tai nghe Bluetooth TWS Pro', category: 'Điện tử', clicks: 2185, revenue: 87200000, commission: 13080000, rate: 15, epc: 5986 },
  { id: 3, name: 'Serum Vitamin C 20% Hàn Quốc', category: 'Mỹ phẩm', clicks: 1890, revenue: 56700000, commission: 8505000, rate: 15, epc: 4500 },
  { id: 4, name: 'Balo Laptop chống sốc 15.6"', category: 'Phụ kiện', clicks: 1560, revenue: 49920000, commission: 7488000, rate: 15, epc: 4800 },
  { id: 5, name: 'Giày thể thao Air Max Rep', category: 'Thời trang', clicks: 1340, revenue: 67000000, commission: 10050000, rate: 15, epc: 7500 },
];

export const mockCampaigns = [
  { id: 1, name: 'Flash Sale TikTok — Streetwear & Sneakers', type: 'TikTok', clicks: 12500, conversions: 342, commission: 4560000 },
  { id: 2, name: 'Facebook Ads Mùa Hè 2026', type: 'Facebook', clicks: 8900, conversions: 215, commission: 3210000 },
  { id: 3, name: 'Blog Review: Top Giày Sneakers 2026', type: 'Website', clicks: 25000, conversions: 580, commission: 8900000 },
  { id: 4, name: 'Chia Sẻ Deal Nhóm Zalo Thời Trang', type: 'Zalo', clicks: 3400, conversions: 45, commission: 650000 },
];

export const mockProducts = [
  { id: 1, name: 'Áo Hoodie Streetwear Premium', sku: 'HW-001', category: 'Thời trang', price: 450000, originalPrice: 650000, commission: 15, stock: 120, status: 'active', imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&h=600&fit=crop', affiliateLink: 'https://shope.ee/aff-hoodie-001', shopeeUrl: 'https://shopee.vn/product/1', description: 'Áo hoodie streetwear cao cấp, chất liệu cotton 100% dày dặn. Form oversize, phù hợp cả nam và nữ. Thiết kế hiện đại với logo thêu tinh tế.' },
  { id: 2, name: 'Tai nghe Bluetooth TWS Pro', sku: 'TN-002', category: 'Điện tử', price: 890000, originalPrice: 1290000, commission: 12, stock: 85, status: 'active', imageUrl: 'https://images.unsplash.com/photo-1572536147248-ac59a8abfa4b?w=600&h=600&fit=crop', affiliateLink: 'https://shope.ee/aff-earbuds-002', shopeeUrl: 'https://shopee.vn/product/2', description: 'Tai nghe true wireless chống ồn chủ động ANC, pin 30h, driver 12mm. Âm bass sâu, treble trong. Chống nước IPX5.' },
  { id: 3, name: 'Serum Vitamin C 20% Hàn Quốc', sku: 'SM-003', category: 'Mỹ phẩm', price: 280000, originalPrice: 420000, commission: 18, stock: 200, status: 'active', imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&h=600&fit=crop', affiliateLink: 'https://shope.ee/aff-serum-003', shopeeUrl: 'https://shopee.vn/product/3', description: 'Serum vitamin C 20% nhập khẩu Hàn Quốc. Dưỡng trắng, mờ thâm, chống lão hóa. Thành phần tự nhiên, an toàn cho da nhạy cảm.' },
  { id: 4, name: 'Balo Laptop chống sốc 15.6"', sku: 'BL-004', category: 'Phụ kiện', price: 320000, originalPrice: 480000, commission: 15, stock: 65, status: 'active', imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&h=600&fit=crop', affiliateLink: 'https://shope.ee/aff-balo-004', shopeeUrl: 'https://shopee.vn/product/4', description: 'Balo laptop chống sốc 15.6 inch, chống nước, nhiều ngăn. Thiết kế ergonomic, đệm lưng thoáng khí. Phù hợp đi học, đi làm.' },
  { id: 5, name: 'Giày thể thao Air Max Rep 1:1', sku: 'GT-005', category: 'Thời trang', price: 1250000, originalPrice: 1890000, commission: 10, stock: 42, status: 'active', imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=600&fit=crop', affiliateLink: 'https://shope.ee/aff-shoes-005', shopeeUrl: 'https://shopee.vn/product/5', description: 'Giày thể thao phong cách Air Max, rep 1:1 cao cấp. Đế Air êm ái, form chuẩn. Phù hợp chạy bộ, đi chơi, phối streetwear.' },
  { id: 6, name: 'Đèn LED Decor Phòng Ngủ RGB', sku: 'DL-006', category: 'Gia dụng', price: 150000, originalPrice: 250000, commission: 20, stock: 300, status: 'active', imageUrl: 'https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?w=600&h=600&fit=crop', affiliateLink: 'https://shope.ee/aff-led-006', shopeeUrl: 'https://shopee.vn/product/6', description: 'Đèn LED dây RGB 16 triệu màu, điều khiển từ xa + app điện thoại. Chống nước IP65, dùng decor phòng ngủ, bàn gaming.' },
  { id: 7, name: 'Kem chống nắng SPF50+ PA++++', sku: 'KCN-007', category: 'Mỹ phẩm', price: 195000, originalPrice: 320000, commission: 18, stock: 150, status: 'active', imageUrl: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=600&h=600&fit=crop', affiliateLink: 'https://shope.ee/aff-sunscreen-007', shopeeUrl: 'https://shopee.vn/product/7', description: 'Kem chống nắng SPF50+ PA++++ kiềm dầu, không bết dính. Bảo vệ da khỏi tia UVA/UVB. Phù hợp mọi loại da.' },
  { id: 8, name: 'Quần Jogger Unisex Premium', sku: 'QJ-008', category: 'Thời trang', price: 350000, originalPrice: 520000, commission: 15, stock: 90, status: 'active', imageUrl: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&h=600&fit=crop', affiliateLink: 'https://shope.ee/aff-jogger-008', shopeeUrl: 'https://shopee.vn/product/8', description: 'Quần jogger unisex chất liệu nỉ cotton cao cấp, co giãn thoải mái. Form baggy trẻ trung, phù hợp mọi phong cách.' },
  { id: 9, name: 'Đồng hồ thông minh Sport Pro', sku: 'DH-009', category: 'Điện tử', price: 1450000, originalPrice: 2200000, commission: 12, stock: 55, status: 'active', imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=600&fit=crop', affiliateLink: 'https://shope.ee/aff-watch-009', shopeeUrl: 'https://shopee.vn/product/9', description: 'Đồng hồ thông minh theo dõi sức khỏe, đo nhịp tim, SpO2, giấc ngủ. Chống nước 5ATM. Pin 14 ngày.' },
  { id: 10, name: 'Túi xách nữ thời trang Hàn Quốc', sku: 'TX-010', category: 'Phụ kiện', price: 420000, originalPrice: 680000, commission: 18, stock: 78, status: 'active', imageUrl: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&h=600&fit=crop', affiliateLink: 'https://shope.ee/aff-bag-010', shopeeUrl: 'https://shopee.vn/product/10', description: 'Túi xách nữ phong cách Hàn Quốc, chất liệu da PU cao cấp. Thiết kế thanh lịch, đựng được laptop 13 inch.' },
  { id: 11, name: 'Áo thun Cotton Oversize', sku: 'AT-011', category: 'Thời trang', price: 180000, originalPrice: 280000, commission: 15, stock: 250, status: 'active', imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=600&fit=crop', affiliateLink: 'https://shope.ee/aff-tshirt-011', shopeeUrl: 'https://shopee.vn/product/11', description: 'Áo thun cotton 100% form oversize. Vải dày dặn, không xù lông sau giặt. Màu sắc trẻ trung.' },
  { id: 12, name: 'Son môi lì cao cấp Velvet', sku: 'SML-012', category: 'Mỹ phẩm', price: 245000, originalPrice: 390000, commission: 20, stock: 180, status: 'active', imageUrl: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600&h=600&fit=crop', affiliateLink: 'https://shope.ee/aff-lipstick-012', shopeeUrl: 'https://shopee.vn/product/12', description: 'Son môi lì velvet finish không trôi 24h. Dưỡng ẩm, không khô môi. Bảng màu đa dạng phù hợp mọi tone da.' },
];

export const mockUsers = [
  { id: 1, name: 'Nguyễn Văn Admin', email: 'admin@dealwear.vn', role: 'admin', status: 'active', totalCommission: 15600000, joinDate: '2025-01-15' },
  { id: 2, name: 'Trần Thị Manager', email: 'manager@dealwear.vn', role: 'manager', status: 'active', totalCommission: 8200000, joinDate: '2025-03-20' },
  { id: 3, name: 'Lê Affiliate Pro', email: 'pro@affiliate.vn', role: 'affiliate', status: 'active', totalCommission: 24500000, joinDate: '2025-02-10' },
  { id: 4, name: 'Phạm Hồng Hoa', email: 'hoa@affiliate.vn', role: 'affiliate', status: 'active', totalCommission: 12300000, joinDate: '2025-04-01' },
  { id: 5, name: 'Hoàng Minh Tú', email: 'tu@affiliate.vn', role: 'affiliate', status: 'suspended', totalCommission: 3200000, joinDate: '2025-06-15' },
  { id: 6, name: 'Vũ Thị Lan', email: 'lan@affiliate.vn', role: 'affiliate', status: 'pending', totalCommission: 0, joinDate: '2026-04-10' },
];

export const mockCommissions = [
  { id: 1, orderId: '240417-SHOPEE-XYZ1', product: 'Áo Hoodie Streetwear', affiliate: 'Lê Affiliate Pro', amount: 67500, rate: 15, status: 'paid', date: '2026-04-17' },
  { id: 2, orderId: '240417-SHOPEE-XYZ2', product: 'Tai nghe Bluetooth Pro', affiliate: 'Phạm Hồng Hoa', amount: 133500, rate: 15, status: 'pending', date: '2026-04-17' },
  { id: 3, orderId: '240416-SHOPEE-XYZ3', product: 'Balo Laptop chống sốc', affiliate: 'Lê Affiliate Pro', amount: 48000, rate: 15, status: 'paid', date: '2026-04-16' },
  { id: 4, orderId: '240416-SHOPEE-XYZ4', product: 'Serum Vitamin C', affiliate: 'Trần Thị Manager', amount: 42000, rate: 18, status: 'processing', date: '2026-04-16' },
  { id: 5, orderId: '240416-SHOPEE-XYZ5', product: 'Giày thể thao Air Max', affiliate: 'Phạm Hồng Hoa', amount: 187500, rate: 15, status: 'paid', date: '2026-04-16' },
];
