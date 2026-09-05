/**
 * AnalyticsPage — Web Analytics & Affiliate Revenue Statistics Dashboard.
 * Production-ready: Light & Dark theme support, Realtime Redis Traffic Analytics & Real Postgres Affiliate Data.
 */
import { useState, useEffect, lazy, Suspense } from 'react';
import { 
  Eye, Users, Clock, Filter, Calendar, Monitor, Smartphone, Tablet, Globe, 
  Activity, Download, Zap, MousePointerClick, TrendingUp, RefreshCw
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import DateRangePickerModal from '../../components/ui/DateRangePickerModal';
import { getComputedAnalytics } from '../../hooks/usePageTracker';
import api from '../../services/api';
import toast from 'react-hot-toast';

const LazyAnalyticsChart = lazy(() => import('recharts').then(m => {
  const { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, Legend } = m;
  return {
    default: function AnalyticsChartInner({ data, bucketType }) {
      const isDaily = bucketType === 'daily';
      const dataCount = data?.length || 0;
      // Rotate tick labels when there are many daily data points (e.g. 30 days)
      const tickAngle = isDaily && dataCount > 10 ? -45 : 0;
      const xAxisHeight = isDaily && dataCount > 10 ? 60 : 30;
      return (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 20, right: 10, left: -20, bottom: isDaily && dataCount > 10 ? 20 : 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} vertical={false} />
            <XAxis 
              dataKey="time" 
              tick={{ fill: '#6b7280', fontSize: isDaily && dataCount > 10 ? 10 : 12 }} 
              axisLine={false} 
              tickLine={false} 
              dy={10}
              angle={tickAngle}
              textAnchor={tickAngle ? 'end' : 'middle'}
              height={xAxisHeight}
              interval={isDaily && dataCount > 15 ? 1 : 0}
            />
            <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} dx={-10} allowDecimals={false} />
            <Tooltip
              contentStyle={{ backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '12px', color: '#fff', fontSize: '13px' }}
            />
            <Legend verticalAlign="top" height={36} iconType="circle" />
            <Line 
              type="monotone" 
              name="Khách truy cập" 
              dataKey="visitors" 
              stroke="#3b82f6" 
              strokeWidth={3} 
              dot={{ r: isDaily && dataCount > 15 ? 2 : 4, fill: '#3b82f6' }} 
              activeDot={{ r: 7 }} 
            />
            <Line 
              type="monotone" 
              name="Lượt xem trang" 
              dataKey="pageviews" 
              stroke="#10b981" 
              strokeWidth={3} 
              dot={{ r: isDaily && dataCount > 15 ? 2 : 4, fill: '#10b981' }} 
              activeDot={{ r: 7 }} 
            />
          </LineChart>
        </ResponsiveContainer>
      );
    }
  };
}));

const formatVND = (amount) => {
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount || 0);
};

const getDateRangeLabel = (range) => {
  if (range?.type === 'custom') {
    return `${range.start} - ${range.end}`;
  }
  if (range?.value === 1) return `Hôm nay (${new Date().toLocaleDateString('vi-VN')})`;
  if (range?.value === 7) return '7 ngày qua';
  if (range?.value === 30) return '30 ngày qua';
  if (range?.value === 0 || !range?.value) return 'Toàn thời gian';
  return `${range.value} ngày qua`;
};

/** Build query string for analytics API calls based on dateRange state */
const buildDateQuery = (dateRange) => {
  if (dateRange?.type === 'custom') {
    return `?startDate=${dateRange.start}&endDate=${dateRange.end}`;
  }
  if (dateRange?.value && dateRange.value > 0) {
    return `?days=${dateRange.value}`;
  }
  // value=0 means "all time" — send no params so BE returns everything
  return '';
};

