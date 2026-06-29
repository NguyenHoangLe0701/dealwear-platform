/**
 * DashboardPage — Admin overview with stats, charts, tables.
 * Logic updated: DealWear is a Pro Affiliate platform, tracking Clicks, EPC, Campaigns.
 */
import { useState, useEffect, useCallback } from 'react';
import { 
  TrendingUp, TrendingDown, ArrowRight, ExternalLink, 
  Calendar, Download, FileText, BarChart3, RefreshCcw, Activity 
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Table from '../../components/ui/Table';
import Button from '../../components/ui/Button';
import Dropdown from '../../components/ui/Dropdown';
import { RevenueChart, CommissionPieChart } from '../../components/charts/DashboardCharts';
import {
  statsCards as mockStatsCards,
  revenueChartData
} from '../../constants/dashboardData';
import {
  formatCurrency,
  formatNumber,
  formatPercent,
  formatDateTime,
  abbreviateNumber,
} from '../../utils/formatters';
import DateRangePickerModal from '../../components/ui/DateRangePickerModal';

/** Format stat value based on type */
const fmtValue = (value, format) => {
  switch (format) {
    case 'currency':  return abbreviateNumber(value) + '₫';
    case 'number':    return formatNumber(value);
    case 'percent':   return formatPercent(value);
    default:          return value;
  }
};

/** Status label map for Clicks */
const statusLabels = {
  redirected: 'Đã chuyển hướng',
  bounced: 'Thoát trang',
};

/** Recent Clicks table columns */
const clickColumns = [
  { key: 'id', label: 'Mã Click', render: (v) => <span className="font-mono text-surface-200">{v}</span> },
  { key: 'user', label: 'Người dùng', render: (v) => <span className="text-surface-200 font-medium">{v}</span> },
  { key: 'product', label: 'Sản phẩm Mục tiêu', className: 'hidden md:table-cell', cellClassName: 'hidden md:table-cell max-w-[200px] truncate' },
  { key: 'source', label: 'Nguồn (Source)', render: (v) => <span className="text-brand-400">{v}</span> },
  { key: 'platform', label: 'Nền tảng', render: (v) => (
      <a href="#!" className="flex items-center gap-1 text-surface-300 hover:text-white transition-colors">
        {v} <ExternalLink className="w-3 h-3" />
      </a>
    ) 
  },
  {
    key: 'status',
    label: 'Tracking',
    render: (v) => <Badge status={v === 'redirected' ? 'completed' : 'cancelled'} dot>{statusLabels[v] || v}</Badge>,
  },
  {
    key: 'date',
    label: 'Thời gian Click',
    className: 'hidden lg:table-cell',
    cellClassName: 'hidden lg:table-cell text-surface-500 text-xs',
    render: (v) => formatDateTime(v),
  },
];

const handleExportPDF = () => {
  globalThis.print();
};

export default function DashboardPage() {
  'use no memo';
  const [liveTopProducts, setLiveTopProducts] = useState([]);
  const [liveStats, setLiveStats] = useState(mockStatsCards.map(c => ({ ...c, value: 0 })));
  const [liveClicks, setLiveClicks] = useState([]);
  const [liveChartData, setLiveChartData] = useState([]);
  const [liveSectorDistribution, setLiveSectorDistribution] = useState([]);
  const [liveCampaigns, setLiveCampaigns] = useState([]);
  const [isLive, setIsLive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState({ type: 'days', value: 30 });
  const [isDateModalOpen, setIsDateModalOpen] = useState(false);
  const [maintenanceLog, setMaintenanceLog] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';
      
      // Build query params
      let queryParams = '';
      if (dateRange.type === 'days' && dateRange.value > 0) {
        queryParams = `?days=${dateRange.value}`;
      } else if (dateRange.type === 'custom') {
        queryParams = `?startDate=${dateRange.start}&endDate=${dateRange.end}`;
      }

      // 1. Fetch Stats
      const statsUrl = `${API_URL}/affiliates/products/analytics/stats${queryParams}`;
      const statsRes = await fetch(statsUrl);
      const statsJson = await statsRes.json();
      if (statsJson.code === 1000) {
        const s = statsJson.data;
        setLiveStats(prev => prev.map(card => {
          if (card.id === 'clicks') return { ...card, value: s.totalClicks };
          if (card.id === 'commission') return { ...card, value: s.totalCommission };
          if (card.id === 'epc') return { ...card, value: s.epc };
          return card;
        }));
        setLiveSectorDistribution(s.sectorDistribution || []);
        setLiveCampaigns(s.campaigns || []);
        setIsLive(true);
      }

      // 2. Fetch Recent Clicks
      const recentRes = await fetch(`${API_URL}/affiliates/products/analytics/recent-clicks`);
      const recentJson = await recentRes.json();
      if (recentJson.code === 1000 && recentJson.data) {
        setLiveClicks(recentJson.data.map(log => ({
          id: `CLK-${log.id}`,
          user: 'Khách vãng lai',
          product: `Product ID: ${log.productId}`,
          source: 'organic',
          platform: 'Shopee',
          date: log.clickedAt,
          status: 'redirected'
        })));
      }

      // 3. Fetch Top Products
      const topRes = await fetch(`${API_URL}/affiliates/products/analytics/top-clicked`);
      const topJson = await topRes.json();
      if (topJson.code === 1000 && topJson.data) {
        if (topJson.data.length > 0) {
          setLiveTopProducts(topJson.data.map((item) => ({
            id: item.productId,
            name: `Sản phẩm ID: ${item.productId}`,
            category: 'Affiliate Link',
            clicks: Number.parseInt(item.clicks, 10),
            revenue: Number.parseInt(item.clicks, 10) * 15000,
            epc: 15000,
            rate: 15,
          })));
        } else {
          setLiveTopProducts([]);
        }
      }

      // 4. Fetch Chart Data
      const chartUrl = `${API_URL}/affiliates/products/analytics/revenue-chart${queryParams}`;
      const chartRes = await fetch(chartUrl);
      const chartJson = await chartRes.json();
      if (chartJson.code === 1000 && chartJson.data) {
        const revData = chartJson.data.revenue || [];
        const clkData = chartJson.data.clicks || [];
        
        // Merge arrays by date
        const dateMap = new Map();
        
        revData.forEach(item => {
          dateMap.set(item.date, { date: item.date, commission: item.revenue, clicks: 0 });
        });
        
        clkData.forEach(item => {
          if (dateMap.has(item.date)) {
            dateMap.get(item.date).clicks = item.clicks;
          } else {
            dateMap.set(item.date, { date: item.date, commission: 0, clicks: item.clicks });
          }
        });
        
        const merged = Array.from(dateMap.values()).sort((a, b) => a.date.localeCompare(b.date));
        setLiveChartData(merged);
      }
      setLoading(false);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
      setIsLive(false);
      setLoading(false);
    }
  }, [dateRange]);

  const handleExportCSV = () => {
    // 1. Prepare header
    let csvContent = "\uFEFF"; // BOM for UTF-8 Excel support
    csvContent += "REPORT DEALWEAR AFFILIATE\n\n";

    // 2. Tóm tắt
    csvContent += "Tong Quan\n";
    liveStats.forEach(card => {
      csvContent += `${card.label},${card.value}\n`;
    });
    csvContent += "\n";

    // 3. Chiến dịch Marketing
    csvContent += "Chien dich Marketing\n";
    csvContent += "Ma UTM / Campaign,Tuyen Kenh,Mang ve (Clicks),Chot Sale,Hoa hong do ve\n";
    liveCampaigns.forEach(c => {
      csvContent += `${c.name || 'Khac'},${c.type || 'Truc tiep'},${c.clicks || 0},${c.conversions || 0},${c.commission || 0}\n`;
    });

    // Download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `dealwear_report_${Date.now()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  useEffect(() => {
    const checkLog = () => {
      const logStr = localStorage.getItem('dealwear_maintenance_log:v1');
      if (logStr) {
        try {
          setMaintenanceLog(JSON.parse(logStr));
        } catch(e) {
          globalThis.console.warn('Failed to parse maintenance log:', e);
        }
      }
    };
    checkLog();
    globalThis.addEventListener('storage', checkLog);
    const timer = setTimeout(fetchDashboardData, 0);
    const interval = setInterval(fetchDashboardData, 30000);
    return () => {
      globalThis.removeEventListener('storage', checkLog);
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [fetchDashboardData]);

  const getFilterLabel = () => {
    if (dateRange.type === 'custom') {
      // Format as DD/MM/YYYY
      const format = (d) => d.split('-').reverse().join('/');
      return `${format(dateRange.start)} - ${format(dateRange.end)}`;
    }
    if (dateRange.value === 0) return 'Toàn thời gian';
    if (dateRange.value === 1) return 'Hôm nay';
    return `${dateRange.value} ngày qua`;
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in pb-20">
      {/* ──── Page Header & Filters ──── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold text-surface-100 flex items-center gap-2">
              Tổng quan Affiliate <Badge variant="brand" className="text-[10px] uppercase font-bold tracking-wider">PRO</Badge>
            </h1>
            {isLive ? (
              <Badge variant="success" className="animate-pulse flex items-center gap-1">
                <Activity className="w-3 h-3" /> LIVE
              </Badge>
            ) : (
              <Badge variant="warning">OFFLINE</Badge>
            )}
          </div>
          <p className="text-sm text-surface-400">Phân tích dòng chảy Traffic & đo lường hiệu quả Affiliate Link.</p>
        </div>

        {/* Global Action Toolbar */}
        <div className="flex auto-wrap items-center gap-3">
          <Button 
            variant="outline" 
            size="sm" 
            icon={RefreshCcw} 
            onClick={fetchDashboardData}
            loading={loading}
          >
            Làm mới
          </Button>
          <Dropdown
            trigger={
              <Button variant="outline" size="sm" icon={Calendar} className="min-w-[160px] justify-between bg-surface-800">
                Lọc: {getFilterLabel()}
              </Button>
            }
          >
            {() => (
              <>
                <Dropdown.Item onClick={() => setDateRange({ type: 'days', value: 1 })}>Hôm nay</Dropdown.Item>
                <Dropdown.Item onClick={() => setDateRange({ type: 'days', value: 7 })}>7 ngày qua</Dropdown.Item>
                <Dropdown.Item onClick={() => setDateRange({ type: 'days', value: 30 })}>30 ngày qua</Dropdown.Item>
                <Dropdown.Item onClick={() => setDateRange({ type: 'days', value: 0 })}>Toàn thời gian</Dropdown.Item>
                <Dropdown.Separator />
                <Dropdown.Item icon={Calendar} onClick={() => setIsDateModalOpen(true)}>Tùy chỉnh khoảng ngày...</Dropdown.Item>
              </>
            )}
          </Dropdown>

          <Dropdown
            align="right"
            trigger={
              <Button variant="primary" size="sm" icon={Download}>
                Export Report
              </Button>
            }
          >
            {() => (
              <>
                <Dropdown.Item icon={FileText} onClick={handleExportPDF}>Báo cáo PDF (.pdf)</Dropdown.Item>
                <Dropdown.Item icon={BarChart3} onClick={handleExportCSV}>Bảng tính Excel (.csv)</Dropdown.Item>
              </>
            )}
          </Dropdown>
        </div>
      </div>

      {/* ──── System Maintenance Notification Banner ──── */}
      {maintenanceLog?.status === 'BẬT' && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/20 rounded-xl border border-amber-500/30">
              <Activity className="w-5 h-5 text-amber-500 animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-amber-400">Thông báo Hệ thống: BẬT BẢO TRÌ</h4>
              <p className="text-xs text-surface-300 mt-0.5">
                Được bật bởi: <span className="font-semibold text-white">{maintenanceLog.enabledBy}</span> vào lúc <span className="text-white font-medium">{formatDateTime(maintenanceLog.enabledAt)}</span>
              </p>
            </div>
          </div>
          <Badge variant="warning" className="w-fit">HIỆU LỰC TRỰC TIẾP</Badge>
        </div>
      )}

      {/* ──── Stat Cards ──── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {liveStats.map((card) => (
          <Card key={card.id} hover className="relative overflow-hidden">
            {/* Gradient accent bar */}
            <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${card.gradient}`} />

            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-surface-400 mb-1">{card.label}</p>
                <p className="text-2xl font-bold text-surface-100">
                  {fmtValue(card.value, card.format)}
                </p>
              </div>
              <div
                className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold ${
                  card.changeType === 'increase'
                    ? 'bg-success-500/15 text-success-400'
                    : 'bg-danger-500/15 text-danger-400'
                }`}
              >
                {card.changeType === 'increase' ? (
                  <TrendingUp className="w-3.5 h-3.5" />
                ) : (
                  <TrendingDown className="w-3.5 h-3.5" />
                )}
                {Math.abs(card.change)}%
              </div>
            </div>
            <p className="text-xs text-surface-500 mt-3">So với tháng trước</p>
          </Card>
        ))}
      </div>

      {/* ──── Charts Row ──── */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <Card className="xl:col-span-2" padding="p-4 lg:p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-surface-100">Lưu lượng ghi nhận & Ước tính quy đổi</h2>
            <span className="text-xs text-brand-400">Dữ liệu thực tế 7 ngày qua</span>
          </div>
          <RevenueChart data={liveChartData.length > 0 ? liveChartData : revenueChartData} />
        </Card>

        <Card padding="p-4 lg:p-5">
          <h2 className="text-lg font-semibold text-surface-100 mb-4">Chiệm tỉ trọng loại mồi (Sector)</h2>
          <CommissionPieChart data={isLive ? liveSectorDistribution : []} />
        </Card>
      </div>

      {/* ──── Top Active Campaigns ──── */}
      <Card padding="p-4 lg:p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-surface-100">Chiến dịch Marketing (Active Campaigns)</h2>
          <button type="button" className="flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300 transition-colors">
            Xem Metrics đầy đủ <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <Table
          columns={[
            { key: 'name', label: 'Mã UTM / Campaign', render: (v) => <span className="font-mono text-surface-200">{v}</span> },
            { key: 'type', label: 'Tuyến Kênh', render: (v) => <Badge variant="ghost">{v}</Badge> },
            { key: 'clicks', label: 'Mang về (Clicks)', render: (v) => <span className="text-brand-400 font-semibold">{formatNumber(v)}</span> },
            { key: 'conversions', label: 'Chốt Sale', render: (v) => formatNumber(v) },
            { key: 'commission', label: 'Hoa hồng đổ về', render: (v) => <span className="text-success-400 font-semibold">{formatCurrency(v)}</span> },
          ]}
          data={isLive ? liveCampaigns : []}
        />
      </Card>

      {/* ──── Top Products ──── */}
      <Card padding="p-4 lg:p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-surface-100">Bảng xếp hạng Mồi nhử (Products by EPC)</h2>
        </div>
        {liveTopProducts.length === 0 ? (
          <div className="py-10 text-center border border-dashed border-surface-700 rounded-xl">
             <p className="text-surface-500 text-sm">Chưa có dữ liệu xếp hạng thực tế</p>
          </div>
        ) : (
          <Table
            columns={[
              { key: 'name', label: 'Tên Sản phẩm', render: (v) => <span className="font-medium text-surface-200">{v}</span> },
              { key: 'category', label: 'Danh mục', className: 'hidden md:table-cell', cellClassName: 'hidden md:table-cell text-surface-300' },
              { key: 'clicks', label: 'Lượt Clicks', render: (v) => <span className="text-brand-400 font-semibold">{formatNumber(v)}</span> },
              { key: 'revenue', label: 'DT Ước tính', render: (v) => formatCurrency(v), className: 'hidden sm:table-cell', cellClassName: 'hidden sm:table-cell text-surface-400' },
              { key: 'epc', label: 'Thực thu / Click (EPC)', render: (v) => <Badge variant="brand">{formatCurrency(v)}</Badge> },
              { key: 'rate', label: 'Khấu trừ %', render: (v) => <Badge variant="ghost">{v}%</Badge> },
            ]}
            data={liveTopProducts}
          />
        )}
      </Card>

      {/* ──── Recent Clicks / Traffic Log ──── */}
      <Card padding="p-4 lg:p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-surface-100">Tracking truy cập trực tuyến (Live Logs)</h2>
        </div>
        {liveClicks.length === 0 ? (
          <div className="py-10 text-center border border-dashed border-surface-700 rounded-xl">
             <p className="text-surface-500 text-sm">Chưa ghi nhận Traffic thực tế từ User</p>
          </div>
        ) : (
          <Table columns={clickColumns} data={liveClicks} />
        )}
      </Card>

      <DateRangePickerModal 
        isOpen={isDateModalOpen}
        onClose={() => setIsDateModalOpen(false)}
        onApply={(range) => setDateRange(range)}
        currentRange={dateRange}
      />
    </div>
  );
}
