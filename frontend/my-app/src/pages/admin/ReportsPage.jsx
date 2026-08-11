/**
 * ReportsPage — Professional analytics & reporting dashboard.
 */
import { useState, useEffect, lazy, Suspense, useCallback } from 'react';
import { 
  Download, Calendar, TrendingUp, TrendingDown,
  ArrowUpRight, FileText, 
  Table as TableIcon, FileBarChart, Filter, RefreshCcw, Activity
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Dropdown from '../../components/ui/Dropdown';
import Badge from '../../components/ui/Badge';
import {
  statsCards as mockStatsCards,
  revenueChartData as mockChartData,
  topProducts as mockTopProducts,
} from '../../constants/dashboardData';
import { formatCurrency, abbreviateNumber, formatNumber } from '../../utils/formatters';
import DateRangePickerModal from '../../components/ui/DateRangePickerModal';

const LazySparkline = lazy(() => import('recharts').then(m => {
  const { ResponsiveContainer, AreaChart, Area } = m;
  return {
    default: function SparklineInner({ card, revenueChartData }) {
      return (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={revenueChartData.slice(-6)}>
            <defs>
              <linearGradient id={`gradient-${card.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={card.id === 'commission' ? '#22c55e' : '#8b5cf6'} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={card.id === 'commission' ? '#22c55e' : '#8b5cf6'} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <Area 
              type="monotone" 
              dataKey={card.id === 'commission' ? 'commission' : 'revenue'} 
              stroke={card.id === 'commission' ? '#22c55e' : '#8b5cf6'} 
              strokeWidth={2} 
              fillOpacity={1} 
              fill={`url(#gradient-${card.id})`} 
            />
          </AreaChart>
        </ResponsiveContainer>
      );
    }
  };
}));

const LazyReportsAreaChart = lazy(() => import('recharts').then(m => {
  const { ResponsiveContainer, AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip } = m;
  return {
    default: function ReportsAreaInner({ revenueChartData, abbreviateNumber, formatCurrency }) {
      return (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={revenueChartData} margin={{ top: 20, right: 10, left: -20, bottom: 10 }}>
            <defs>
              <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="4 4" stroke="#334155" vertical={false} opacity={0.2} />
            <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} dy={15} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} tickFormatter={abbreviateNumber} dx={-10} />
            <Tooltip
              cursor={{ stroke: '#475569', strokeWidth: 1, strokeDasharray: '4 4' }}
              contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', color: '#f8fafc', fontSize: '14px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }}
              itemStyle={{ color: '#c4b5fd', fontWeight: 'bold' }}
              labelStyle={{ color: '#94a3b8', marginBottom: '8px' }}
              formatter={(v) => [formatCurrency(v), 'Doanh thu gộp']}
            />
            <Area 
              type="monotone" 
              dataKey="revenue" 
              stroke="#8b5cf6" 
              strokeWidth={3} 
              fillOpacity={1} 
              fill="url(#colorRev)" 
              activeDot={{ r: 6, strokeWidth: 3, stroke: '#0f172a', fill: '#8b5cf6' }}
              animationDuration={1500}
            />
          </AreaChart>
        </ResponsiveContainer>
      );
    }
  };
}));

const LazyReportsBarChart = lazy(() => import('recharts').then(m => {
  const { ResponsiveContainer, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, Cell } = m;
  return {
    default: function ReportsBarInner({ revenueChartData, abbreviateNumber, formatCurrency }) {
      return (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={revenueChartData} margin={{ top: 20, right: 0, left: -20, bottom: 10 }}>
            <CartesianGrid strokeDasharray="4 4" stroke="#334155" vertical={false} opacity={0.2} />
            <XAxis dataKey="month" tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} dy={15} />
            <YAxis tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} tickFormatter={abbreviateNumber} dx={-10} />
            <Tooltip
              cursor={{ fill: 'rgba(34, 197, 94, 0.05)' }}
              contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', color: '#f8fafc', fontSize: '14px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }}
              itemStyle={{ color: '#86efac', fontWeight: 'bold' }}
              labelStyle={{ color: '#94a3b8', marginBottom: '8px' }}
              formatter={(v) => [formatCurrency(v), 'Hoa hồng ước tính']}
            />
            <Bar 
              dataKey="commission" 
              radius={[6, 6, 0, 0]} 
              barSize={24}
              animationDuration={1500}
            >
              {
                revenueChartData.map((entry, index) => (
                  <Cell key={`cell-${entry.month}`} fill={index === revenueChartData.length - 1 ? '#4ade80' : '#22c55e'} />
                ))
              }
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      );
    }
  };
}));