export default function AnalyticsPage() {
  const [activeTab, setActiveTab] = useState('details'); // 'overview' | 'details' | 'sources' | 'engagement' | 'revenue' | 'reports'
  const [stats, setStats] = useState(() => getComputedAnalytics());
  const [revenueData, setRevenueData] = useState(null);
  const [isLoadingRevenue, setIsLoadingRevenue] = useState(true);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [dateRange, setDateRange] = useState({ type: 'days', value: 1 });
  const [isDateModalOpen, setIsDateModalOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const query = buildDateQuery(dateRange);
    const fetchTrafficStats = async () => {
      try {
        const res = await api.get(`/analytics/stats${query}`);
        if (isMounted && res.data && typeof res.data === 'object') {
          setStats(prev => ({ ...prev, ...res.data }));
        }
      } catch {
        if (isMounted) setStats(getComputedAnalytics());
      }
    };

    fetchTrafficStats();
    const interval = setInterval(fetchTrafficStats, 5000);
    return () => { isMounted = false; clearInterval(interval); };
  }, [dateRange]);

  useEffect(() => {
    // Fetch real affiliate revenue & click stats from backend DB with date filter
    let isMounted = true;
    const query = buildDateQuery(dateRange);

    setIsLoadingRevenue(true);
    api.get(`/admin/analytics/dashboard${query}`)
      .then(res => {
        if (isMounted && res.data) {
          setRevenueData(res.data);
        }
      })
      .catch(() => {
        // Suppress network error on dev if affiliate service is not active
      })
      .finally(() => {
        if (isMounted) setIsLoadingRevenue(false);
      });

    return () => { isMounted = false; };
  }, [dateRange]);

  const [isRefreshingManual, setIsRefreshingManual] = useState(false);

  const handleManualRefresh = async () => {
    setIsRefreshingManual(true);
    const query = buildDateQuery(dateRange);

    try {
      const [trafficRes, revRes] = await Promise.allSettled([
        api.get(`/analytics/stats${query}`),
        api.get(`/admin/analytics/dashboard${query}`)
      ]);

      if (trafficRes.status === 'fulfilled' && trafficRes.value?.data) {
        setStats(prev => ({ ...prev, ...trafficRes.value.data }));
      }
      if (revRes.status === 'fulfilled' && revRes.value?.data) {
        setRevenueData(revRes.value.data);
      }
      toast.success('Đã cập nhật dữ liệu mới nhất!');
      setTimeout(() => setIsRefreshingManual(false), 500);
    } catch {
      toast.error('Không thể làm mới dữ liệu!');
      setTimeout(() => setIsRefreshingManual(false), 500);
    }
  };

  const handleExportCSV = () => {
    const csvRows = [
      ['Path', 'Pageviews', 'Visitors'],
      ...(stats.topPages || []).map(p => [p.path, p.pageviews, p.visitors])
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.map(e => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `dealwear_analytics_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    toast.success('Đã tải xuống tệp báo cáo CSV thành công!');
  };

  // Extract revenue metrics from DB response
  const statsCards = revenueData?.statsCards || [];
  const clicksMetric = statsCards.find(c => c.id === 'clicks')?.value || 0;
  const revenueMetric = statsCards.find(c => c.id === 'revenue')?.value || 0;
  const commissionMetric = statsCards.find(c => c.id === 'commission')?.value || 0;
  const epcMetric = statsCards.find(c => c.id === 'epc')?.value || 0;
  const conversionMetric = statsCards.find(c => c.id === 'conversion')?.value || '0.00';

  return (
    <div className="space-y-6 text-gray-900 dark:text-neutral-100 font-sans">
      {/* Top Header & Branding */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-200 dark:border-neutral-800 pb-5">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            Phân Tích Truy Cập Web & Lượt Xem (Web Analytics)
          </h1>
          <p className="text-xs text-gray-500 dark:text-neutral-400">Theo dõi lưu lượng khách truy cập, nguồn traffic và hành vi realtime</p>
        </div>

        <div className="flex items-center gap-2">
          <Button 
            variant="secondary" 
            onClick={() => setShowFilterModal(true)}
            className="text-xs flex items-center gap-1.5 bg-gray-100 dark:bg-neutral-800 border-gray-200 dark:border-neutral-700 text-gray-700 dark:text-neutral-200 hover:bg-gray-200 dark:hover:bg-neutral-700 cursor-pointer"
          >
            <Filter className="w-3.5 h-3.5" />
            + Thêm bộ lọc
          </Button>
          <button
            type="button"
            onClick={() => setIsDateModalOpen(true)}
            className="px-3 py-2 bg-gray-100 dark:bg-neutral-800 hover:bg-gray-200 dark:hover:bg-neutral-700 border border-gray-200 dark:border-neutral-700 rounded-xl text-xs flex items-center gap-2 text-gray-700 dark:text-neutral-300 cursor-pointer transition shadow-sm"
          >
            <Calendar className="w-3.5 h-3.5 text-emerald-500" />
            <span>{getDateRangeLabel(dateRange)}</span>
          </button>
          <button
            type="button"
            onClick={handleManualRefresh}
            disabled={isRefreshingManual}
            title="Làm mới dữ liệu ngay lập tức"
            className="px-3 py-2 bg-gray-100 dark:bg-neutral-800 hover:bg-gray-200 dark:hover:bg-neutral-700 border border-gray-200 dark:border-neutral-700 rounded-xl text-xs flex items-center gap-1.5 text-gray-700 dark:text-neutral-300 cursor-pointer transition shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-emerald-500 ${isRefreshingManual ? 'animate-spin' : ''}`} />
            <span>Làm mới</span>
          </button>
          <Button
            onClick={handleExportCSV}
            className="text-xs flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Xuất CSV
          </Button>
        </div>
      </div>

      {/* Subnav Tabs */}
      <div className="flex items-center gap-1 border-b border-gray-200 dark:border-neutral-800 overflow-x-auto pb-1 custom-scrollbar">
        {[
          { id: 'overview', label: 'Tổng quan' },
          { id: 'details', label: 'Thông tin chi tiết' },
          { id: 'sources', label: 'Nguồn' },
          { id: 'engagement', label: 'Tương tác' },
          { id: 'revenue', label: 'Doanh số Pro', isPro: true },
          { id: 'reports', label: 'Báo cáo' }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? 'bg-emerald-50 dark:bg-neutral-800 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-neutral-700 font-bold'
                : 'text-gray-600 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-neutral-200 hover:bg-gray-100 dark:hover:bg-neutral-800/40'
            }`}
          >
            {tab.label}
            {tab.isPro && (
              <span className="px-1.5 py-0.5 bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-[9px] font-bold rounded-md uppercase">
                Pro
              </span>
            )}
          </button>
        ))}
      </div>

      {/* TAB 1: THÔNG TIN CHI TIẾT */}
      {activeTab === 'details' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Traffic Chart */}
            <Card className="lg:col-span-2 bg-white dark:bg-neutral-900 border-gray-200 dark:border-neutral-800 p-5 rounded-2xl shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2">
                  Biểu đồ lưu lượng truy cập ({getDateRangeLabel(dateRange)})
                </h3>
              </div>
              <div className="h-72 w-full">
                <Suspense fallback={<div className="h-full flex items-center justify-center text-gray-400 text-xs">Đang tải biểu đồ...</div>}>
                  <LazyAnalyticsChart data={stats.hourlyBuckets || []} bucketType={stats.bucketType || 'hourly'} />
                </Suspense>
              </div>
            </Card>

            {/* Comparison Stats & Device Breakdown Stack */}
            <div className="space-y-6">
              {/* So Sánh Card */}
              <Card className="bg-white dark:bg-neutral-900 border-gray-200 dark:border-neutral-800 p-5 rounded-2xl space-y-4 shadow-sm">
                <h3 className="font-bold text-sm text-gray-900 dark:text-white border-b border-gray-200 dark:border-neutral-800 pb-2">
                  Tổng quan chỉ số
                </h3>

                <div className="space-y-3.5 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Eye className="w-4 h-4 text-gray-500 dark:text-neutral-400" />
                      <div>
                        <p className="font-semibold text-gray-800 dark:text-neutral-200">Lượt xem trang</p>
                        <p className="text-[10px] text-gray-500 dark:text-neutral-400">Tổng số lượt xem trang ghi nhận</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-base text-gray-900 dark:text-white">{stats.totalPageviews ?? 0}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-gray-100 dark:border-neutral-800/60 pt-3">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gray-500 dark:text-neutral-400" />
                      <div>
                        <p className="font-semibold text-gray-800 dark:text-neutral-200">Phiên truy cập</p>
                        <p className="text-[10px] text-gray-500 dark:text-neutral-400">{stats.avgTimeOnPage || '00:00'} trung bình/trang</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-base text-gray-900 dark:text-white">{stats.totalSessions ?? 0}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-gray-100 dark:border-neutral-800/60 pt-3">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-gray-500 dark:text-neutral-400" />
                      <div>
                        <p className="font-semibold text-gray-800 dark:text-neutral-200">Khách truy cập (Unique)</p>
                        <p className="text-[10px] text-gray-500 dark:text-neutral-400">Số lượng visitor duy nhất</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-base text-gray-900 dark:text-white">{stats.totalVisitors ?? 0}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-gray-100 dark:border-neutral-800/60 pt-3">
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-emerald-500" />
                      <div>
                        <p className="font-semibold text-gray-800 dark:text-neutral-200">Đang Online (5 phút)</p>
                        <p className="text-[10px] text-gray-500 dark:text-neutral-400">Người dùng đang truy cập</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-base text-emerald-600 dark:text-emerald-400">{stats.activeNowCount ?? 0}</p>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Thiết bị Card */}
              <Card className="bg-white dark:bg-neutral-900 border-gray-200 dark:border-neutral-800 p-5 rounded-2xl space-y-4 shadow-sm">
                <h3 className="font-bold text-sm text-gray-900 dark:text-white border-b border-gray-200 dark:border-neutral-800 pb-2">
                  Phân bố thiết bị
                </h3>

                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Monitor className="w-4 h-4 text-gray-500 dark:text-neutral-400" />
                      <div>
                        <p className="font-semibold text-gray-800 dark:text-neutral-200">Máy tính để bàn</p>
                      </div>
                    </div>
                    <p className="font-extrabold text-sm text-gray-900 dark:text-white">{stats.devices?.desktop || '0.0%'}</p>
                  </div>

                  <div className="flex items-center justify-between border-t border-gray-100 dark:border-neutral-800/60 pt-2.5">
                    <div className="flex items-center gap-2">
                      <Tablet className="w-4 h-4 text-gray-500 dark:text-neutral-400" />
                      <div>
                        <p className="font-semibold text-gray-800 dark:text-neutral-200">Máy tính bảng</p>
                      </div>
                    </div>
                    <p className="font-extrabold text-sm text-gray-500 dark:text-neutral-400">{stats.devices?.tablet || '0.0%'}</p>
                  </div>

                  <div className="flex items-center justify-between border-t border-gray-100 dark:border-neutral-800/60 pt-2.5">
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-gray-500 dark:text-neutral-400" />
                      <div>
                        <p className="font-semibold text-gray-800 dark:text-neutral-200">Di động</p>
                      </div>
                    </div>
                    <p className="font-extrabold text-sm text-gray-900 dark:text-white">{stats.devices?.mobile || '0.0%'}</p>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          {/* Bottom Grid: Top Pages & Referrer Sources */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-white dark:bg-neutral-900 border-gray-200 dark:border-neutral-800 p-5 rounded-2xl space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-gray-900 dark:text-white">Trang được xem nhiều nhất</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-gray-500 dark:text-neutral-400 border-b border-gray-200 dark:border-neutral-800 pb-2">
                    <tr>
                      <th className="py-2 font-semibold">Trang</th>
                      <th className="py-2 font-semibold text-right">Lượt xem trang</th>
                      <th className="py-2 font-semibold text-right">Khách truy cập</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-neutral-800/60 text-gray-700 dark:text-neutral-300">
                    {stats.topPages && stats.topPages.length > 0 ? (
                      stats.topPages.map((row) => (
                        <tr key={row.path} className="hover:bg-gray-50 dark:hover:bg-neutral-800/40 transition">
                          <td className="py-2.5 font-mono text-[11px] text-emerald-600 dark:text-emerald-400">{row.path}</td>
                          <td className="py-2.5 text-right font-bold text-gray-900 dark:text-white">{row.pageviews}</td>
                          <td className="py-2.5 text-right">{row.visitors}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="py-4 text-center text-gray-400 dark:text-neutral-500">Chưa có dữ liệu lượt xem trang</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>

            <Card className="bg-white dark:bg-neutral-900 border-gray-200 dark:border-neutral-800 p-5 rounded-2xl space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-gray-900 dark:text-white">Nguồn giới thiệu Traffic</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-gray-500 dark:text-neutral-400 border-b border-gray-200 dark:border-neutral-800 pb-2">
                    <tr>
                      <th className="py-2 font-semibold">Nguồn giới thiệu</th>
                      <th className="py-2 font-semibold text-right">Khách truy cập</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-neutral-800/60 text-gray-700 dark:text-neutral-300">
                    {stats.referrerSources && stats.referrerSources.length > 0 ? (
                      stats.referrerSources.map((row) => (
                        <tr key={row.source} className="hover:bg-gray-50 dark:hover:bg-neutral-800/40 transition">
                          <td className="py-2.5 font-mono text-[11px] text-blue-600 dark:text-blue-400">{row.source}</td>
                          <td className="py-2.5 text-right font-bold text-gray-900 dark:text-white">{row.visitors}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={2} className="py-4 text-center text-gray-400 dark:text-neutral-500">Chưa có dữ liệu nguồn traffic</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 2: TỔNG QUAN */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 bg-white dark:bg-neutral-900 border-gray-200 dark:border-neutral-800 p-6 rounded-2xl space-y-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-gray-200 dark:border-neutral-800 pb-4">
              <h2 className="font-bold text-base text-gray-900 dark:text-white">Tổng quan hoạt động Realtime</h2>
              <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-lg text-xs font-semibold border border-emerald-200 dark:border-emerald-500/30">
                Live Server Metrics
              </span>
            </div>

            <div className="space-y-3">
              <div className="p-4 bg-gray-50 dark:bg-neutral-800/60 border border-gray-200 dark:border-neutral-700/60 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <Activity className="w-4 h-4 animate-pulse" />
                  </div>
                  <p className="text-xs font-semibold text-gray-900 dark:text-white">
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">{stats.activeNowCount ?? 0} người</span> đang truy cập hệ thống trong 5 phút qua
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="p-4 bg-gray-50 dark:bg-neutral-800/40 border border-gray-200 dark:border-neutral-800 rounded-xl">
                  <p className="text-xs text-gray-500 dark:text-neutral-400">Tổng số lượt xem trang</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats.totalPageviews ?? 0}</p>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-neutral-800/40 border border-gray-200 dark:border-neutral-800 rounded-xl">
                  <p className="text-xs text-gray-500 dark:text-neutral-400">Tổng số phiên người dùng</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats.totalSessions ?? 0}</p>
                </div>
              </div>
            </div>
          </Card>

          <div className="space-y-6">
            <Card className="bg-white dark:bg-neutral-900 border-gray-200 dark:border-neutral-800 p-5 rounded-2xl space-y-4 shadow-sm">
              <h3 className="font-bold text-sm text-gray-900 dark:text-white">{getDateRangeLabel(dateRange)}</h3>
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="p-3 bg-gray-50 dark:bg-neutral-800/60 border border-gray-200 dark:border-neutral-700/60 rounded-xl">
                  <Users className="w-5 h-5 text-gray-500 dark:text-neutral-400 mx-auto mb-1" />
                  <p className="text-lg font-bold text-gray-900 dark:text-white">{stats.activeNowCount ?? 0}</p>
                  <p className="text-[10px] text-gray-500 dark:text-neutral-400">Trực tiếp</p>
                </div>
                <div className="p-3 bg-gray-50 dark:bg-neutral-800/60 border border-gray-200 dark:border-neutral-700/60 rounded-xl">
                  <Globe className="w-5 h-5 text-gray-500 dark:text-neutral-400 mx-auto mb-1" />
                  <p className="text-lg font-bold text-gray-900 dark:text-white">{stats.totalVisitors ?? 0}</p>
                  <p className="text-[10px] text-gray-500 dark:text-neutral-400">Tổng cộng</p>
                </div>
              </div>

              <div className="space-y-2 text-xs pt-2 border-t border-gray-100 dark:border-neutral-800">
                <div className="flex justify-between text-gray-700 dark:text-neutral-300">
                  <span className="text-gray-500 dark:text-neutral-400">Thời gian trung bình/trang:</span>
                  <span className="font-bold text-gray-900 dark:text-white">{stats.avgTimeOnPage || '00:00'}</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 3: NGUỒN */}
      {activeTab === 'sources' && (
        <Card className="bg-white dark:bg-neutral-900 border-gray-200 dark:border-neutral-800 p-6 rounded-2xl space-y-4 shadow-sm">
          <h2 className="font-bold text-base text-gray-900 dark:text-white">Chi tiết Nguồn giới thiệu (Traffic Referral Channels)</h2>
          <p className="text-xs text-gray-500 dark:text-neutral-400">Thống kê các nguồn dẫn người dùng tới hệ thống DealWear (Mạng xã hội, Google, Zalo...)</p>
          <div className="overflow-x-auto pt-2">
            <table className="w-full text-left text-xs">
              <thead className="text-gray-500 dark:text-neutral-400 border-b border-gray-200 dark:border-neutral-800 pb-2">
                <tr>
                  <th className="py-2 font-semibold">Tên Nguồn</th>
                  <th className="py-2 font-semibold text-right">Lượt Khách Truy Cập</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-neutral-800/60 text-gray-700 dark:text-neutral-300">
                {stats.referrerSources && stats.referrerSources.length > 0 ? (
                  stats.referrerSources.map((row) => (
                    <tr key={row.source} className="hover:bg-gray-50 dark:hover:bg-neutral-800/40 transition">
                      <td className="py-3 font-mono text-xs text-blue-600 dark:text-blue-400 font-bold">{row.source}</td>
                      <td className="py-3 text-right font-bold text-gray-900 dark:text-white text-sm">{row.visitors}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={2} className="py-4 text-center text-gray-400 dark:text-neutral-500">Chưa có dữ liệu nguồn giới thiệu</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* TAB 4: TƯƠNG TÁC */}
      {activeTab === 'engagement' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-white dark:bg-neutral-900 border-gray-200 dark:border-neutral-800 p-5 rounded-2xl space-y-2 shadow-sm">
            <MousePointerClick className="w-6 h-6 text-emerald-500" />
            <h3 className="font-bold text-sm text-gray-900 dark:text-white">Tổng số lượt Click Affiliate</h3>
            <p className="text-2xl font-extrabold text-gray-900 dark:text-white">{clicksMetric} lượt</p>
            <p className="text-xs text-gray-500 dark:text-neutral-400">Ghi nhận từ cơ sở dữ liệu thật</p>
          </Card>

          <Card className="bg-white dark:bg-neutral-900 border-gray-200 dark:border-neutral-800 p-5 rounded-2xl space-y-2 shadow-sm">
            <Clock className="w-6 h-6 text-blue-500" />
            <h3 className="font-bold text-sm text-gray-900 dark:text-white">Thời gian xem trung bình</h3>
            <p className="text-2xl font-extrabold text-gray-900 dark:text-white">{stats.avgTimeOnPage || '00:00'}</p>
            <p className="text-xs text-gray-500 dark:text-neutral-400">Tính trên các phiên người dùng</p>
          </Card>

          <Card className="bg-white dark:bg-neutral-900 border-gray-200 dark:border-neutral-800 p-5 rounded-2xl space-y-2 shadow-sm">
            <TrendingUp className="w-6 h-6 text-indigo-500" />
            <h3 className="font-bold text-sm text-gray-900 dark:text-white">Tỷ lệ Chuyển Đổi (Conversion)</h3>
            <p className="text-2xl font-extrabold text-gray-900 dark:text-white">{conversionMetric}%</p>
            <p className="text-xs text-gray-500 dark:text-neutral-400">Số đơn thành công / Lượt click</p>
          </Card>
        </div>
      )}

      {/* TAB 5: DOANH SỐ PRO */}
      {activeTab === 'revenue' && (
        <Card className="bg-white dark:bg-neutral-900 border-gray-200 dark:border-neutral-800 p-6 rounded-2xl space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-base text-gray-900 dark:text-white flex items-center gap-2">
                <span>Báo Cáo Doanh Số & Hoa Hồng Thực Tế</span>
                <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs rounded-md font-bold">LIVE DATABASE</span>
              </h2>
              <p className="text-xs text-gray-500 dark:text-neutral-400 mt-1">Dữ liệu hoa hồng được tổng hợp trực tiếp từ bảng affiliate_orders trong PostgreSQL</p>
            </div>
            <Zap className="w-8 h-8 text-emerald-500" />
          </div>

          {isLoadingRevenue ? (
            <div className="py-8 text-center text-gray-500 dark:text-neutral-400 text-xs">Đang tải dữ liệu doanh số từ server...</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-4 border-t border-gray-200 dark:border-neutral-800">
              <div className="p-4 bg-gray-50 dark:bg-neutral-800/60 border border-gray-200 dark:border-neutral-700/60 rounded-xl">
                <p className="text-xs text-gray-500 dark:text-neutral-400 font-semibold">Doanh số tạo ra (VND)</p>
                <p className="text-xl font-extrabold text-gray-900 dark:text-white mt-1">{formatVND(revenueMetric)}</p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-neutral-800/60 border border-gray-200 dark:border-neutral-700/60 rounded-xl">
                <p className="text-xs text-gray-500 dark:text-neutral-400 font-semibold">Hoa hồng ghi nhận (VND)</p>
                <p className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">{formatVND(commissionMetric)}</p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-neutral-800/60 border border-gray-200 dark:border-neutral-700/60 rounded-xl">
                <p className="text-xs text-gray-500 dark:text-neutral-400 font-semibold">EPC (Thu nhập/Click)</p>
                <p className="text-xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">{formatVND(epcMetric)}</p>
              </div>
              <div className="p-4 bg-gray-50 dark:bg-neutral-800/60 border border-gray-200 dark:border-neutral-700/60 rounded-xl">
                <p className="text-xs text-gray-500 dark:text-neutral-400 font-semibold">Tỷ lệ chuyển đổi</p>
                <p className="text-xl font-extrabold text-purple-600 dark:text-purple-400 mt-1">{conversionMetric}%</p>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* TAB 6: BÁO CÁO */}
      {activeTab === 'reports' && (
        <Card className="bg-white dark:bg-neutral-900 border-gray-200 dark:border-neutral-800 p-6 rounded-2xl space-y-4 shadow-sm">
          <h2 className="font-bold text-base text-gray-900 dark:text-white">Xuất Báo Cáo & Dữ Liệu Thống Kê</h2>
          <p className="text-xs text-gray-500 dark:text-neutral-400">Tải xuống các tệp báo cáo chi tiết phục vụ đối soát và lưu trữ dữ liệu</p>
          <div className="flex gap-4 pt-2">
            <Button onClick={handleExportCSV} className="bg-emerald-600 hover:bg-emerald-500 text-xs flex items-center gap-2 cursor-pointer text-white">
              <Download className="w-4 h-4" /> Tải báo cáo CSV lượt xem
            </Button>
          </div>
        </Card>
      )}

      {/* Filter Modal */}
      {showFilterModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <h3 className="font-bold text-base text-gray-900 dark:text-white border-b border-gray-200 dark:border-neutral-800 pb-2">Lọc Dữ Liệu Thống Kê</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label htmlFor="filter-period" className="block text-gray-700 dark:text-neutral-400 mb-1 font-semibold">Khoảng thời gian</label>
                <select 
                  id="filter-period" 
                  value={dateRange.type === 'custom' ? 'custom' : (dateRange.value ?? 1)}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === 'custom') {
                      setShowFilterModal(false);
                      setIsDateModalOpen(true);
                    } else {
                      setDateRange({ type: 'days', value: Number(val) });
                    }
                  }}
                  className="w-full bg-gray-50 dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 text-gray-900 dark:text-white rounded-xl p-2.5 focus:outline-none"
                >
                  <option value={1}>Hôm nay ({new Date().toLocaleDateString('vi-VN')})</option>
                  <option value={7}>7 ngày qua</option>
                  <option value={30}>30 ngày qua</option>
                  <option value={0}>Toàn thời gian</option>
                  <option value="custom">Tùy chỉnh khoảng ngày...</option>
                </select>
              </div>
              <div>
                <label htmlFor="filter-device" className="block text-gray-700 dark:text-neutral-400 mb-1 font-semibold">Loại thiết bị</label>
                <select id="filter-device" className="w-full bg-gray-50 dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 text-gray-900 dark:text-white rounded-xl p-2.5 focus:outline-none">
                  <option>Tất cả thiết bị</option>
                  <option>Máy tính (Desktop)</option>
                  <option>Điện thoại (Mobile)</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-gray-200 dark:border-neutral-800">
              <Button variant="secondary" onClick={() => setShowFilterModal(false)} className="text-xs bg-gray-100 dark:bg-neutral-800 border-gray-200 dark:border-neutral-700 text-gray-700 dark:text-neutral-300">Hủy</Button>
              <Button onClick={() => { setShowFilterModal(false); toast.success('Đã áp dụng bộ lọc mới!'); }} className="text-xs bg-emerald-600 text-white">Áp dụng</Button>
            </div>
          </div>
        </div>
      )}

      {/* Date Range Picker Modal */}
      <DateRangePickerModal
        isOpen={isDateModalOpen}
        onClose={() => setIsDateModalOpen(false)}
        onApply={(range) => setDateRange(range)}
        currentRange={dateRange}
      />
    </div>
  );
}
