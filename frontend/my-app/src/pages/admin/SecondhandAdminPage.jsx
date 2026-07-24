import { useState, useEffect } from 'react';
import {
  Search, Filter, Image as ImageIcon, Recycle,
  Check, X, AlertTriangle, Eye, ShieldCheck, Clock, CheckCircle2, XCircle
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Table from '../../components/ui/Table';
import { formatCurrency } from '../../utils/formatters';

const MOCK_SECONDHAND_ITEMS = [
  {
    id: 'SH-1001',
    name: 'Áo Hoodie Essentials Fear of God Cũ',
    seller: { name: 'Trần Văn A', email: 'vana@gmail.com', trustScore: 85 },
    category: 'Thời trang',
    condition: '95',
    price: 850000,
    originalPrice: 2500000,
    imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=400&q=80',
    description: 'Áo mình mặc được 3 lần, còn tag cổ. Cần pass lại do chật. Đảm bảo real bao check auth.',
    status: 'PENDING',
    submittedAt: '02/05/2026 10:15',
  },
  {
    id: 'SH-1002',
    name: 'Giày Nike Air Force 1 Trắng Size 42',
    seller: { name: 'Bùi Thị B', email: 'thib@gmail.com', trustScore: 92 },
    category: 'Giày dép',
    condition: '90',
    price: 600000,
    originalPrice: 2200000,
    imageUrl: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=400&q=80',
    description: 'Giày đi hơi mòn gót nhẹ, đã vệ sinh sạch sẽ ở Extrim. Fix nhẹ cho ai lấy nhanh.',
    status: 'PENDING',
    submittedAt: '02/05/2026 09:30',
  },
  {
    id: 'SH-1003',
    name: 'Túi xách Gucci Marmont Auth 100%',
    seller: { name: 'Lê Hoàng C', email: 'hoangc@gmail.com', trustScore: 40 },
    category: 'Túi xách',
    condition: '99',
    price: 1500000,
    originalPrice: 45000000,
    imageUrl: 'https://images.unsplash.com/photo-1584916201218-f4242ceb4809?auto=format&fit=crop&w=400&q=80',
    description: 'Túi như mới, hàng like auth 1:1 siêu cấp.',
    status: 'PENDING',
    submittedAt: '02/05/2026 08:45',
  },
  {
    id: 'SH-0999',
    name: 'Áo khoác The North Face',
    seller: { name: 'Đặng D', email: 'dangd@gmail.com', trustScore: 98 },
    category: 'Thời trang',
    condition: '85',
    price: 450000,
    originalPrice: 1200000,
    imageUrl: 'https://images.unsplash.com/photo-1551028719-0c122811a528?auto=format&fit=crop&w=400&q=80',
    description: 'Áo chống nước tốt, hơi sờn tay áo trái.',
    status: 'APPROVED',
    submittedAt: '01/05/2026 14:20',
  },
];

const STORAGE_KEY = 'dealwear_secondhand_items:v1';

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

export default function SecondhandAdminPage() {
  const [items, setItems] = useState(getInitialItems);
  const [activeTab, setActiveTab] = useState('PENDING');
  const [search, setSearch] = useState('');
  
  useEffect(() => {
    const handleStorage = () => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) setItems(JSON.parse(stored));
      } catch (error) { console.error(error); }
    };
    globalThis.addEventListener('storage', handleStorage);
    return () => globalThis.removeEventListener('storage', handleStorage);
  }, []);
  
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [actionType, setActionType] = useState('NONE'); // NONE, APPROVE, REJECT

  const filteredItems = (() => {
    return items.filter(item => 
      item.status === activeTab &&
      (item.name?.toLowerCase().includes(search.toLowerCase()) || 
       item.id?.toLowerCase().includes(search.toLowerCase()))
    );
  })();

  const handleReview = (item) => {
    setCurrentItem(item);
    setActionType('NONE');
    setRejectReason('');
    setReviewModalOpen(true);
  };

  const submitAction = () => {
    if (actionType === 'REJECT' && !rejectReason.trim()) {
      alert('Vui lòng nhập lý do từ chối để thông báo cho người dùng.');
      return;
    }
    
    // Update state and localStorage
    const updatedItems = items.map(p => {
      if (p.id !== currentItem.id) return p;
      const newStatus = actionType === 'APPROVE' ? 'APPROVED' : 'REJECTED';
      return { ...p, status: newStatus };
    });
    
    setItems(updatedItems);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedItems));
    globalThis.dispatchEvent(new Event('storage'));
    
    setReviewModalOpen(false);
    alert(`Đã ${actionType === 'APPROVE' ? 'duyệt' : 'từ chối'} tin đăng: ${currentItem.name}`);
  };

  const columns = [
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

  return (
    <div className="space-y-6 animate-fade-in">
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
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-4 border-b border-surface-700/50">
        {[
          { id: 'PENDING', label: 'Chờ duyệt', icon: Clock, count: items.filter(i => i.status === 'PENDING').length, color: 'text-warning-500' },
          { id: 'APPROVED', label: 'Đang hoạt động', icon: CheckCircle2, count: items.filter(i => i.status === 'APPROVED').length, color: 'text-success-500' },
          { id: 'REJECTED', label: 'Đã từ chối', icon: XCircle, count: items.filter(i => i.status === 'REJECTED').length, color: 'text-error-500' }
        ].map(tab => (
          <button type="button"
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`
              flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition
              ${activeTab === tab.id 
                ? `border-brand-500 text-surface-100` 
                : `border-transparent text-surface-400 hover:text-surface-200 hover:border-surface-600`}
            `}
          >
            <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? tab.color : ''}`} />
            {tab.label}
            <span className={`
              px-2 py-0.5 rounded-full text-xs
              ${activeTab === tab.id ? 'bg-surface-700 text-white' : 'bg-surface-800 text-surface-500'}
            `}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      <Card padding="p-0" className="overflow-hidden border-surface-700/40">
        <div className="p-4 flex items-center justify-between border-b border-surface-700/40 bg-surface-800/30">
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
            <input 
              type="text" 
              placeholder="Tìm theo tên hoặc mã đăng..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm rounded-lg bg-surface-900 border border-surface-700 text-surface-200 placeholder:text-surface-500 focus:outline-none focus:border-brand-500" 
            />
          </div>
          <Button variant="ghost" icon={Filter}>Bộ lọc</Button>
        </div>
        
        <Table 
          columns={columns} 
          data={filteredItems} 
          emptyMessage={`Không có tin đăng nào ở trạng thái ${getEmptyMessage(activeTab)}.`}
        />
      </Card>

      {/* MODAL KIỂM DUYỆT */}
      {currentItem && (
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
                        onClick={submitAction}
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
                <img loading="lazy" src={currentItem.imageUrl} alt={currentItem.name} className="w-full h-full object-contain" />
              </div>
              <div className="flex gap-2">
                {[1, 2, 3].map(i => (
                  <div key={i} className="w-16 h-16 rounded-lg bg-surface-800 border border-surface-700 flex items-center justify-center opacity-50 cursor-not-allowed">
                    <ImageIcon className="w-4 h-4 text-surface-500" />
                  </div>
                ))}
              </div>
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
      )}
    </div>
  );
}
