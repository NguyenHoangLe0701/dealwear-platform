import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Search, Filter, Image as ImageIcon, Recycle,
  Check, X, AlertTriangle, Eye, ShieldCheck, Clock, CheckCircle2, XCircle, RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Table from '../../components/ui/Table';
import Pagination from '../../components/ui/Pagination';
import Select from '../../components/ui/Select';
import { formatCurrency } from '../../utils/formatters';
import api from '../../services/api';

const MOCK_SECONDHAND_ITEMS = [
  // PENDING (Chờ duyệt - 12 items)
  {
    id: 'SH-1001',
    name: 'Áo Hoodie Essentials Fear of God Cũ',
    seller: { name: 'Trần Văn A', email: 'vana@gmail.com', trustScore: 85 },
    category: 'Thời trang',
    condition: '95',
    price: 850000,
    originalPrice: 2500000,
    imageUrl: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=600&q=80',
    description: 'Áo mình mặc được 3 lần, còn tag cổ. Cần pass lại do chật. Đảm bảo real bao check auth.',
    status: 'PENDING',
    submittedAt: '02/05/2026 10:15',
  },
  {
    id: 'SH-1002',
    name: 'Giày Nike Air Jordan 1 Retro High OG Size 42',
    seller: { name: 'Bùi Thị B', email: 'thib@gmail.com', trustScore: 92 },
    category: 'Giày dép',
    condition: '90',
    price: 1200000,
    originalPrice: 3200000,
    imageUrl: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=600&q=80',
    description: 'Giày đi giữ gìn, đế còn mới, đã vệ sinh sạch sẽ ở Extrim. Fix nhẹ cho ai lấy nhanh.',
    status: 'PENDING',
    submittedAt: '02/05/2026 09:30',
  },
  {
    id: 'SH-1003',
    name: 'Túi xách Gucci Marmont GG Velvet Auth 100%',
    seller: { name: 'Lê Hoàng C', email: 'hoangc@gmail.com', trustScore: 88 },
    category: 'Túi xách',
    condition: '99',
    price: 1850000,
    originalPrice: 4500000,
    imageUrl: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&q=80',
    description: 'Túi mua tại store Italia, đầy đủ bill box dustbag, mới dùng 2 lần đi tiệc.',
    status: 'PENDING',
    submittedAt: '02/05/2026 08:45',
  },
  {
    id: 'SH-1004',
    name: 'Đồng Hồ Tissot PRX Powermatic 80 Blue',
    seller: { name: 'Nguyễn Quốc D', email: 'quocd@gmail.com', trustScore: 96 },
    category: 'Đồng hồ',
    condition: '95',
    price: 2450000,
    originalPrice: 6500000,
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
    description: 'Đồng hồ mua năm 2023, fullbox thẻ bảo hành toàn cầu. Zin nguyên bản 100%.',
    status: 'PENDING',
    submittedAt: '02/05/2026 11:20',
  },
  {
    id: 'SH-1005',
    name: 'Túi Da Bò Nữ Coach Tabby Shoulder Bag Auth',
    seller: { name: 'Phạm Thu H', email: 'thuh@gmail.com', trustScore: 94 },
    category: 'Túi xách',
    condition: '98',
    price: 1650000,
    originalPrice: 4200000,
    imageUrl: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80',
    description: 'Da bền bỉ, khóa vàng sắc nét, không một vết xước góc. Thẻ card đầy đủ.',
    status: 'PENDING',
    submittedAt: '02/05/2026 12:10',
  },
  {
    id: 'SH-1006',
    name: 'Kính Mát Prada Symbole Sunglasses Black',
    seller: { name: 'Vũ Minh T', email: 'minht@gmail.com', trustScore: 90 },
    category: 'Phụ kiện',
    condition: '99',
    price: 1350000,
    originalPrice: 3500000,
    imageUrl: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=600&q=80',
    description: 'Kính đeo rất sang, gọng acetate chắc chắn. Tặng kèm hộp khăn lau chính hãng.',
    status: 'PENDING',
    submittedAt: '02/05/2026 13:00',
  },
  {
    id: 'SH-1007',
    name: 'Giày Adidas Yeezy Boost 350 V2 Bone Size 41',
    seller: { name: 'Đỗ Hải Đ', email: 'haid@gmail.com', trustScore: 89 },
    category: 'Giày dép',
    condition: '95',
    price: 1150000,
    originalPrice: 3800000,
    imageUrl: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=600&q=80',
    description: 'Boost êm ái, thân giày trắng sạch đẹp không ố vàng. Auth 100%.',
    status: 'PENDING',
    submittedAt: '02/05/2026 14:15',
  },
  {
    id: 'SH-1008',
    name: 'Túi Xách Da Nam Tommy Hilfiger Duffle Bag',
    seller: { name: 'Lý Lan P', email: 'lanp@gmail.com', trustScore: 93 },
    category: 'Túi xách',
    condition: '92',
    price: 1450000,
    originalPrice: 3800000,
    imageUrl: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=600&q=80',
    description: 'Mẫu du lịch kinh điển, quai da ngả màu đều đẹp rất vintage. Kèm dây đeo chéo.',
    status: 'PENDING',
    submittedAt: '02/05/2026 15:30',
  },
  {
    id: 'SH-1009',
    name: 'Đồng Hồ Seiko Presage Cocktail Time Auth',
    seller: { name: 'Hoàng Anh V', email: 'anhv@gmail.com', trustScore: 97 },
    category: 'Đồng hồ',
    condition: '96',
    price: 2200000,
    originalPrice: 6500000,
    imageUrl: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=600&q=80',
    description: 'Mặt số chải tia tuyệt đẹp máy cơ tự động. Ngoại hình cực đẹp, chạy chuẩn giờ.',
    status: 'PENDING',
    submittedAt: '02/05/2026 16:00',
  },
  {
    id: 'SH-1010',
    name: 'Áo Khoác Denim Balenciaga Logo Back Vintage',
    seller: { name: 'Trịnh Phương N', email: 'phuongn@gmail.com', trustScore: 87 },
    category: 'Thời trang',
    condition: '94',
    price: 1450000,
    originalPrice: 4200000,
    imageUrl: 'https://images.unsplash.com/photo-1551537482-f2075a1d41f2?auto=format&fit=crop&w=600&q=80',
    description: 'Form oversize chuẩn Balenciaga, sau lưng thêu logo cực chất. Vải denim dày dặn.',
    status: 'PENDING',
    submittedAt: '02/05/2026 16:45',
  },
  {
    id: 'SH-1011',
    name: 'Giày Balenciaga Triple S White Clear Sole Size 40',
    seller: { name: 'Cao Thanh S', email: 'thanhs@gmail.com', trustScore: 91 },
    category: 'Giày dép',
    condition: '90',
    price: 1550000,
    originalPrice: 4500000,
    imageUrl: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=600&q=80',
    description: 'Đế trong suốt cực đẹp, giày nặng đầm chân, hack chiều cao tốt. Đã giặt spa.',
    status: 'PENDING',
    submittedAt: '02/05/2026 17:20',
  },
  {
    id: 'SH-1012',
    name: 'Ví Cầm Tay Bottega Veneta Intrecciato Leather',
    seller: { name: 'Mai Ngọc L', email: 'ngocl@gmail.com', trustScore: 95 },
    category: 'Phụ kiện',
    condition: '99',
    price: 950000,
    originalPrice: 2500000,
    imageUrl: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=600&q=80',
    description: 'Da đan thủ công đặc trưng của Bottega, siêu mềm mại. Mới 99% không tì vết.',
    status: 'PENDING',
    submittedAt: '02/05/2026 18:00',
  },

  // APPROVED (Đang hoạt động - 5 items)
  {
    id: 'SH-0999',
    name: 'Áo Khoác Blazer Streetwear Zara Basic Form Rộng',
    seller: { name: 'Đặng D', email: 'dangd@gmail.com', trustScore: 98 },
    category: 'Thời trang',
    condition: '85',
    price: 450000,
    originalPrice: 1200000,
    imageUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=600&q=80',
    description: 'Áo blazer form rộng thời trang streetstyle, chất vải dày dặn đứng dáng.',
    status: 'APPROVED',
    submittedAt: '01/05/2026 14:20',
  },
  {
    id: 'SH-0998',
    name: 'Bộ Trang Điểm Bobbi Brown & MAC Cosmetics Auth 95%',
    seller: { name: 'Lê Gia H', email: 'giah@gmail.com', trustScore: 99 },
    category: 'Phụ kiện',
    condition: '95',
    price: 350000,
    originalPrice: 950000,
    imageUrl: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=600&q=80',
    description: 'Bộ trang điểm chính hãng gồm phấn phủ Bobbi Brown và son MAC, mới test màu 1 lần.',
    status: 'APPROVED',
    submittedAt: '01/05/2026 11:10',
  },
  {
    id: 'SH-0997',
    name: 'Túi Chéo MLB NY Monogram Auth',
    seller: { name: 'Nguyễn Thị M', email: 'thim@gmail.com', trustScore: 100 },
    category: 'Túi xách',
    condition: '99',
    price: 450000,
    originalPrice: 1450000,
    imageUrl: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&w=600&q=80',
    description: 'Túi họa tiết NY monogram màu hồng ngọt ngào sang trọng. Fullset hộp túi vải đầy đủ.',
    status: 'APPROVED',
    submittedAt: '30/04/2026 09:15',
  },
  {
    id: 'SH-0996',
    name: 'Túi Da Nam Pedro Casual Messenger',
    seller: { name: 'Trần Mỹ T', email: 'myt@gmail.com', trustScore: 94 },
    category: 'Túi xách',
    condition: '96',
    price: 650000,
    originalPrice: 1800000,
    imageUrl: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80',
    description: 'Đường may sắc nét, logo kim loại sáng bóng. Sang trọng dễ phối đồ nam nữ.',
    status: 'APPROVED',
    submittedAt: '29/04/2026 16:30',
  },
  {
    id: 'SH-0995',
    name: 'Nước Hoa Chanel Coco Noir Eau De Parfum 100ml',
    seller: { name: 'Bùi Đăng K', email: 'dangk@gmail.com', trustScore: 92 },
    category: 'Phụ kiện',
    condition: '90',
    price: 850000,
    originalPrice: 2200000,
    imageUrl: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=600&q=80',
    description: 'Mùi hương quyến rũ sang chảnh đặc trưng của Chanel Coco Noir, lưu hương cực lâu. Còn 90%.',
    status: 'APPROVED',
    submittedAt: '28/04/2026 10:00',
  },

  // REJECTED (Bị từ chối - 3 items)
  {
    id: 'SH-0994',
    name: 'Áo Len Celine Triomphe Wool Sweater Size M',
    seller: { name: 'Lê Cường P', email: 'cuongp@gmail.com', trustScore: 65 },
    category: 'Thời trang',
    condition: '80',
    price: 550000,
    originalPrice: 1800000,
    imageUrl: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=600&q=80',
    description: 'Áo bị co rút nhẹ do giặt máy, mất tag phụ bên trong.',
    status: 'REJECTED',
    submittedAt: '27/04/2026 14:10',
  },
  {
    id: 'SH-0993',
    name: 'Giày Adidas Samba OG Classic White Black Size 39',
    seller: { name: 'Phan Văn G', email: 'vang@gmail.com', trustScore: 70 },
    category: 'Giày dép',
    condition: '75',
    price: 350000,
    originalPrice: 1600000,
    imageUrl: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=80',
    description: 'Giày mòn nhiều đế, da phần mũi hơi bong tróc.',
    status: 'REJECTED',
    submittedAt: '26/04/2026 09:20',
  },
  {
    id: 'SH-0992',
    name: 'Thắt Lưng Da Bò Nam Tommy Hilfiger Reversible',
    seller: { name: 'Vương Gia Q', email: 'giaq@gmail.com', trustScore: 50 },
    category: 'Phụ kiện',
    condition: '70',
    price: 250000,
    originalPrice: 950000,
    imageUrl: 'https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=600&q=80',
    description: 'Khóa kim loại xước xát nhiều, lỗ thắt lưng bị dãn rộng.',
    status: 'REJECTED',
    submittedAt: '25/04/2026 15:45',
  }
];

