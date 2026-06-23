import { useState, useEffect, useCallback } from 'react';
import { 
  ShoppingBag, 
  RefreshCw, 
  ExternalLink, 
  Zap, 
  TrendingUp,
  Terminal,
  Copy,
  Clock,
  History,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Card, Badge, Table, Button } from '../../components/ui';
import shopeeService from '../../services/shopeeService';

export default function ShopeeDealsPage() {
  const [isScanning, setIsScanning] = useState(false);
  const [logs, setLogs] = useState([{ id: 'init', time: new Date().toLocaleTimeString(), msg: 'Hệ thống đã sẵn sàng.' }]);
  const [deals, setDeals] = useState([]);
  const [lastScan, setLastScan] = useState('Chưa có dữ liệu');

  const fetchDeals = useCallback(async () => {
    try {
      const data = await shopeeService.getLatestDeals();
      if (data && data.length > 0) {
        setDeals(data);
        setLastScan(new Date().toLocaleTimeString());
      }
    } catch (error) {
      console.error('Failed to fetch deals:', error);
    }
  }, []);

  // Load deals on component mount
  useEffect(() => {
    let isMounted = true;
    
    const loadData = async () => {
      await fetchDeals();
    };
    
    loadData();
    
    // Tự động làm mới bảng mỗi 30s để đồng bộ với Scheduler ở Backend
    const interval = setInterval(() => {
      if (isMounted) fetchDeals();
    }, 30000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [fetchDeals]);

  const addLog = (msg) => {
    const id = Date.now().toString() + globalThis.crypto.getRandomValues(new Uint32Array(1))[0].toString(36);
    setLogs(prev => [{ id, time: new Date().toLocaleTimeString(), msg }, ...prev].slice(0, 10));
  };

  const handleManualScan = async () => {
    setIsScanning(true);
    addLog('Bắt đầu quét thủ công theo yêu cầu...');
    
    try {
      await shopeeService.scanDeals();
      addLog('Đã gửi lệnh quét tới máy chủ. Đang chờ xử lý...');
      
      // Chờ một chút để backend bóc tách xong rồi fetch lại
      setTimeout(async () => {
        await fetchDeals();
        addLog('Cập nhật dữ liệu thành công!');
        setIsScanning(false);
      }, 3000);

    } catch (error) {
      console.error('Crawler API connection error:', error);
      addLog('Lỗi kết nối API Crawler.');
      setIsScanning(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    addLog(`Đã copy link: ${text.substring(0, 30)}...`);
  };

  const dealColumns = [
    { 
      key: 'title', 
      label: 'Sản phẩm', 
      render: (v) => <span className="font-medium text-surface-100 line-clamp-1" title={v}>{v}</span> 
    },
    { 
      key: 'price', 
      label: 'Giá Flash Sale', 
      render: (v) => <span className="text-brand-400 font-bold">{v}</span> 
    },
    { 
      key: 'discountPercentage', 
      label: 'Giảm giá', 
      render: (v) => <Badge variant="danger" className="font-black">-{v}</Badge> 
    },
    { 
      key: 'actions', 
      label: 'Thao tác', 
      render: (_, item) => (
        <div className="flex items-center gap-2">
          <button type="button" 
            onClick={() => copyToClipboard(item.link)}
            className="p-1.5 rounded-lg bg-surface-700 hover:bg-surface-600 text-surface-300 transition-colors" 
            title="Copy Link Affiliate"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <a 
            href={item.link} 
            target="_blank" 
            rel="noopener noreferrer"
            className="p-1.5 rounded-lg bg-brand-500/10 hover:bg-brand-500/20 text-brand-400 transition-colors" 
            title="Xem trên Shopee"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in pb-10 max-w-[1600px] mx-auto">
      
      {/* Top Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-3">
            <ShoppingBag className="w-8 h-8 text-brand-500" />
            SHOPEE HUNTER
          </h1>
          <div className="flex items-center gap-4 text-sm text-surface-400">
            <span className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-success-500 animate-pulse" />
              Bot Status: <span className="text-success-400 font-bold">ONLINE</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4" />
              Cập nhật lần cuối: <span className="text-surface-200">{lastScan}</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-surface-800/50 p-2 rounded-2xl border border-surface-700/50">
           <div className="hidden sm:block px-4">
              <p className="text-[10px] uppercase font-black text-surface-500 tracking-widest">Chiến dịch hiện tại</p>
              <p className="text-sm font-bold text-surface-200">Shopee Flash Sale</p>
           </div>
           <Button 
            variant="primary" 
            size="lg" 
            icon={isScanning ? RefreshCw : Zap}
            onClick={handleManualScan}
            disabled={isScanning}
            className={`px-8 rounded-xl shadow-xl shadow-brand-500/20 ${isScanning ? 'animate-spin-slow' : ''}`}
          >
            {isScanning ? 'Đang truy vấn API...' : 'QUÉT DEAL NGAY'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        
        {/* Left Stats Column */}
        <div className="xl:col-span-1 space-y-6">
            <Card padding="p-5" className="bg-gradient-to-br from-surface-800 to-surface-850 border-brand-500/10">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-sm font-bold text-surface-400 flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-brand-400" />
                        HIỆU SUẤT BOT
                    </h3>
                    <Badge variant="brand">API Mode</Badge>
                </div>
                <div className="space-y-4">
                    <div>
                        <div className="flex justify-between text-xs mb-1.5">
                            <span className="text-surface-500">Bóc tách (API Success)</span>
                            <span className="text-brand-400 font-bold">100%</span>
                        </div>
                        <div className="h-1.5 w-full bg-surface-700 rounded-full overflow-hidden">
                            <div className="h-full bg-brand-500 rounded-full" style={{ width: '100%' }} />
                        </div>
                    </div>
                    <div>
                        <div className="flex justify-between text-xs mb-1.5">
                            <span className="text-surface-500">Tiết kiệm AI Quota</span>
                            <span className="text-success-400 font-bold">Tối đa</span>
                        </div>
                        <div className="h-1.5 w-full bg-surface-700 rounded-full overflow-hidden">
                            <div className="h-full bg-success-500 rounded-full" style={{ width: '100%' }} />
                        </div>
                    </div>
                </div>
            </Card>

            <Card padding="p-0" className="overflow-hidden bg-black/20 border-surface-700/50">
                <div className="px-4 py-3 bg-surface-800 flex items-center justify-between border-b border-surface-700/50">
                    <span className="text-[10px] font-black text-surface-400 flex items-center gap-2">
                        <Terminal className="w-3 h-3" />
                        LIVE ACTIVITY LOG
                    </span>
                    <div className="flex gap-1">
                        <div className="w-2 h-2 rounded-full bg-danger-500/50" />
                        <div className="w-2 h-2 rounded-full bg-warning-500/50" />
                        <div className="w-2 h-2 rounded-full bg-success-500/50" />
                    </div>
                </div>
                <div className="p-4 font-mono text-[11px] space-y-2 h-[220px] overflow-y-auto custom-scrollbar">
                    {logs.map((log, idx) => (
                        <div key={log.id} className="flex gap-2">
                            <span className="text-surface-600">[{log.time}]</span>
                            <span className={idx === 0 ? 'text-brand-400' : 'text-surface-400'}>
                                {idx === 0 ? '> ' : ''}{log.msg}
                            </span>
                        </div>
                    ))}
                </div>
            </Card>
        </div>

        {/* Right Content Area */}
        <div className="xl:col-span-3 space-y-6">
            <Card padding="p-0">
                <div className="px-6 py-5 border-b border-surface-700/50 flex items-center justify-between bg-surface-800/30">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
                            <History className="w-5 h-5 text-orange-500" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-white">Kết quả quét thực tế</h2>
                            <p className="text-xs text-surface-500">Dữ liệu lấy trực tiếp từ Shopee API theo thời gian thực.</p>
                        </div>
                    </div>
                    <Badge variant="success" dot>Live Sync</Badge>
                </div>
                
                <div className="p-2 min-h-[400px]">
                    {deals.length > 0 ? (
                      <Table 
                          columns={dealColumns} 
                          data={deals} 
                          className="border-none"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center py-20 text-surface-500">
                        <AlertCircle className="w-10 h-10 mb-2 opacity-20" />
                        <p>Chưa có dữ liệu. Hãy bấm "Quét Deal Ngay" để bắt đầu.</p>
                      </div>
                    )}
                </div>

                <div className="px-6 py-4 bg-surface-800/20 border-t border-surface-700/50 flex justify-center">
                    <p className="text-[10px] text-surface-600 uppercase tracking-widest font-bold">
                        Hệ thống tự động đồng bộ mỗi 30 giây
                    </p>
                </div>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-start gap-4 p-4 rounded-2xl bg-surface-800/40 border border-surface-700/50">
                    <div className="w-10 h-10 rounded-full bg-brand-500/10 flex items-center justify-center flex-shrink-0">
                        <CheckCircle2 className="w-5 h-5 text-brand-400" />
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-surface-200">Affiliate Link Ready</h4>
                        <p className="text-xs text-surface-500 leading-relaxed">Mọi sản phẩm được quét ra đều đã được gắn mã Affiliate của bạn.</p>
                    </div>
                </div>
                <div className="flex items-start gap-4 p-4 rounded-2xl bg-surface-800/40 border border-surface-700/50">
                    <div className="w-10 h-10 rounded-full bg-success-500/10 flex items-center justify-center flex-shrink-0">
                        <Zap className="w-5 h-5 text-success-400" />
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-surface-200">Tự động đẩy Push</h4>
                        <p className="text-xs text-surface-500 leading-relaxed">Hệ thống sẽ tự động gửi thông báo tới người dùng khi có kèo mới.</p>
                    </div>
                </div>
            </div>
        </div>

      </div>
    </div>
  );
}