const periods = ['7 ngày', '30 ngày', '3 tháng', '6 tháng', '1 năm'];
const categories = ['Tất cả', 'Thời trang', 'Điện tử', 'Mỹ phẩm', 'Gia dụng'];

const formatValue = (value, format) => {
  if (format === 'currency') return formatCurrency(value);
  if (format === 'percent') return `${value}%`;
  return formatNumber(value);
};

const getRankStyles = (i) => {
  if (i === 0) return 'border-amber-400/30 bg-amber-400/10 text-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.2)]';
  if (i === 1) return 'border-surface-400/30 bg-surface-400/10 text-surface-300';
  if (i === 2) return 'border-amber-700/30 bg-amber-700/10 text-amber-600';
  return 'border-surface-700 bg-surface-800 text-surface-500';
};

export default function ReportsPage() {
  const [period, setPeriod] = useState('1 năm');
  const [category, setCategory] = useState('Tất cả');
  const [dateRange, setDateRange] = useState({ type: 'days', value: 365 });
  const [isDateModalOpen, setIsDateModalOpen] = useState(false);
  
  // Initial state is 0 to distinguish from mock data
  const [liveStats, setLiveStats] = useState(mockStatsCards.map(c => ({ ...c, value: 0 })));
  const [liveTopProducts, setLiveTopProducts] = useState([]);
  const [isLive, setIsLive] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Initialize with empty 7 days data so it never falls back to mock T1-T12 data
  const defaultEmptyData = Array.from({length: 7}).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return {
      month: `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`,
      revenue: 0,
      commission: 0
    };
  });
  const [chartData, setChartData] = useState(defaultEmptyData);
  const [dataMode, setDataMode] = useState(() => {
    return localStorage.getItem('dealwear_reports_mode') || 'live';
  });

  const handleModeChange = (mode) => {
    setDataMode(mode);
    localStorage.setItem('dealwear_reports_mode', mode);
  };

  // ── Derived display data (Demo vs Live) ──
  const isDemo = dataMode === 'demo';
  const displayStats = isDemo ? mockStatsCards : liveStats;
  const displayChartData = isDemo ? mockChartData : chartData;
  const displayTopProducts = isDemo ? mockTopProducts.map(p => ({
    ...p, commission: Math.round(p.revenue * p.rate / 100)
  })) : liveTopProducts;

  const fetchReportsData = useCallback(async () => {
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';
      
      // Build query params
      let queryParams = '';
      if (dateRange.type === 'days' && dateRange.value > 0) {
        queryParams = `?days=${dateRange.value}`;
      } else if (dateRange.type === 'custom') {
        queryParams = `?startDate=${dateRange.start}&endDate=${dateRange.end}`;
      }

      // 1. Fetch KPI Stats
      const statsRes = await fetch(`${API_URL}/affiliates/products/analytics/stats${queryParams}`);
      const statsJson = await statsRes.json();
      if (statsJson.code === 1000) {
        const s = statsJson.data;
        setLiveStats(prev => prev.map(card => {
          if (card.id === 'clicks') return { ...card, value: s.totalClicks, change: Math.abs(s.clicksChange ?? 0), changeType: (s.clicksChange ?? 0) >= 0 ? 'increase' : 'decrease' };
          if (card.id === 'commission') return { ...card, value: s.totalCommission, change: Math.abs(s.commissionChange ?? 0), changeType: (s.commissionChange ?? 0) >= 0 ? 'increase' : 'decrease' };
          if (card.id === 'epc') return { ...card, value: s.epc, change: Math.abs(s.epcChange ?? 0), changeType: (s.epcChange ?? 0) >= 0 ? 'increase' : 'decrease' };
          if (card.id === 'conversion') return { ...card, value: s.conversionRate ?? 0, change: Math.abs(s.conversionChange ?? 0), changeType: (s.conversionChange ?? 0) >= 0 ? 'increase' : 'decrease' };
          return card;
        }));
        setIsLive(true);
      }

      // 2. Fetch Top Products
      const topRes = await fetch(`${API_URL}/affiliates/products/analytics/top-clicked`);
      const topJson = await topRes.json();
      if (topJson.code === 1000 && topJson.data) {
        if (topJson.data.length > 0) {
          setLiveTopProducts(topJson.data.map((item) => {
            const clicks = Number.parseInt(item.clicks, 10) || 0;
            const commissionRate = item.commission ?? 15;
            const price = item.price ? Number.parseFloat(item.price) : 0;
            const revenue = clicks * price;
            const epc = clicks > 0 ? Math.round(revenue * commissionRate / 100 / clicks) : 0;
            return {
              id: item.productid,
              name: item.name || `Sản phẩm #${item.productid}`,
              category: item.category || 'Chưa phân loại',
              clicks,
              revenue,
              commission: Math.round(revenue * commissionRate / 100),
              epc,
              rate: commissionRate,
            };
          }));
        } else {
          setLiveTopProducts([]);
        }
      }

      // 3. Fetch Chart Data
      const chartRes = await fetch(`${API_URL}/affiliates/products/analytics/revenue-chart${queryParams}`);
      const chartJson = await chartRes.json();
      if (chartJson.code === 1000 && chartJson.data) {
        const revList = chartJson.data.revenue || [];
        if (revList.length > 0) {
          const formattedChartData = revList.map(item => ({
            month: item.date.split('-').reverse().slice(0, 2).join('/'), // Converts YYYY-MM-DD to DD/MM
            revenue: Number(item.revenue),
            commission: Number(item.commission)
          }));
          setChartData(formattedChartData);
        } else {
          // Fill with zero data for last 7 days if empty
          const emptyData = Array.from({length: 7}).map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (6 - i));
            return {
              month: `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`,
              revenue: 0,
              commission: 0
            };
          });
          setChartData(emptyData);
        }
      }
    } catch (err) {
      console.error('Failed to fetch reports data:', err);
      setIsLive(false);
    }
  }, [dateRange]);

  const handleManualRefresh = useCallback(async () => {
    setLoading(true);
    await fetchReportsData();
    setLoading(false);
  }, [fetchReportsData]);

  useEffect(() => {
    const timer = setTimeout(fetchReportsData, 0);
    const interval = setInterval(fetchReportsData, 30000);
    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [fetchReportsData]);

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* Header with Export Options */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
            <h1 className="text-2xl font-bold text-surface-100 flex items-center gap-2">
              <FileBarChart className="w-7 h-7 text-brand-500 shrink-0" />
              Phân Tích & Báo Cáo
            </h1>
            <div className="shrink-0">
              {isDemo ? (
                <Badge variant="brand">DEMO</Badge>
              ) : isLive ? (
                <Badge variant="success" className="animate-pulse flex items-center gap-1">
                  <Activity className="w-3 h-3" /> LIVE DATA
                </Badge>
              ) : (
                <Badge variant="warning">OFFLINE</Badge>
              )}
            </div>
          </div>
          <p className="text-sm text-surface-400 break-words line-clamp-2">Dữ liệu được cập nhật trực tiếp từ Affiliate Engine</p>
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
              icon={RefreshCcw} 
              onClick={handleManualRefresh} 
              loading={loading}
            >
              Làm mới
            </Button>
          </div>
          <div className="shrink-0">
            <Dropdown
            trigger={
              <Button variant="primary" icon={Download} size="md">
                Xuất Báo Cáo
              </Button>
            }
          >
            {(close) => (
              <>
                <div className="px-4 py-2 text-xs font-bold text-surface-500 uppercase tracking-wider">Chọn định dạng</div>
                <Dropdown.Item icon={FileText} onClick={close}>Xuất file PDF (.pdf)</Dropdown.Item>
                <Dropdown.Item icon={TableIcon} onClick={close}>Xuất file Excel (.xlsx)</Dropdown.Item>
                <Dropdown.Item icon={Download} onClick={close}>Xuất file CSV (.csv)</Dropdown.Item>
                <Dropdown.Separator />
                <Dropdown.Item icon={Calendar} onClick={close}>Lịch sử xuất báo cáo</Dropdown.Item>
              </>
            )}
          </Dropdown>
          </div>
        </div>
      </div>

      {/* KPI Stats Cards with mini Sparklines */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {displayStats.map((card) => (
          <Card key={card.id} padding="p-5" className="relative overflow-hidden group">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-xs font-medium text-surface-400 uppercase tracking-wider mb-1">{card.label}</p>
                <h3 className="text-2xl font-bold text-surface-500 group-hover:text-surface-100 transition-colors">
                  {formatValue(card.value, card.format)}
                </h3>
              </div>
              <div
                className={`flex items-center gap-1 text-xs font-bold ${
                  card.changeType === 'increase'
                    ? 'text-success-500'
                    : 'text-danger-500'
                }`}
              >
                {card.changeType === 'increase' ? (
                  <TrendingUp className="w-3.5 h-3.5" />
                ) : (
                  <TrendingDown className="w-3.5 h-3.5" />
                )}
                {card.change}%
              </div>
            </div>
            
            {/* Simple sparkline simulation using AreaChart */}
            <div className="h-10 -mx-5 -mb-5 opacity-40 group-hover:opacity-100 transition-opacity">
              <Suspense fallback={<div className="h-full w-full bg-surface-700/20" />}>
                <LazySparkline card={card} revenueChartData={displayChartData} />
              </Suspense>
            </div>
          </Card>
        ))}
      </div>

      {/* Filters Bar */}
      <Card padding="p-3" className="flex flex-col sm:flex-row items-center gap-4 relative z-20">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-surface-700/30 rounded-lg overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none'] w-full sm:w-auto">
          <Calendar 
            className={`w-4 h-4 shrink-0 cursor-pointer transition-colors ${
              dateRange.type === 'custom' ? 'text-brand-500' : 'text-brand-400 hover:text-brand-300'
            }`} 
            onClick={() => setIsDateModalOpen(true)}
            title="Tùy chỉnh ngày..."
          />
          <div className="flex items-center gap-1">
            {periods.map((p) => {
              const daysMap = { '7 ngày': 7, '30 ngày': 30, '3 tháng': 90, '6 tháng': 180, '1 năm': 365 };
              return (
                <button type="button"
                  key={p}
                  onClick={() => {
                    setPeriod(p);
                    setDateRange({ type: 'days', value: daysMap[p] });
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition ${
                    period === p
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'text-surface-400 hover:text-surface-200 hover:bg-surface-600/50'
                  }`}
                >
                  {p}
                </button>
              );
            })}
          </div>
        </div>
        
        <div className="h-6 w-px bg-surface-700 hidden sm:block" />
        
        <Dropdown
          trigger={
            <div className="flex items-center gap-2 px-3 py-2 bg-surface-700/30 hover:bg-surface-700/50 rounded-lg w-full sm:w-auto cursor-pointer transition-colors border border-surface-700/50">
              <Filter className="w-4 h-4 text-brand-400" />
              <span className="text-xs font-medium text-surface-200 min-w-[80px] text-left">{category}</span>
            </div>
          }
        >
          {(close) => (
            <>
              <div className="px-4 py-2 text-xs font-bold text-surface-500 uppercase tracking-wider">Danh mục ngành hàng</div>
              {categories.map(c => (
                <Dropdown.Item 
                  key={c} 
                  onClick={() => { setCategory(c); close(); }}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className={category === c ? "text-brand-400 font-bold" : ""}>{c}</span>
                    {category === c && <span className="text-brand-400 text-xs">✓</span>}
                  </div>
                </Dropdown.Item>
              ))}
            </>
          )}
        </Dropdown>
        
        <div className="ml-auto text-xs text-surface-500 italic hidden lg:block">
          Dữ liệu cập nhật lúc: {new Date().toLocaleTimeString()}
        </div>
      </Card>

      {/* Main Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Large Revenue Area Chart */}
        <Card padding="p-6" className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-surface-100">Doanh Thu & Tăng Trưởng</h2>
              <p className="text-xs text-surface-500">Biến động doanh thu gộp theo thời gian</p>
            </div>
            <div className="flex items-center gap-2 text-success-400 text-sm font-bold">
              <TrendingUp className="w-4 h-4" />
              {isDemo ? '+12.5%' : (displayChartData.length >= 2 ? (() => {
                const last = displayChartData.at(-1)?.revenue ?? 0;
                const prev = displayChartData.at(-2)?.revenue ?? 0;
                const pct = prev > 0 ? ((last - prev) / prev * 100).toFixed(1) : '0.0';
                return `${Number(pct) >= 0 ? '+' : ''}${pct}%`;
              })() : '0.0%')}
            </div>
          </div>
          <div className="h-[350px] w-full">
            <Suspense fallback={<div className="h-full w-full flex items-center justify-center text-surface-500">Đang tải biểu đồ...</div>}>
              <LazyReportsAreaChart revenueChartData={displayChartData} abbreviateNumber={abbreviateNumber} formatCurrency={formatCurrency} />
            </Suspense>
          </div>
        </Card>

        {/* Vertical Bar Chart for Commissions */}
        <Card padding="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-surface-100">Hoa Hồng Thực Nhận</h2>
              <p className="text-xs text-surface-500">Thanh toán dự kiến mỗi tháng</p>
            </div>
          </div>
          <div className="h-[350px] w-full">
            <Suspense fallback={<div className="h-full w-full flex items-center justify-center text-surface-500">Đang tải biểu đồ...</div>}>
              <LazyReportsBarChart revenueChartData={displayChartData} abbreviateNumber={abbreviateNumber} formatCurrency={formatCurrency} />
            </Suspense>
          </div>
        </Card>
      </div>

      {/* Detailed Performance Table */}
      <Card padding="p-0" className="overflow-hidden">
        <div className="p-6 border-b border-surface-700/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-brand-500/10 rounded-lg">
              <TrendingUp className="w-5 h-5 text-brand-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-surface-100">Hiệu Suất Từng Sản Phẩm</h2>
              <p className="text-xs text-surface-500">Phân tích các sản phẩm mang lại lượt click cao nhất</p>
            </div>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          {displayTopProducts.length === 0 ? (
            <div className="py-20 text-center">
              <Activity className="w-12 h-12 text-surface-600 mx-auto mb-3 animate-pulse" />
              <p className="text-surface-400 font-medium">Chưa có dữ liệu Click thực tế</p>
              <p className="text-surface-500 text-sm mt-1">Hãy ra trang ngoài và click vào nút "Mua ngay" để thấy sự thay đổi</p>
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-surface-700/20">
                  <th className="px-6 py-4 text-xs font-bold text-surface-400 uppercase tracking-wider">Hạng</th>
                  <th className="px-6 py-4 text-xs font-bold text-surface-400 uppercase tracking-wider">Thông tin Sản phẩm</th>
                  <th className="px-6 py-4 text-xs font-bold text-surface-400 uppercase tracking-wider">Lượt Click</th>
                  <th className="px-6 py-4 text-xs font-bold text-surface-400 uppercase tracking-wider">Doanh Thu</th>
                  <th className="px-6 py-4 text-xs font-bold text-surface-400 uppercase tracking-wider">EPC (Ước tính)</th>
                  <th className="px-6 py-4 text-xs font-bold text-surface-400 uppercase tracking-wider text-right">Hoa Hồng</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-700/40">
                {displayTopProducts.map((p, i) => (
                  <tr key={p.id} className="hover:bg-brand-500/5 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-black border-2 ${getRankStyles(i)}`}>
                        {i + 1}
                      </div>
                    </td>
                    <td className="px-6 py-4 min-w-[250px]">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-surface-700 shrink-0 flex items-center justify-center overflow-hidden">
                          <div className="w-full h-full bg-linear-to-br from-brand-600/30 to-brand-400/10 flex items-center justify-center text-brand-400 font-bold">
                            {p.name.charAt(0)}
                          </div>
                        </div>
                        <div>
                          <p className="font-bold text-surface-200 group-hover:text-brand-400 transition-colors">{p.name}</p>
                          <p className="text-xs text-surface-500">{p.category}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-surface-300 font-medium">{formatNumber(p.clicks)}</span>
                        <ArrowUpRight className="w-3 h-3 text-success-500" />
                      </div>
                    </td>
                    <td className="px-6 py-4 text-surface-200 font-medium">
                      {formatCurrency(p.revenue)}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-brand-400 font-bold">{formatCurrency(p.epc)}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="text-success-400 font-black text-lg">
                        {formatCurrency(p.commission)}
                      </div>
                      <div className="text-[10px] text-surface-500 font-bold uppercase tracking-tighter">
                        Rate: {p.rate}%
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      <DateRangePickerModal 
        isOpen={isDateModalOpen}
        onClose={() => setIsDateModalOpen(false)}
        onApply={(range) => {
          setDateRange(range);
          setPeriod('custom');
        }}
        currentRange={dateRange}
      />
    </div>
  );
}