const STORAGE_KEY = 'dealwear_secondhand_items:v3';

const getInitialItems = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return JSON.parse(stored);
    
    // Seed with mock data if empty
    localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_SECONDHAND_ITEMS));
    return MOCK_SECONDHAND_ITEMS;
  } catch (error) {
    console.error(error);
    return MOCK_SECONDHAND_ITEMS;
  }
};

const getEmptyMessage = (tab) => {
  if (tab === 'PENDING') return 'chờ duyệt';
  if (tab === 'APPROVED') return 'hoạt động';
  return 'bị từ chối';
};

const computeSecondhandStats = (mockData) => ({
  pending: mockData.filter(i => i.status === 'PENDING').length,
  approved: mockData.filter(i => i.status === 'APPROVED').length,
  rejected: mockData.filter(i => i.status === 'REJECTED').length,
});

const matchCondition = (itemCondition, filterCondition) => {
  if (filterCondition === 'ALL') return true;
  const condVal = Number.parseInt(itemCondition || 0, 10);
  const minRequired = Number.parseInt(filterCondition, 10);
  return condVal >= minRequired;
};

const matchSecondhandItem = (item, mode, activeTab, searchLower, filterCategory, filterCondition) => {
  if (mode === 'mock' && item.status !== activeTab) return false;
  if (filterCategory !== 'ALL' && item.category !== filterCategory) return false;
  if (!matchCondition(item.condition, filterCondition)) return false;
  if (!searchLower) return true;
  
  const nameMatch = item.name?.toLowerCase().includes(searchLower);
  const idMatch = item.id?.toLowerCase().includes(searchLower);
  return Boolean(nameMatch || idMatch);
};

