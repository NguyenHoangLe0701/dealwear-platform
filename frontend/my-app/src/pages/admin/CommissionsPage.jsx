/**
 * CommissionsPage — Detailed tracking of reconciled affiliate orders and commissions.
 */
import { useState, useEffect } from 'react';
import { 
  DollarSign, ShoppingBag, Clock, CheckCircle, 
  XCircle, Filter, RefreshCcw, Activity, Search, ExternalLink, UploadCloud 
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import { formatCurrency, formatDateTime, formatNumber } from '../../utils/formatters';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import { mockCommissions } from '../../constants/dashboardData';

const mapCommissionStatus = (status) => {
  if (status === 'paid') return 'COMPLETED';
  if (status === 'pending') return 'PENDING';
  return 'CANCELLED';
};

const statusMap = {
  'PENDING': { label: 'Chờ duyệt', variant: 'warning', icon: Clock },
  'COMPLETED': { label: 'Thành công', variant: 'success', icon: CheckCircle },
  'CANCELLED': { label: 'Đã hủy', variant: 'danger', icon: XCircle },
};

export default function CommissionsPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLive, setIsLive] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [dataMode, setDataMode] = useState(() => {
    return localStorage.getItem('dealwear_commissions_mode') || 'live';
  });

  const handleModeChange = (mode) => {
    setDataMode(mode);
    localStorage.setItem('dealwear_commissions_mode', mode);
  };

  // Mock orders for demo mode
  const mockOrders = mockCommissions.map(c => ({
    id: c.id,
    orderSn: c.orderId,
    productId: c.id * 1000 + 1,
    orderValue: Math.round(c.amount / c.rate * 100),
    commission: c.amount,
    status: mapCommissionStatus(c.status),
    orderTime: `${c.date}T10:30:00`,
  }));

  const isDemo = dataMode === 'demo';
  const displayOrders = isDemo ? mockOrders : orders;

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const { data: json } = await api.get('/affiliates/products/analytics/orders');
      
      if (json.code === 1000) {
        setOrders(json.data || []);
        setIsLive(true);
      }
    } catch (err) {
      console.error('Failed to fetch commissions:', err);
      setIsLive(false);
    }
      setLoading(false);
  };

  useEffect(() => {
    const timer = setTimeout(fetchOrders, 0);
    const interval = setInterval(fetchOrders, 30000);
    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.name.toLowerCase().endsWith('.csv')) {
        toast.error('Vui lòng chọn file có định dạng .csv');
        e.target.value = null; // reset input
        return;
      }
      if (file.size > 8 * 1024 * 1024) {
        toast.error('Dung lượng file quá lớn. Vui lòng chọn file dưới 8MB');
        e.target.value = null; // reset input
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error('Vui lòng chọn file Báo cáo Đối soát Shopee (.csv) trước khi đối soát!');
      return;
    }
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const { data: json } = await api.post('/affiliates/products/analytics/orders/import', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      if (json.code === 1000) {
        toast.success(`Đã đối soát thành công ${json.data.success}/${json.data.processed} đơn hàng!`);
        setUploadModalOpen(false);
        setSelectedFile(null);
        fetchOrders(); // Tải lại dữ liệu
      } else {
        toast.error(json.message || 'Lỗi khi import báo cáo');
      }
    } catch (err) {
      console.error('Upload error:', err);
      toast.error('Không thể kết nối đến server');
    }
    setIsUploading(false);
  };

  const filteredOrders = displayOrders.filter(o => 
    o.orderSn?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.productId?.toString().includes(searchTerm)
  );

  const totalCommission = displayOrders
    .filter(o => o.status === 'COMPLETED')
    .reduce((sum, o) => sum + o.commission, 0);

  const pendingCommission = displayOrders
    .filter(o => o.status === 'PENDING')
    .reduce((sum, o) => sum + o.commission, 0);

  const columns = [
    { 
      key: 'orderSn', 
      label: 'Mã đơn Shopee', 
      render: (v) => <span className="font-mono text-brand-400 font-bold">{v}</span> 
    },
    { 
      key: 'productId', 
      label: 'Sản phẩm', 
      render: (v) => <span className="text-surface-200">ID: {v}</span> 
    },
    { 
      key: 'orderValue', 
      label: 'Giá trị đơn', 
      render: (v) => <span className="font-medium">{formatCurrency(v)}</span> 
    },
    { 
      key: 'commission', 
      label: 'Hoa hồng', 
      render: (v) => <span className="text-success-400 font-black">{formatCurrency(v)}</span> 
    },
    { 
      key: 'status', 
      label: 'Trạng thái', 
      render: (v) => {
        const config = statusMap[v] || { label: v, variant: 'ghost', icon: Activity };
        return (
          <Badge variant={config.variant} className="flex items-center gap-1 w-fit">
            <config.icon className="w-3 h-3" /> {config.label}
          </Badge>
        );
      }
    },
    { 
      key: 'orderTime', 
      label: 'Thời gian', 
      render: (v) => <span className="text-surface-500 text-xs">{formatDateTime(v)}</span> 
    },
    {
      key: 'actions',
      label: '',
      render: () => (
        <button type="button" aria-label="Xem chi tiết" className="p-1 hover:bg-surface-700 rounded-md transition-colors text-surface-400 hover:text-white">
          <ExternalLink className="w-4 h-4" />
        </button>
      )
    }
  ];

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
            <h1 className="text-2xl font-bold text-surface-100 flex items-center gap-2">
              <DollarSign className="w-7 h-7 text-success-500 shrink-0" />
              Đối soát Hoa hồng
            </h1>
            <div className="shrink-0">
              {isDemo ? (
                <Badge variant="brand">DEMO</Badge>
              ) : isLive ? (
                <Badge variant="success" className="animate-pulse flex items-center gap-1">
                  <Activity className="w-3 h-3" /> LIVE
                </Badge>
              ) : (
                <Badge variant="warning">OFFLINE</Badge>
              )}
            </div>
          </div>
          <p className="text-sm text-surface-400 break-words line-clamp-2">Theo dõi trạng thái đơn hàng và doanh thu từ Shopee Affiliate</p>
        </div>

        <div className="flex items-center gap-3 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none'] w-full pb-2 pt-1">
          <div className="flex shrink-0 items-center rounded-lg border border-surface-700/50 bg-surface-800/40 p-0.5">
            <button
              type="button"
              onClick={() => handleModeChange('live')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-200 whitespace-nowrap ${
                dataMode === 'live'
                  ? 'bg-surface-700 text-surface-100 shadow-sm'
                  : 'text-surface-400 hover:text-surface-300'
              }`}
            >
              Thực tế
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('demo')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-200 whitespace-nowrap ${
                dataMode === 'demo'
                  ? 'bg-brand-600/90 text-white shadow-sm'
                  : 'text-surface-400 hover:text-surface-300'
              }`}
            >
              Giả lập
            </button>
          </div>
          <div className="shrink-0">
            <Button 
              variant="outline" 
              icon={UploadCloud} 
              onClick={() => setUploadModalOpen(true)}
              className="border-brand-500/30 text-brand-400 hover:bg-brand-500/10 whitespace-nowrap"
            >
              Nhập đối soát (CSV)
            </Button>
          </div>
          <div className="shrink-0">
            <Button 
              variant="outline" 
              icon={RefreshCcw} 
              onClick={fetchOrders}
              loading={loading}
              className="whitespace-nowrap"
            >
              Làm mới
            </Button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card padding="p-5" className="bg-linear-to-br from-success-500/10 to-transparent border-success-500/20">
          <p className="text-xs font-bold text-success-500 uppercase tracking-widest mb-1">Đã hoàn thành</p>
          <h3 className="text-2xl font-black text-surface-100">{formatCurrency(totalCommission)}</h3>
          <p className="text-xs text-surface-500 mt-2">Hoa hồng đã được xác nhận</p>
        </Card>
        
        <Card padding="p-5" className="bg-linear-to-br from-warning-500/10 to-transparent border-warning-500/20">
          <p className="text-xs font-bold text-warning-500 uppercase tracking-widest mb-1">Chờ duyệt</p>
          <h3 className="text-2xl font-black text-surface-100">{formatCurrency(pendingCommission)}</h3>
          <p className="text-xs text-surface-500 mt-2">Đơn hàng đang trong kỳ đối soát</p>
        </Card>

        <Card padding="p-5">
          <p className="text-xs font-bold text-brand-500 uppercase tracking-widest mb-1">Tổng đơn hàng</p>
          <h3 className="text-2xl font-black text-surface-100">{formatNumber(displayOrders.length)}</h3>
          <p className="text-xs text-surface-500 mt-2">Tổng số lượt chuyển đổi ghi nhận</p>
        </Card>
      </div>

      {/* Orders Table */}
      <Card padding="p-0" className="overflow-hidden">
        <div className="p-4 border-b border-surface-700/50 flex items-center justify-between gap-4 bg-surface-800/50">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
            <Input 
              placeholder="Tìm theo mã đơn hoặc sản phẩm..." 
              className="pl-10 h-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" icon={Filter}>Bộ lọc</Button>
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="py-20 text-center">
            <ShoppingBag className="w-12 h-12 text-surface-700 mx-auto mb-3" />
            <p className="text-surface-400 font-medium">Không tìm thấy đơn hàng nào</p>
            <p className="text-surface-600 text-sm mt-1">Dữ liệu sẽ xuất hiện khi có người mua hàng từ link của bạn</p>
          </div>
        ) : (
          <Table columns={columns} data={filteredOrders} />
        )}
      </Card>

      {/* Upload File Modal */}
      <Modal
        isOpen={uploadModalOpen}
        onClose={() => !isUploading && setUploadModalOpen(false)}
        title="Tải Báo cáo Đối soát Shopee (CSV)"
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setUploadModalOpen(false)} disabled={isUploading} className="text-surface-300 hover:text-white">
              Hủy bỏ
            </Button>
            <Button 
              onClick={handleUpload} 
              disabled={isUploading} 
              className={`
                min-w-[140px] shadow-lg transition duration-300
                ${isUploading ? 'bg-surface-700 text-surface-400' : 'bg-linear-to-r from-brand-500 to-info-500 hover:from-brand-400 hover:to-info-400 text-white hover:shadow-brand-500/25'}
              `}
            >
              {isUploading ? (
                <div className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-surface-500 border-t-white rounded-full animate-spin"></span>
                  <span>Đang xử lý...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <Activity className="w-4 h-4" />
                  <span>Bắt đầu đối soát</span>
                </div>
              )}
            </Button>
          </>
        }
      >
        <div className="space-y-6">
          <div className="bg-brand-500/10 border border-brand-500/20 rounded-2xl p-4">
            <p className="text-sm text-surface-200 leading-relaxed">
              Bạn có thể tải file đối soát định dạng <code className="text-brand-400 bg-brand-500/10 px-1.5 py-0.5 rounded text-xs">.csv</code> từ hệ thống Shopee Affiliate. Hệ thống sẽ tự động quét, khớp <strong className="text-brand-400 font-semibold">Tracking ID</strong> và cập nhật trạng thái đơn hàng cũng như cộng doanh thu.
            </p>
          </div>
          
          <div className="relative group mt-2">
            <div className="absolute inset-0 bg-linear-to-r from-brand-500/20 via-info-500/20 to-brand-500/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className={`
              relative border-2 border-dashed rounded-2xl p-10 text-center transition duration-300
              ${selectedFile ? 'border-success-500/50 bg-success-500/5' : 'border-surface-600 hover:border-brand-500/50 bg-surface-800/30 hover:bg-surface-800/60'}
            `}>
              <input 
                type="file" 
                accept=".csv"
                aria-label="Chọn file CSV để tải lên"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                disabled={isUploading}
              />
              
              <div className="relative z-0 flex flex-col items-center pointer-events-none">
                <div className={`
                  w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-transform duration-300
                  ${selectedFile ? 'bg-success-500/10 text-success-500 scale-110' : 'bg-surface-700/30 text-surface-500 group-hover:scale-110 group-hover:text-brand-500'}
                `}>
                  {selectedFile ? <CheckCircle className="w-8 h-8" /> : <UploadCloud className="w-8 h-8" />}
                </div>
                
                {selectedFile ? (
                  <div className="animate-fade-in">
                    <p className="text-surface-100 font-bold text-lg mb-1">{selectedFile.name}</p>
                    <p className="text-success-500 text-sm font-medium">Sẵn sàng đối soát ({(selectedFile.size / 1024).toFixed(1)} KB)</p>
                  </div>
                ) : (
                  <div>
                    <p className="text-surface-200 font-bold text-lg mb-1 group-hover:text-brand-400 transition-colors">Kéo thả hoặc bấm để chọn file CSV</p>
                    <p className="text-surface-500 text-sm">Chỉ hỗ trợ định dạng file <span className="text-surface-400">.csv</span> (Tối đa 8MB)</p>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <div className="bg-warning-500/10 border border-warning-500/20 rounded-lg p-3 mt-4">
            <p className="text-xs text-warning-400 flex gap-2 items-start">
              <Activity className="w-4 h-4 shrink-0" />
              <span>Quá trình đối soát có thể mất vài giây tùy vào kích thước file. Vui lòng không tắt hộp thoại khi đang xử lý!</span>
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
