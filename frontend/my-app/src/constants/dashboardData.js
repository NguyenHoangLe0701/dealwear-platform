/**
 * Mock data for Admin Dashboard.
 * Will be replaced with real API calls later.
 */

export const statsCards = [
  {
    id: 'revenue',
    label: 'Tổng doanh thu',
    value: 285400000,
    change: 12.5,
    changeType: 'increase',
    format: 'currency',
    gradient: 'from-brand-600 to-brand-400',
  },
  {
    id: 'commission',
    label: 'Hoa hồng tháng',
    value: 42800000,
    change: 8.3,
    changeType: 'increase',
    format: 'currency',
    gradient: 'from-success-600 to-success-400',
  },
  {
    id: 'orders',
    label: 'Đơn hàng',
    value: 1284,
    change: -2.1,
    changeType: 'decrease',
    format: 'number',
    gradient: 'from-sky-600 to-sky-400',
  },
  {
    id: 'conversion',
    label: 'Tỉ lệ chuyển đổi',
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

export const recentOrders = [
  { id: 'DW-2024001', customer: 'Nguyễn Văn An', product: 'Áo Hoodie Streetwear', amount: 450000, commission: 67500, status: 'completed', date: '2026-04-17T10:30:00' },
  { id: 'DW-2024002', customer: 'Trần Thị Bích', product: 'Tai nghe Bluetooth Pro', amount: 890000, commission: 133500, status: 'pending', date: '2026-04-17T09:15:00' },
  { id: 'DW-2024003', customer: 'Lê Minh Cường', product: 'Balo Laptop chống sốc', amount: 320000, commission: 48000, status: 'completed', date: '2026-04-16T22:45:00' },
  { id: 'DW-2024004', customer: 'Phạm Hồng Đào', product: 'Serum dưỡng da Vitamin C', amount: 280000, commission: 42000, status: 'processing', date: '2026-04-16T18:20:00' },
  { id: 'DW-2024005', customer: 'Hoàng Anh Tuấn', product: 'Giày thể thao Air Max', amount: 1250000, commission: 187500, status: 'completed', date: '2026-04-16T14:00:00' },
  { id: 'DW-2024006', customer: 'Vũ Thị Mai', product: 'Đèn LED Decor phòng ngủ', amount: 150000, commission: 22500, status: 'cancelled', date: '2026-04-16T11:30:00' },
];

export const topProducts = [
  { id: 1, name: 'Áo Hoodie Streetwear Premium', category: 'Thời trang', orders: 342, revenue: 153900000, commission: 23085000, rate: 15 },
  { id: 2, name: 'Tai nghe Bluetooth TWS Pro', category: 'Điện tử', orders: 218, revenue: 87200000, commission: 13080000, rate: 15 },
  { id: 3, name: 'Serum Vitamin C 20% Hàn Quốc', category: 'Mỹ phẩm', orders: 189, revenue: 56700000, commission: 8505000, rate: 15 },
  { id: 4, name: 'Balo Laptop chống sốc 15.6"', category: 'Phụ kiện', orders: 156, revenue: 49920000, commission: 7488000, rate: 15 },
  { id: 5, name: 'Giày thể thao Air Max Rep', category: 'Thời trang', orders: 134, revenue: 67000000, commission: 10050000, rate: 15 },
];

export const mockProducts = [
  { id: 1, name: 'Áo Hoodie Streetwear Premium', sku: 'HW-001', category: 'Thời trang', price: 450000, commission: 15, stock: 120, status: 'active', image: null, shopeeUrl: 'https://shopee.vn/product/1' },
  { id: 2, name: 'Tai nghe Bluetooth TWS Pro', sku: 'TN-002', category: 'Điện tử', price: 890000, commission: 12, stock: 85, status: 'active', image: null, shopeeUrl: 'https://shopee.vn/product/2' },
  { id: 3, name: 'Serum Vitamin C 20%', sku: 'SM-003', category: 'Mỹ phẩm', price: 280000, commission: 18, stock: 200, status: 'active', image: null, shopeeUrl: 'https://shopee.vn/product/3' },
  { id: 4, name: 'Balo Laptop chống sốc 15.6"', sku: 'BL-004', category: 'Phụ kiện', price: 320000, commission: 15, stock: 65, status: 'pending', image: null, shopeeUrl: 'https://shopee.vn/product/4' },
  { id: 5, name: 'Giày thể thao Air Max Rep', sku: 'GT-005', category: 'Thời trang', price: 1250000, commission: 10, stock: 42, status: 'active', image: null, shopeeUrl: 'https://shopee.vn/product/5' },
  { id: 6, name: 'Đèn LED Decor phòng ngủ', sku: 'DL-006', category: 'Gia dụng', price: 150000, commission: 20, stock: 300, status: 'active', image: null, shopeeUrl: 'https://shopee.vn/product/6' },
  { id: 7, name: 'Kem chống nắng SPF50+', sku: 'KCN-007', category: 'Mỹ phẩm', price: 195000, commission: 18, stock: 0, status: 'inactive', image: null, shopeeUrl: 'https://shopee.vn/product/7' },
  { id: 8, name: 'Quần Jogger Unisex', sku: 'QJ-008', category: 'Thời trang', price: 350000, commission: 15, stock: 90, status: 'active', image: null, shopeeUrl: 'https://shopee.vn/product/8' },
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
  { id: 1, orderId: 'DW-2024001', product: 'Áo Hoodie Streetwear', affiliate: 'Lê Affiliate Pro', amount: 67500, rate: 15, status: 'paid', date: '2026-04-17' },
  { id: 2, orderId: 'DW-2024002', product: 'Tai nghe Bluetooth Pro', affiliate: 'Phạm Hồng Hoa', amount: 133500, rate: 15, status: 'pending', date: '2026-04-17' },
  { id: 3, orderId: 'DW-2024003', product: 'Balo Laptop chống sốc', affiliate: 'Lê Affiliate Pro', amount: 48000, rate: 15, status: 'paid', date: '2026-04-16' },
  { id: 4, orderId: 'DW-2024004', product: 'Serum Vitamin C', affiliate: 'Trần Thị Manager', amount: 42000, rate: 18, status: 'processing', date: '2026-04-16' },
  { id: 5, orderId: 'DW-2024005', product: 'Giày thể thao Air Max', affiliate: 'Phạm Hồng Hoa', amount: 187500, rate: 15, status: 'paid', date: '2026-04-16' },
];

export const mockCampaigns = [
  { id: 1, name: 'Flash Sale Mùa Hè 2026', status: 'active', startDate: '2026-04-01', endDate: '2026-04-30', budget: 5000000, spent: 3200000, clicks: 12500, conversions: 342, revenue: 45600000 },
  { id: 2, name: 'Back to School', status: 'scheduled', startDate: '2026-05-01', endDate: '2026-05-31', budget: 8000000, spent: 0, clicks: 0, conversions: 0, revenue: 0 },
  { id: 3, name: 'Valentine Promotion', status: 'completed', startDate: '2026-02-01', endDate: '2026-02-14', budget: 3000000, spent: 2800000, clicks: 8900, conversions: 215, revenue: 32100000 },
  { id: 4, name: 'Tết Nguyên Đán Sale', status: 'completed', startDate: '2026-01-15', endDate: '2026-02-05', budget: 10000000, spent: 9500000, clicks: 25000, conversions: 580, revenue: 89000000 },
];