const sortSecondhandItems = (items, sortBy) => {
  if (sortBy === 'price_asc') return [...items].sort((a, b) => (a.price || 0) - (b.price || 0));
  if (sortBy === 'price_desc') return [...items].sort((a, b) => (b.price || 0) - (a.price || 0));
  if (sortBy === 'trust_desc') return [...items].sort((a, b) => (b.seller?.trustScore || 0) - (a.seller?.trustScore || 0));
  return items;
};

const filterAndSortSecondhandItems = (items, mode, activeTab, search, filterCategory, filterCondition, sortBy) => {
  const searchLower = search.toLowerCase();
  const filtered = items.filter(item => matchSecondhandItem(item, mode, activeTab, searchLower, filterCategory, filterCondition));
  return sortSecondhandItems(filtered, sortBy);
};

const fetchSecondhandApiItems = async (activeTab) => {
  const [resItems, resStats] = await Promise.all([
    api.get('/products/admin/secondhand/items', { params: { status: activeTab } }),
    api.get('/products/admin/secondhand/stats').catch(() => null)
  ]);

  const rawData = resItems?.data;
  const itemsList = rawData?.content || (Array.isArray(rawData) ? rawData : (resItems?.content || []));

  const rawStats = resStats?.data || (typeof resStats === 'object' && resStats ? resStats : null);
  const statsObj = rawStats ? {
    pending: rawStats.pending || 0,
    approved: rawStats.approved || 0,
    rejected: rawStats.rejected || 0,
  } : null;

  return { itemsList, statsObj };
};

