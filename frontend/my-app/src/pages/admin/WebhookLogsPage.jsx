import { useState, useEffect } from 'react';
import { Search, RefreshCw, AlertCircle, CheckCircle, Database } from 'lucide-react';
import Card from '../../components/ui/Card';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import api from '../../services/api';

export default function WebhookLogsPage() {
  const [syncOrderSn, setSyncOrderSn] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [logsData, setLogsData] = useState([]);
  const page = 0;
  const size = 10;

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const response = await api.get('/webhook-logs', { params: { page, size } });
      if (response.data?.code === 1000) {
        setLogsData(response.data.data.data);
      }
    } catch (error) {
      console.error('Error fetching logs:', error);
    }
      setLoading(false);
  };

  useEffect(() => {
    const timer = setTimeout(fetchLogs, 0);
    return () => clearTimeout(timer);
  }, [page, size]);

  const handleManualSync = async () => {
    if (!syncOrderSn) return alert('Vui lòng nhập mã đơn hàng');
    setIsSyncing(true);
    
    try {
      const response = await api.post('/webhook-logs/sync', { orderSn: syncOrderSn });
      if (response.data?.code === 1000) {
        alert(response.data.data);
        setSyncOrderSn('');
        fetchLogs(); // Reload list
      }
    } catch (error) {
      alert('Đồng bộ thất bại: ' + (error.response?.data?.message || error.message));
    }
      setIsSyncing(false);
  };

  const columns = [
    { key: 'orderSn', label: 'Mã đơn Shopee', render: (v) => <span className="font-mono font-medium text-surface-200">{v}</span> },
    { 
      key: 'eventType', 
      label: 'Sự kiện', 
      render: (v) => {
        let variant = 'info';
        if (v.includes('CANCEL')) variant = 'danger';
        if (v.includes('COMPLETED') || v === 'MANUAL_SYNC') variant = 'success';
        return <Badge variant={variant}>{v.replace('ORDER_', '')}</Badge>;
      } 
    },
    { 
      key: 'processStatus', 
      label: 'Trạng thái xử lý', 
      render: (v, row) => (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            {v === 'SUCCESS' ? <CheckCircle className="w-4 h-4 text-success-500" /> : <AlertCircle className="w-4 h-4 text-error-500" />}
            <span className={`font-medium ${v === 'SUCCESS' ? 'text-success-500' : 'text-error-500'}`}>{v}</span>
          </div>
          {row.errorMessage && <span className="text-xs text-error-400 mt-1">{row.errorMessage}</span>}
        </div>
      ) 
    },
    { key: 'receivedAt', label: 'Thời gian nhận', cellClassName: 'text-surface-400 text-sm' },
    { 
      key: 'actions', 
      label: '', 
      className: 'text-right',
      cellClassName: 'text-right',
      render: (_, row) => (
        row.processStatus === 'FAILED' ? (
          <Button variant="ghost" size="sm" icon={RefreshCw} onClick={() => {
            setSyncOrderSn(row.orderSn);
            alert('Đã tải mã đơn lên ô đồng bộ');
          }}>Thử lại</Button>
        ) : null
      ) 
    }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-100 flex items-center gap-2">
            <Database className="w-6 h-6 text-brand-500" />
            Log Đồng bộ Shopee
          </h1>
          <p className="text-sm text-surface-400 mt-1">Quản lý Webhook và ép đồng bộ các đơn hàng rớt trạng thái từ hệ thống Shopee Affiliate.</p>
        </div>
        <Button 
          variant="outline" 
          icon={RefreshCw} 
          onClick={fetchLogs} 
          loading={loading}
          className="border-surface-700 hover:bg-surface-800 text-surface-300"
        >
          Làm mới
        </Button>
      </div>

      <Card className="bg-linear-to-r from-brand-900/20 to-surface-800/50 border-brand-500/20 shadow-[0_0_15px_rgba(239,68,68,0.05)]">
        <div className="flex flex-col sm:flex-row items-end gap-4 p-2">
          <div className="flex-1 w-full">
            <label htmlFor="manual-sync-input" className="text-sm font-medium text-surface-300 mb-2 block">Đồng bộ đơn hàng thủ công (Manual Sync)</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
              <input 
                id="manual-sync-input"
                type="text" 
                value={syncOrderSn} 
                onChange={(e) => setSyncOrderSn(e.target.value)} 
                placeholder="Ví dụ: 260502A1B2C3D..." 
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg bg-surface-900 border border-surface-700 text-surface-200 placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition" 
              />
            </div>
          </div>
          <Button 
            icon={RefreshCw} 
            onClick={handleManualSync} 
            loading={isSyncing}
            className="w-full sm:w-auto px-6 shadow-brand-500/20 hover:shadow-brand-500/40"
          >
            Ép đồng bộ ngay
          </Button>
        </div>
      </Card>

      <Card padding="p-0" className="overflow-hidden">
        <Table 
          columns={columns} 
          data={logsData} 
          emptyMessage={loading ? "Đang tải dữ liệu log..." : "Không có lịch sử webhook nào."} 
        />
        
        {/* Pagination Skeleton */}
        <div className="px-4 py-4 border-t border-surface-700/40 flex items-center justify-between bg-surface-800/20">
          <span className="text-sm text-surface-500">Hiển thị {logsData.length} kết quả</span>
        </div>
      </Card>
    </div>
  );
}
