/**
 * CommissionsPage — Detailed tracking of reconciled affiliate orders and commissions.
 */
import { useState, useEffect } from 'react';
import { 
  DollarSign, ShoppingBag, Clock, CheckCircle, 
  XCircle, Filter, RefreshCcw, Activity, Search, ExternalLink 
} from 'lucide-react';
import { Card, Badge, Table, Button, Input } from '../../components/ui';
import { formatCurrency, formatDateTime, formatNumber } from '../../utils/formatters';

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

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';
      const res = await fetch(`${API_URL}/affiliates/products/analytics/orders`);
      const json = await res.json();
      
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

  const filteredOrders = orders.filter(o => 
    o.orderSn?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    o.productId?.toString().includes(searchTerm)
  );

  const totalCommission = orders
    .filter(o => o.status === 'COMPLETED')
    .reduce((sum, o) => sum + o.commission, 0);

  const pendingCommission = orders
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
        <button type="button" className="p-1 hover:bg-surface-700 rounded-md transition-colors text-surface-400 hover:text-white">
          <ExternalLink className="w-4 h-4" />
        </button>
      )
    }
  ];

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold text-surface-100 flex items-center gap-2">
              <DollarSign className="w-7 h-7 text-success-500" />
              Đối soát Hoa hồng
            </h1>
            {isLive ? (
              <Badge variant="success" className="animate-pulse flex items-center gap-1">
                <Activity className="w-3 h-3" /> LIVE
              </Badge>
            ) : (
              <Badge variant="warning">OFFLINE</Badge>
            )}
          </div>
          <p className="text-sm text-surface-400">Theo dõi trạng thái đơn hàng và doanh thu từ Shopee Affiliate</p>
        </div>

        <Button 
          variant="outline" 
          icon={RefreshCcw} 
          onClick={fetchOrders}
          className={loading ? 'animate-spin' : ''}
        >
          Làm mới dữ liệu
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card padding="p-5" className="bg-gradient-to-br from-success-500/10 to-transparent border-success-500/20">
          <p className="text-xs font-bold text-success-500 uppercase tracking-widest mb-1">Đã hoàn thành</p>
          <h3 className="text-2xl font-black text-surface-100">{formatCurrency(totalCommission)}</h3>
          <p className="text-xs text-surface-500 mt-2">Hoa hồng đã được xác nhận</p>
        </Card>
        
        <Card padding="p-5" className="bg-gradient-to-br from-warning-500/10 to-transparent border-warning-500/20">
          <p className="text-xs font-bold text-warning-500 uppercase tracking-widest mb-1">Chờ duyệt</p>
          <h3 className="text-2xl font-black text-surface-100">{formatCurrency(pendingCommission)}</h3>
          <p className="text-xs text-surface-500 mt-2">Đơn hàng đang trong kỳ đối soát</p>
        </Card>

        <Card padding="p-5">
          <p className="text-xs font-bold text-brand-500 uppercase tracking-widest mb-1">Tổng đơn hàng</p>
          <h3 className="text-2xl font-black text-surface-100">{formatNumber(orders.length)}</h3>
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
    </div>
  );
}