const executeMockAction = (items, currentItem, actionType) => {
  const newStatus = actionType === 'APPROVE' ? 'APPROVED' : 'REJECTED';
  const updatedItems = items.map((p) => (p.id === currentItem.id ? { ...p, status: newStatus } : p));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedItems));
  globalThis.dispatchEvent(new Event('storage'));
  return updatedItems;
};

const executeRealBEAction = async (currentItem, actionType, rejectReason) => {
  if (actionType === 'APPROVE') {
    await api.post(`/products/admin/secondhand/${currentItem.id}/approve`);
  } else {
    await api.post(`/products/admin/secondhand/${currentItem.id}/reject`, { reason: rejectReason });
  }
};

const getSecondhandColumns = (handleReview) => [
  {
    key: 'product',
    label: 'Tin Đăng (Sản phẩm)',
    render: (_, row) => (
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-lg bg-surface-800 border border-surface-700/50 overflow-hidden shrink-0">
          {row.imageUrl ? (
            <img loading="lazy" src={row.imageUrl} alt={row.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ImageIcon className="w-5 h-5 text-surface-600" />
            </div>
          )}
        </div>
        <div>
          <p className="font-semibold text-surface-100 max-w-[250px] truncate">{row.name}</p>
          <p className="text-xs text-surface-500 mt-1">{row.id} • {row.category}</p>
        </div>
      </div>
    )
  },
  {
    key: 'seller',
    label: 'Người Đăng (Seller)',
    render: (_, row) => (
      <div>
        <p className="text-sm font-medium text-surface-200">{row.seller.name}</p>
        <div className="flex items-center gap-1.5 mt-1">
          <ShieldCheck className={`w-3.5 h-3.5 ${row.seller.trustScore > 80 ? 'text-success-400' : 'text-warning-400'}`} />
          <span className="text-xs text-surface-500">Uy tín: {row.seller.trustScore}/100</span>
        </div>
      </div>
    )
  },
  {
    key: 'pricing',
    label: 'Giá & Độ mới',
    render: (_, row) => (
      <div>
        <p className="font-bold text-emerald-400">{formatCurrency(row.price)}</p>
        <Badge variant="warning" className="mt-1">{row.condition}% New</Badge>
      </div>
    )
  },
  { key: 'submittedAt', label: 'Thời gian gửi' },
  {
    key: 'actions',
    label: '',
    className: 'text-right',
    render: (_, row) => (
      <Button size="sm" variant={row.status === 'PENDING' ? 'primary' : 'ghost'} icon={Eye} onClick={() => handleReview(row)}>
        {row.status === 'PENDING' ? 'Kiểm duyệt' : 'Xem chi tiết'}
      </Button>
    )
  }
];

const SecondhandHeader = ({ mode, onToggleMode, onReload, loading }) => (
  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
    <div>
      <h1 className="text-2xl font-bold text-surface-100 flex items-center gap-2">
        <Recycle className="w-6 h-6 text-brand-500" />
        Hàng Đợi Kiểm Duyệt
      </h1>
      <p className="text-sm text-surface-400 mt-1">
        Kiểm duyệt các mặt hàng Secondhand do người dùng ký gửi trước khi hiển thị lên nền tảng.
      </p>
    </div>
    <div className="flex items-center gap-3 w-full sm:w-auto overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none'] pb-2 sm:pb-0 shrink-0">
      <div className="shrink-0">
        <button
          type="button"
          onClick={onReload}
          disabled={loading}
          className="px-3 py-1.5 rounded-xl text-xs font-bold transition bg-surface-800 text-surface-200 hover:bg-surface-700 border border-surface-700 flex items-center gap-1.5 cursor-pointer shadow-md whitespace-nowrap"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-brand-400' : ''}`} />
          <span>Làm mới</span>
        </button>
      </div>

      <div className="flex shrink-0 items-center gap-2 bg-surface-800/80 p-1.5 rounded-xl border border-surface-700">
        <span className="text-xs font-semibold text-surface-400 pl-2 whitespace-nowrap">Chế độ:</span>
        <button
          type="button"
          onClick={() => onToggleMode('mock')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
            mode === 'mock'
              ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/25'
              : 'text-surface-400 hover:text-surface-200 hover:bg-surface-700/50'
          }`}
        >
          <span>🧪 Giả Lập (Mock)</span>
        </button>
        <button
          type="button"
          onClick={() => onToggleMode('real')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
            mode === 'real'
              ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/25'
              : 'text-surface-400 hover:text-surface-200 hover:bg-surface-700/50'
          }`}
        >
          <span>⚡ Thực Tế (Live BE)</span>
        </button>
      </div>
    </div>
  </div>
);

const SecondhandTabs = ({ activeTab, onSelectTab, mode, items, stats }) => {
  const tabs = [
    { id: 'PENDING', label: 'Chờ duyệt', icon: Clock, count: mode === 'mock' ? items.filter(i => i.status === 'PENDING').length : stats.pending, color: 'text-warning-500' },
    { id: 'APPROVED', label: 'Đang hoạt động', icon: CheckCircle2, count: mode === 'mock' ? items.filter(i => i.status === 'APPROVED').length : stats.approved, color: 'text-success-500' },
    { id: 'REJECTED', label: 'Đã từ chối', icon: XCircle, count: mode === 'mock' ? items.filter(i => i.status === 'REJECTED').length : stats.rejected, color: 'text-error-500' }
  ];

  return (
    <div className="flex items-center gap-4 border-b border-surface-700/50 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none']">
      {tabs.map(tab => {
        const isActive = activeTab === tab.id;
        return (
          <button
            type="button"
            key={tab.id}
            onClick={() => onSelectTab(tab.id)}
            className={`
              flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition whitespace-nowrap shrink-0
              ${isActive ? 'border-brand-500 text-surface-100' : 'border-transparent text-surface-400 hover:text-surface-200 hover:border-surface-600'}
            `}
          >
            <tab.icon className={`w-4 h-4 ${isActive ? tab.color : ''}`} />
            {tab.label}
            <span className={`px-2 py-0.5 rounded-full text-xs ${isActive ? 'bg-surface-700 text-white' : 'bg-surface-800 text-surface-500'}`}>
              {tab.count}
            </span>
          </button>
        );
      })}
    </div>
  );
};

const SecondhandFilterPanel = ({
  filterCategory,
  setFilterCategory,
  filterCondition,
  setFilterCondition,
  sortBy,
  setSortBy,
  activeFilterCount
}) => (
  <div className="m-4 p-5 bg-surface-900/95 border border-surface-700/60 rounded-2xl shadow-xl grid grid-cols-1 md:grid-cols-4 gap-4 animate-fade-in text-xs">
    <Select
      id="admin-filter-category"
      label="Danh mục:"
      value={filterCategory}
      onChange={(val) => setFilterCategory(val)}
      options={[
        { value: 'ALL', label: 'Tất cả danh mục' },
        { value: 'Đồng hồ', label: 'Đồng hồ' },
        { value: 'Túi xách', label: 'Túi xách' },
        { value: 'Giày dép', label: 'Giày dép' },
        { value: 'Thời trang', label: 'Thời trang' },
        { value: 'Phụ kiện', label: 'Phụ kiện' },
      ]}
    />
    <Select
      id="admin-filter-condition"
      label="Độ mới (Condition):"
      value={filterCondition}
      onChange={(val) => setFilterCondition(val)}
      options={[
        { value: 'ALL', label: 'Tất cả tình trạng' },
        { value: '98', label: '≥ 98% (Like New / Siêu lướt)' },
        { value: '95', label: '≥ 95% (Rất đẹp)' },
        { value: '90', label: '≥ 90% (Tốt / Khá)' },
      ]}
    />
    <Select
      id="admin-filter-sort"
      label="Sắp xếp theo:"
      value={sortBy}
      onChange={(val) => setSortBy(val)}
      options={[
        { value: 'newest', label: 'Mới nhất (Mặc định)' },
        { value: 'price_asc', label: 'Giá: Thấp đến Cao' },
        { value: 'price_desc', label: 'Giá: Cao đến Thấp' },
        { value: 'trust_desc', label: 'Độ uy tín người bán cao nhất' },
      ]}
    />
    <div className="flex items-end justify-start md:justify-end">
      {activeFilterCount > 0 ? (
        <button
          type="button"
          onClick={() => {
            setFilterCategory('ALL');
            setFilterCondition('ALL');
            setSortBy('newest');
          }}
          className="w-full md:w-auto px-4 py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded-xl font-bold transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-95"
        >
          <span>Xóa bộ lọc ({activeFilterCount})</span>
        </button>
      ) : (
        <div className="text-surface-500 text-[11px] italic py-2.5">
          Chọn điều kiện để lọc danh sách
        </div>
      )}
    </div>
  </div>
);

const SecondhandReviewModal = ({
  currentItem,
  reviewModalOpen,
  setReviewModalOpen,
  actionType,
  setActionType,
  rejectReason,
  setRejectReason,
  onSubmitAction,
  activeModalImg,
  setActiveModalImg
}) => {
  if (!currentItem) return null;

  return (
    <Modal
      isOpen={reviewModalOpen}
      onClose={() => setReviewModalOpen(false)}
      title="Chi tiết Tin Đăng Secondhand"
      size="4xl"
      footer={
        <div className="flex items-center justify-between w-full">
          <p className="text-[12px] text-surface-500 flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-warning-400" />
            Vui lòng kiểm tra kỹ hình ảnh và mô tả để tránh hàng giả, lừa đảo.
          </p>
          
          {currentItem.status === 'PENDING' && (
            <div className="flex gap-3">
              {actionType === 'NONE' ? (
                <>
                  <Button variant="danger" icon={X} onClick={() => setActionType('REJECT')}>Từ chối</Button>
                  <Button variant="primary" icon={Check} className="bg-success-600 hover:bg-success-700 text-white" onClick={() => setActionType('APPROVE')}>Duyệt ngay</Button>
                </>
              ) : (
                <>
                  <Button variant="ghost" onClick={() => { setActionType('NONE'); setRejectReason(''); }}>Quay lại</Button>
                  <Button 
                    variant={actionType === 'REJECT' ? 'danger' : 'primary'}
                    className={actionType === 'APPROVE' ? 'bg-success-600 hover:bg-success-700 text-white' : ''}
                    onClick={onSubmitAction}
                  >
                    Xác nhận {actionType === 'APPROVE' ? 'Duyệt' : 'Từ chối'}
                  </Button>
                </>
              )}
            </div>
          )}
        </div>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="aspect-[4/3] rounded-xl overflow-hidden bg-surface-900 border border-surface-700">
            <img loading="lazy" src={activeModalImg || currentItem.imageUrl} alt={currentItem.name} className="w-full h-full object-contain" />
          </div>
          {currentItem.imageUrls?.length > 0 ? (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {currentItem.imageUrls.map((img, idx) => (
                <button
                  key={img.length > 100 ? img.substring(0, 50) + idx : img + idx}
                  type="button"
                  onClick={() => setActiveModalImg(img)}
                  className={`w-16 h-16 rounded-lg overflow-hidden border shrink-0 transition-all ${
                    (activeModalImg || currentItem.imageUrl) === img ? 'border-primary-500 ring-2 ring-primary-500/30' : 'border-surface-700 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          ) : (
            <div className="text-xs text-surface-500 flex items-center gap-1.5 pt-1">
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Sản phẩm đính kèm 1 ảnh chính</span>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div>
            <div className="flex justify-between items-start gap-4">
              <h2 className="text-xl font-bold text-surface-100">{currentItem.name}</h2>
              <Badge variant="warning" className="shrink-0">{currentItem.condition}% New</Badge>
            </div>
            <div className="flex items-center gap-4 mt-2">
              <p className="text-2xl font-bold text-emerald-400">{formatCurrency(currentItem.price)}</p>
              <p className="text-sm text-surface-500 line-through">Gốc: {formatCurrency(currentItem.originalPrice)}</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-surface-800/50 border border-surface-700 space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-surface-400">Danh mục:</span>
              <span className="text-sm font-medium text-surface-200">{currentItem.category}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-surface-400">Người đăng:</span>
              <span className="text-sm font-medium text-surface-200">{currentItem.seller.name} ({currentItem.seller.email})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-surface-400">Độ uy tín (Trust Score):</span>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className={`w-4 h-4 ${currentItem.seller.trustScore > 80 ? 'text-success-400' : 'text-warning-400'}`} />
                <span className="text-sm font-bold text-surface-200">{currentItem.seller.trustScore}/100</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-surface-300">Mô tả từ người bán:</h3>
            <div className="p-4 rounded-xl bg-surface-900 border border-surface-700">
              <p className="text-sm text-surface-300 leading-relaxed whitespace-pre-wrap">
                {currentItem.description}
              </p>
            </div>
          </div>

          {actionType === 'REJECT' && (
            <div className="p-4 rounded-xl border border-error-500/30 bg-error-500/5 space-y-3 animate-fade-in">
              <label htmlFor="reject-reason" className="text-sm font-bold text-error-400">Lý do từ chối (Gửi cho người bán)</label>
              <textarea 
                id="reject-reason"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="VD: Hình ảnh không rõ nét, nghi ngờ hàng giả, giá quá cao..."
                className="w-full h-24 p-3 rounded-lg bg-surface-900 border border-error-500/50 text-sm text-surface-200 placeholder:text-surface-600 focus:outline-none focus:ring-1 focus:ring-error-500"
              />
            </div>
          )}

          {currentItem.price < currentItem.originalPrice * 0.1 && (
            <div className="p-3 rounded-lg border border-warning-500/30 bg-warning-500/10 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-warning-500 shrink-0 mt-0.5" />
              <p className="text-xs text-warning-200 leading-relaxed">
                <strong className="text-warning-400">Cảnh báo rủi ro:</strong> Giá bán ra ({formatCurrency(currentItem.price)}) thấp hơn 90% so với giá gốc. Vui lòng kiểm tra kỹ tính chính hãng của sản phẩm.
              </p>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default function SecondhandAdminPage() {
  const [mode, setMode] = useState(() => {
    return localStorage.getItem('dealwear_secondhand_mode') || 'mock';
  });
  const [items, setItems] = useState(getInitialItems);
  const [activeTab, setActiveTab] = useState('PENDING');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ pending: 0, approved: 0, rejected: 0 });
  const [currentPage, setCurrentPage] = useState(1);
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [filterCondition, setFilterCondition] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest');
  const itemsPerPage = 6;
  
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCurrentPage(1);
  }, [activeTab, search, mode, filterCategory, filterCondition, sortBy]);
  
  const handleToggleMode = (newMode) => {
    setMode(newMode);
    localStorage.setItem('dealwear_secondhand_mode', newMode);
    globalThis.dispatchEvent(new CustomEvent('secondhand_mode_change', { detail: newMode }));
    toast.success(`Đã chuyển sang chế độ: ${newMode === 'real' ? '⚡ Thực Tế (Live BE)' : '🧪 Giả Lập (Mock)'}`);
  };

  const fetchItems = useCallback(async () => {
    if (mode === 'mock') {
      const mockData = getInitialItems();
      setItems(mockData);
      setStats(computeSecondhandStats(mockData));
      return;
    }
    setLoading(true);
    try {
      const { itemsList, statsObj } = await fetchSecondhandApiItems(activeTab);
      setItems(itemsList);
      if (statsObj) setStats(statsObj);
      setLoading(false);
    } catch (error) {
      console.error('Lỗi khi tải dữ liệu từ Backend Thực Tế:', error);
      toast.error('Không thể kết nối API Backend Thực tế. Đang hiển thị danh sách rỗng.');
      setItems([]);
      setLoading(false);
    }
  }, [mode, activeTab]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchItems();
  }, [fetchItems]);
  
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === 'dealwear_secondhand_mode' && e.newValue && e.newValue !== mode) {
        setMode(e.newValue);
      }
      if (!e.key || e.key === 'dealwear_secondhand_items:v3') {
        fetchItems();
      }
    };
    const handleItemSubmitted = () => {
      fetchItems();
    };
    globalThis.addEventListener('storage', handleStorage);
    globalThis.addEventListener('secondhand_item_submitted', handleItemSubmitted);
    return () => {
      globalThis.removeEventListener('storage', handleStorage);
      globalThis.removeEventListener('secondhand_item_submitted', handleItemSubmitted);
    };
  }, [mode, fetchItems]);
  
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [activeModalImg, setActiveModalImg] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [actionType, setActionType] = useState('NONE'); // NONE, APPROVE, REJECT

  const filteredItems = useMemo(
    () => filterAndSortSecondhandItems(items, mode, activeTab, search, filterCategory, filterCondition, sortBy),
    [items, mode, activeTab, search, filterCategory, filterCondition, sortBy]
  );

  const activeFilterCount = (filterCategory === 'ALL' ? 0 : 1) + (filterCondition === 'ALL' ? 0 : 1) + (sortBy === 'newest' ? 0 : 1);

  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleReview = useCallback((item) => {
    setCurrentItem(item);
    setActiveModalImg(item?.imageUrl || item?.imageUrls?.[0] || '');
    setActionType('NONE');
    setRejectReason('');
    setReviewModalOpen(true);
  }, []);

  const submitAction = async () => {
    if (actionType === 'REJECT' && !rejectReason.trim()) {
      toast.error('Vui lòng nhập lý do từ chối để thông báo cho người dùng.');
      return;
    }
    
    if (mode === 'mock') {
      setItems(executeMockAction(items, currentItem, actionType));
      setReviewModalOpen(false);
      toast.success(`[Mock] Đã ${actionType === 'APPROVE' ? 'duyệt' : 'từ chối'} tin đăng: ${currentItem.name}`);
      return;
    }

    try {
      await executeRealBEAction(currentItem, actionType, rejectReason);
      toast.success(`[Live BE] Đã ${actionType === 'APPROVE' ? 'duyệt' : 'từ chối'} tin đăng thành công!`);
      setReviewModalOpen(false);
      fetchItems();
    } catch (err) {
      console.error('Lỗi thao tác trên Backend Thực Tế:', err);
      toast.error(err?.message || 'Thao tác thất bại trên Backend Thực tế');
    }
  };

  const columns = useMemo(() => getSecondhandColumns(handleReview), [handleReview]);

  return (
    <div className="space-y-6 animate-fade-in">
      <SecondhandHeader mode={mode} onToggleMode={handleToggleMode} onReload={fetchItems} loading={loading} />

      <SecondhandTabs
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        mode={mode}
        items={items}
        stats={stats}
      />

      <Card padding="p-0" className="overflow-hidden border-surface-700/40">
        <div className="p-4 flex items-center justify-between border-b border-surface-700/40 bg-surface-800/30">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
            <input 
              type="text" 
              placeholder="Tìm theo tên hoặc mã đăng..." 
              aria-label="Tìm kiếm đăng ký secondhand"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm rounded-lg bg-surface-900 border border-surface-700 text-surface-200 placeholder:text-surface-500 focus:outline-none focus:border-brand-500" 
            />
          </div>
          <Button 
            variant="ghost" 
            icon={Filter} 
            onClick={() => setShowFilterPanel(!showFilterPanel)}
            className={`relative transition-all ${activeFilterCount > 0 ? 'text-brand-400 bg-brand-500/10 border border-brand-500/30' : ''}`}
          >
            <span>Bộ lọc</span>
            {activeFilterCount > 0 && (
              <span className="ml-1 px-1.5 py-0.5 bg-brand-500 text-white rounded-full text-[10px] font-black">
                {activeFilterCount}
              </span>
            )}
          </Button>
        </div>
        
        {showFilterPanel && (
          <SecondhandFilterPanel
            filterCategory={filterCategory}
            setFilterCategory={setFilterCategory}
            filterCondition={filterCondition}
            setFilterCondition={setFilterCondition}
            sortBy={sortBy}
            setSortBy={setSortBy}
            activeFilterCount={activeFilterCount}
          />
        )}
        
        <Table 
          columns={columns} 
          data={paginatedItems} 
          emptyMessage={loading ? "Đang tải dữ liệu..." : `Không có tin đăng nào ở trạng thái ${getEmptyMessage(activeTab)}.`}
        />
        <div className="px-6 py-2 border-t border-surface-700/40 bg-surface-800/20">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) => setCurrentPage(page)}
            totalItems={filteredItems.length}
            itemsPerPage={itemsPerPage}
            isDark={true}
          />
        </div>
      </Card>
      <SecondhandReviewModal
        currentItem={currentItem}
        reviewModalOpen={reviewModalOpen}
        setReviewModalOpen={setReviewModalOpen}
        actionType={actionType}
        setActionType={setActionType}
        rejectReason={rejectReason}
        setRejectReason={setRejectReason}
        onSubmitAction={submitAction}
        activeModalImg={activeModalImg}
        setActiveModalImg={setActiveModalImg}
      />
    </div>
  );
}
