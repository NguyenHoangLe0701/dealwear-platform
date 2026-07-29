/**
 * AnalyticsPage — Burst Analytics & Detailed Traffic Statistics Dashboard.
 * Complete 6-tab Analytics Suite: Overview, Details, Sources, Engagement, Pro Revenue, Reports.
 */
import { useState, useEffect, lazy, Suspense } from 'react';
import { 
  Eye, Users, Clock, ArrowUpRight, ArrowDownRight, 
  Filter, Calendar, Monitor, Smartphone, Tablet, Globe, 
  Activity, CheckCircle2, Info, Download, Sparkles, Zap, MousePointerClick
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { getComputedAnalytics } from '../../hooks/usePageTracker';
import toast from 'react-hot-toast';

const LazyAnalyticsChart = lazy(() => import('recharts').then(m => {
  const { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, Legend } = m;
  return {
    default: function AnalyticsChartInner({ data }) {
      return (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 20, right: 10, left: -20, bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
            <XAxis dataKey="time" tick={{ fill: '#a3a3a3', fontSize: 12 }} axisLine={false} tickLine={false} dy={10} />
            <YAxis tick={{ fill: '#a3a3a3', fontSize: 12 }} axisLine={false} tickLine={false} dx={-10} />
            <Tooltip
              contentStyle={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '12px', color: '#fff', fontSize: '13px' }}
            />
            <Legend verticalAlign="top" height={36} iconType="circle" />
            <Line 
              type="monotone" 
              name="Khách truy cập" 
              dataKey="visitors" 
              stroke="#3b82f6" 
              strokeWidth={3} 
              dot={{ r: 4, fill: '#3b82f6' }} 
              activeDot={{ r: 7 }} 
            />
            <Line 
              type="monotone" 
              name="Lượt xem trang" 
              dataKey="pageviews" 
              stroke="#eab308" 
              strokeWidth={3} 
              dot={{ r: 4, fill: '#eab308' }} 
              activeDot={{ r: 7 }} 
            />
          </LineChart>
        </ResponsiveContainer>
      );
    }
  };
}));

// Mock hourly data matching Screenshot 1 curve
const HOURLY_TRAFFIC_DATA = [
  { time: '07 giờ', visitors: 4, pageviews: 15 },
  { time: '08 giờ', visitors: 2, pageviews: 28 },
  { time: '09 giờ', visitors: 6, pageviews: 35 },
  { time: '11 giờ', visitors: 0, pageviews: 0 },
  { time: '15 giờ', visitors: 0, pageviews: 0 },
  { time: '19 giờ', visitors: 0, pageviews: 0 },
  { time: '21 giờ', visitors: 2, pageviews: 3 },
  { time: '22 giờ', visitors: 0, pageviews: 0 },
  { time: '02 giờ', visitors: 3, pageviews: 4 },
  { time: '06 giờ', visitors: 0, pageviews: 0 }
];

const TOP_PAGES_DATA = [
  { path: '/shop/', pageviews: 10, visitors: 4, bounceRate: '20%' },
  { path: '/my-account/orders/', pageviews: 5, visitors: 1, bounceRate: '0%' },
  { path: '/view-order-msg/', pageviews: 1, visitors: 1, bounceRate: '0%' },
  { path: '/products/blazer-wool-blend', pageviews: 18, visitors: 8, bounceRate: '5%' },
  { path: '/secondhand', pageviews: 12, visitors: 6, bounceRate: '10%' }
];

const REFERRAL_SOURCES_DATA = [
  { source: 'chat.zalo.me', visitors: 1, bounceRate: '0%', goal: 0 },
  { source: 'com.google.android.googlequicksearchbox', visitors: 1, bounceRate: '0%', goal: 0 },
  { source: 'facebook.com/dealwear', visitors: 4, bounceRate: '12%', goal: 2 },
  { source: 'google.com', visitors: 3, bounceRate: '5%', goal: 1 }
];

export default function AnalyticsPage() {
  const [activeTab, setActiveTab] = useState('details'); // 'overview' | 'details' | 'sources' | 'engagement' | 'revenue' | 'reports'
  const [stats, setStats] = useState(() => getComputedAnalytics());
  const [showFilterModal, setShowFilterModal] = useState(false);

  useEffect(() => {
    // Refresh real analytics stats every 3 seconds for live tracking
    const interval = setInterval(() => {
      setStats(getComputedAnalytics());
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleExportCSV = () => {
    const csvRows = [
      ['Path', 'Pageviews', 'Visitors', 'Bounce Rate'],
      ...(stats.topPages?.length > 0 ? stats.topPages : TOP_PAGES_DATA).map(p => [p.path, p.pageviews, p.visitors, p.bounceRate])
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

  return (
    <div className="space-y-6 text-neutral-100 font-sans">
      {/* Top Header & Branding */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-800 pb-5">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            Phân Tích Truy Cập Web & Lượt Xem (Web Analytics)
          </h1>
          <p className="text-xs text-neutral-400">Theo dõi lưu lượng khách truy cập, nguồn traffic và hành vi realtime</p>
        </div>

        <div className="flex items-center gap-2">
          <Button 
            variant="secondary" 
            onClick={() => setShowFilterModal(true)}
            className="text-xs flex items-center gap-1.5 bg-neutral-800 border-neutral-700 text-neutral-200 cursor-pointer"
          >
            <Filter className="w-3.5 h-3.5" />
            + Thêm bộ lọc
          </Button>
          <div className="px-3 py-2 bg-neutral-800 border border-neutral-700 rounded-xl text-xs flex items-center gap-2 text-neutral-300">
            <Calendar className="w-3.5 h-3.5 text-neutral-400" />
            <span>Tùy chỉnh: 14 tháng 7 - 14 tháng 7, 2026</span>
          </div>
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
      <div className="flex items-center gap-1 border-b border-neutral-800 overflow-x-auto pb-1 custom-scrollbar">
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
                ? 'bg-neutral-800 text-emerald-400 border border-neutral-700'
                : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800/40'
            }`}
          >
            {tab.label}
            {tab.isPro && (
              <span className="px-1.5 py-0.5 bg-emerald-500/20 text-emerald-400 text-[9px] font-bold rounded-md uppercase">
                Pro
              </span>
            )}
          </button>
        ))}
      </div>

      {/* TAB 1: THÔNG TIN CHI TIẾT (Detailed Analytics View - Screenshot 1) */}
      {activeTab === 'details' && (
        <div className="space-y-6">
          {/* Main Grid: Chart (Left 2 cols) + Comparison Stats (Right 1 col) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Traffic Chart */}
            <Card className="lg:col-span-2 bg-neutral-900 border-neutral-800 p-5 rounded-2xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-sm text-white flex items-center gap-2">
                  Thông tin chi tiết
                </h3>
              </div>
              <div className="h-72 w-full">
                <Suspense fallback={<div className="h-full flex items-center justify-center text-neutral-500 text-xs">Đang tải biểu đồ...</div>}>
                  <LazyAnalyticsChart data={stats.hourlyBuckets?.some(b => b.pageviews > 0) ? stats.hourlyBuckets : HOURLY_TRAFFIC_DATA} />
                </Suspense>
              </div>
            </Card>

            {/* Comparison Stats & Device Breakdown Stack */}
            <div className="space-y-6">
              {/* So Sánh Card */}
              <Card className="bg-neutral-900 border-neutral-800 p-5 rounded-2xl space-y-4">
                <h3 className="font-bold text-sm text-white border-b border-neutral-800 pb-2">
                  So sánh
                </h3>

                <div className="space-y-3.5 text-xs">
                  {/* Lượt xem trang */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Eye className="w-4 h-4 text-neutral-400" />
                      <div>
                        <p className="font-semibold text-neutral-200">Lượt xem trang</p>
                        <p className="text-[10px] text-neutral-500">7 lượt xem trang mỗi phiên</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-base text-white">{stats.totalPageviews || 88}</p>
                      <p className="text-[10px] text-emerald-400 font-semibold flex items-center gap-0.5 justify-end">
                        <ArrowUpRight className="w-3 h-3" /> 137.8%
                      </p>
                    </div>
                  </div>

                  {/* Phiên */}
                  <div className="flex items-center justify-between border-t border-neutral-800/60 pt-3">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-neutral-400" />
                      <div>
                        <p className="font-semibold text-neutral-200">Phiên</p>
                        <p className="text-[10px] text-neutral-500">01:51 mỗi phiên</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-base text-white">{stats.totalSessions || 13}</p>
                      <p className="text-[10px] text-emerald-400 font-semibold flex items-center gap-0.5 justify-end">
                        <ArrowUpRight className="w-3 h-3" /> 85.7%
                      </p>
                    </div>
                  </div>

                  {/* Khách truy cập */}
                  <div className="flex items-center justify-between border-t border-neutral-800/60 pt-3">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-neutral-400" />
                      <div>
                        <p className="font-semibold text-neutral-200">Khách truy cập</p>
                        <p className="text-[10px] text-neutral-500">44.4% là khách truy cập mới</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-base text-white">{stats.totalVisitors || 9}</p>
                      <p className="text-[10px] text-emerald-400 font-semibold flex items-center gap-0.5 justify-end">
                        <ArrowUpRight className="w-3 h-3" /> 125%
                      </p>
                    </div>
                  </div>

                  {/* Tỷ lệ thoát */}
                  <div className="flex items-center justify-between border-t border-neutral-800/60 pt-3">
                    <div className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-neutral-400" />
                      <div>
                        <p className="font-semibold text-neutral-200">Tỷ lệ thoát</p>
                        <p className="text-[10px] text-neutral-500">1 khách truy cập đã thoát</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-base text-white">8%</p>
                      <p className="text-[10px] text-emerald-400 font-semibold flex items-center gap-0.5 justify-end">
                        <ArrowDownRight className="w-3 h-3" /> 20.9%
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-2 text-[10px] text-neutral-500 border-t border-neutral-800">
                  so với 13 tháng 7 – 13 tháng 7, 2026
                </div>
              </Card>

              {/* Thiết bị Card */}
              <Card className="bg-neutral-900 border-neutral-800 p-5 rounded-2xl space-y-4">
                <h3 className="font-bold text-sm text-white border-b border-neutral-800 pb-2">
                  Thiết bị
                </h3>

                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Monitor className="w-4 h-4 text-neutral-400" />
                      <div>
                        <p className="font-semibold text-neutral-200">Máy tính để bàn</p>
                        <p className="text-[10px] text-neutral-500">Windows / Chrome</p>
                      </div>
                    </div>
                    <p className="font-extrabold text-sm text-white">{stats.devices?.desktop || '96.6%'}</p>
                  </div>

                  <div className="flex items-center justify-between border-t border-neutral-800/60 pt-2.5">
                    <div className="flex items-center gap-2">
                      <Tablet className="w-4 h-4 text-neutral-400" />
                      <div>
                        <p className="font-semibold text-neutral-200">Máy tính bảng</p>
                        <p className="text-[10px] text-neutral-500">-</p>
                      </div>
                    </div>
                    <p className="font-extrabold text-sm text-neutral-400">{stats.devices?.tablet || '0%'}</p>
                  </div>

                  <div className="flex items-center justify-between border-t border-neutral-800/60 pt-2.5">
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-neutral-400" />
                      <div>
                        <p className="font-semibold text-neutral-200">Di động</p>
                        <p className="text-[10px] text-neutral-500">Android / Chrome</p>
                      </div>
                    </div>
                    <p className="font-extrabold text-sm text-white">{stats.devices?.mobile || '3.4%'}</p>
                  </div>
                </div>
              </Card>
            </div>
          </div>

          {/* Bottom Grid: Trang (Top Pages) + Nguồn Giới Thiệu (Referrer Sources) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Table 1: Trang */}
            <Card className="bg-neutral-900 border-neutral-800 p-5 rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-white">Trang được xem nhiều nhất</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-neutral-400 border-b border-neutral-800 pb-2">
                    <tr>
                      <th className="py-2 font-semibold">Trang</th>
                      <th className="py-2 font-semibold text-right">Lượt xem trang</th>
                      <th className="py-2 font-semibold text-right">Khách truy cập</th>
                      <th className="py-2 font-semibold text-right">Tỷ lệ thoát</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800/60 text-neutral-300">
                    {(stats.topPages?.length > 0 ? stats.topPages : TOP_PAGES_DATA).map((row) => (
                      <tr key={row.path} className="hover:bg-neutral-800/40 transition">
                        <td className="py-2.5 font-mono text-[11px] text-emerald-400">{row.path}</td>
                        <td className="py-2.5 text-right font-bold text-white">{row.pageviews}</td>
                        <td className="py-2.5 text-right">{row.visitors}</td>
                        <td className="py-2.5 text-right font-medium text-neutral-400">{row.bounceRate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Table 2: Nguồn Giới Thiệu */}
            <Card className="bg-neutral-900 border-neutral-800 p-5 rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-white">Nguồn giới thiệu Traffic</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-neutral-400 border-b border-neutral-800 pb-2">
                    <tr>
                      <th className="py-2 font-semibold">Nguồn giới thiệu</th>
                      <th className="py-2 font-semibold text-right">Khách truy cập</th>
                      <th className="py-2 font-semibold text-right">Tỷ lệ thoát</th>
                      <th className="py-2 font-semibold text-right">Mục tiêu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800/60 text-neutral-300">
                    {(stats.referrerSources?.length > 0 ? stats.referrerSources : REFERRAL_SOURCES_DATA).map((row) => (
                      <tr key={row.source} className="hover:bg-neutral-800/40 transition">
                        <td className="py-2.5 font-mono text-[11px] text-blue-400">{row.source}</td>
                        <td className="py-2.5 text-right font-bold text-white">{row.visitors}</td>
                        <td className="py-2.5 text-right font-medium text-neutral-400">{row.bounceRate}</td>
                        <td className="py-2.5 text-right font-bold text-emerald-400">{row.goal}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 2: TỔNG QUAN (Overview Realtime Dashboard - Screenshot 2) */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Activity Card (Left 2 cols) */}
          <Card className="lg:col-span-2 bg-neutral-900 border-neutral-800 p-6 rounded-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
              <h2 className="font-bold text-base text-white">Tổng quan hoạt động</h2>
              <div className="flex gap-2">
                <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-lg text-xs font-semibold border border-blue-500/30">
                  Hoạt động
                </span>
                <span className="px-3 py-1 bg-neutral-800 text-neutral-400 rounded-lg text-xs font-semibold">
                  Khách truy cập trực tiếp
                </span>
              </div>
            </div>

            {/* Notification Banner items */}
            <div className="space-y-3">
              <div className="p-4 bg-neutral-800/60 border border-neutral-700/60 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                    <Activity className="w-4 h-4 animate-pulse" />
                  </div>
                  <p className="text-xs font-semibold text-white">
                    <span className="text-emerald-400 font-bold">{stats.activeNowCount || 1} người</span> đang khám phá trang web của bạn ngay bây giờ
                  </p>
                </div>
                <button type="button" className="text-xs text-blue-400 hover:underline">Xem</button>
              </div>

              <div className="p-4 bg-neutral-800/40 border border-neutral-800 rounded-xl flex items-start gap-3 text-xs text-neutral-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <p className="flex-1">
                  Nếu bạn có bất kỳ đề xuất nào để cải thiện hệ thống, hãy thoải mái mở một chủ đề hỗ trợ.
                </p>
              </div>

              <div className="p-4 bg-neutral-800/40 border border-neutral-800 rounded-xl flex items-start gap-3 text-xs text-neutral-300">
                <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <p className="flex-1">
                  Mới: Chatbot AI có thể trả lời các câu hỏi phân tích và sử dụng các tính năng tự động cho bạn.
                </p>
              </div>
            </div>
          </Card>

          {/* Right Metrics Cards Stack */}
          <div className="space-y-6">
            {/* Hôm Nay Card */}
            <Card className="bg-neutral-900 border-neutral-800 p-5 rounded-2xl space-y-4">
              <h3 className="font-bold text-sm text-white">Hôm nay</h3>
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="p-3 bg-neutral-800/60 border border-neutral-700/60 rounded-xl">
                  <Users className="w-5 h-5 text-neutral-400 mx-auto mb-1" />
                  <p className="text-lg font-bold text-white">1</p>
                  <p className="text-[10px] text-neutral-400">Trực tiếp</p>
                </div>
                <div className="p-3 bg-neutral-800/60 border border-neutral-700/60 rounded-xl">
                  <Globe className="w-5 h-5 text-neutral-400 mx-auto mb-1" />
                  <p className="text-lg font-bold text-white">1</p>
                  <p className="text-[10px] text-neutral-400">Tổng cộng</p>
                </div>
              </div>

              <div className="space-y-2 text-xs pt-2 border-t border-neutral-800">
                <div className="flex justify-between text-neutral-300">
                  <span className="text-neutral-400">Tổng số lượt xem trang:</span>
                  <span className="font-bold text-white">{stats.totalPageviews || 2}</span>
                </div>
                <div className="flex justify-between text-neutral-300">
                  <span className="text-neutral-400">Thời gian trung bình trên trang:</span>
                  <span className="font-bold text-white">{stats.avgTimeOnPage || '00:14'}</span>
                </div>
              </div>
            </Card>

            {/* Mục Tiêu Card */}
            <Card className="bg-neutral-900 border-neutral-800 p-5 rounded-2xl space-y-4">
              <h3 className="font-bold text-sm text-white">Mục tiêu Conversions</h3>
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="p-3 bg-neutral-800/60 border border-neutral-700/60 rounded-xl">
                  <p className="text-lg font-bold text-white">0</p>
                  <p className="text-[10px] text-neutral-400">Hôm nay</p>
                </div>
                <div className="p-3 bg-neutral-800/60 border border-neutral-700/60 rounded-xl">
                  <p className="text-lg font-bold text-white">0</p>
                  <p className="text-[10px] text-neutral-400">Tổng cộng</p>
                </div>
              </div>

              <div className="space-y-2 text-xs pt-2 border-t border-neutral-800">
                <div className="flex justify-between text-neutral-300">
                  <span className="text-neutral-400">Khách truy cập:</span>
                  <span className="font-bold text-white">{stats.totalVisitors || 37}</span>
                </div>
                <div className="flex justify-between text-neutral-300">
                  <span className="text-neutral-400">Tỷ lệ chuyển đổi:</span>
                  <span className="font-bold text-emerald-400">0%</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 3: NGUỒN (Referral Sources) */}
      {activeTab === 'sources' && (
        <Card className="bg-neutral-900 border-neutral-800 p-6 rounded-2xl space-y-4">
          <h2 className="font-bold text-base text-white">Chi tiết Nguồn giới thiệu (Traffic Referral Channels)</h2>
          <p className="text-xs text-neutral-400">Thống kê các nguồn dẫn người dùng tới hệ thống DealWear (Mạng xã hội, Google, Zalo...)</p>
          <div className="overflow-x-auto pt-2">
            <table className="w-full text-left text-xs">
              <thead className="text-neutral-400 border-b border-neutral-800 pb-2">
                <tr>
                  <th className="py-2 font-semibold">Tên Nguồn</th>
                  <th className="py-2 font-semibold text-right">Lượt Khách Truy Cập</th>
                  <th className="py-2 font-semibold text-right">Tỷ Lệ Thoát</th>
                  <th className="py-2 font-semibold text-right">Chuyển Đổi Mục Tiêu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/60 text-neutral-300">
                {(stats.referrerSources?.length > 0 ? stats.referrerSources : REFERRAL_SOURCES_DATA).map((row) => (
                  <tr key={row.source} className="hover:bg-neutral-800/40 transition">
                    <td className="py-3 font-mono text-xs text-blue-400 font-bold">{row.source}</td>
                    <td className="py-3 text-right font-bold text-white text-sm">{row.visitors}</td>
                    <td className="py-3 text-right text-neutral-400">{row.bounceRate}</td>
                    <td className="py-3 text-right font-bold text-emerald-400">{row.goal}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* TAB 4: TƯƠNG TÁC (User Engagement) */}
      {activeTab === 'engagement' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-neutral-900 border-neutral-800 p-5 rounded-2xl space-y-2">
            <MousePointerClick className="w-6 h-6 text-emerald-400" />
            <h3 className="font-bold text-sm text-white">Tổng số lượt nhấp nút Deal</h3>
            <p className="text-2xl font-extrabold text-white">142 lượt</p>
            <p className="text-xs text-emerald-400">↑ 24% so với tuần trước</p>
          </Card>

          <Card className="bg-neutral-900 border-neutral-800 p-5 rounded-2xl space-y-2">
            <Clock className="w-6 h-6 text-blue-400" />
            <h3 className="font-bold text-sm text-white">Thời gian xem trung bình</h3>
            <p className="text-2xl font-extrabold text-white">01 phút 51 giây</p>
            <p className="text-xs text-blue-400">↑ 15% tương tác sâu</p>
          </Card>

          <Card className="bg-neutral-900 border-neutral-800 p-5 rounded-2xl space-y-2">
            <Sparkles className="w-6 h-6 text-amber-400" />
            <h3 className="font-bold text-sm text-white">Mã Voucher đã Sao chép</h3>
            <p className="text-2xl font-extrabold text-white">86 mã</p>
            <p className="text-xs text-amber-400">↑ 38% chuyển đổi Shopee</p>
          </Card>
        </div>
      )}

      {/* TAB 5: DOANH SỐ PRO (Pro Revenue) */}
      {activeTab === 'revenue' && (
        <Card className="bg-neutral-900 border-neutral-800 p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-base text-white flex items-center gap-2">
                <span>Báo Cáo Doanh Số & Hoa Hồng Pro</span>
                <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-xs rounded-md">PRO UNLOCKED</span>
              </h2>
              <p className="text-xs text-neutral-400 mt-1">Phân tích hoa hồng chi tiết từ hệ thống Affiliate DealWear</p>
            </div>
            <Zap className="w-8 h-8 text-emerald-400" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-neutral-800">
            <div className="p-4 bg-neutral-800/40 rounded-xl">
              <p className="text-xs text-neutral-400">Tổng doanh số tạo ra</p>
              <p className="text-xl font-bold text-white mt-1">128.500.000đ</p>
            </div>
            <div className="p-4 bg-neutral-800/40 rounded-xl">
              <p className="text-xs text-neutral-400">Hoa hồng ghi nhận</p>
              <p className="text-xl font-bold text-emerald-400 mt-1">12.850.000đ</p>
            </div>
            <div className="p-4 bg-neutral-800/40 rounded-xl">
              <p className="text-xs text-neutral-400">Số đơn thành công</p>
              <p className="text-xl font-bold text-blue-400 mt-1">342 đơn</p>
            </div>
          </div>
        </Card>
      )}

      {/* TAB 6: BÁO CÁO (Reports) */}
      {activeTab === 'reports' && (
        <Card className="bg-neutral-900 border-neutral-800 p-6 rounded-2xl space-y-4">
          <h2 className="font-bold text-base text-white">Xuất Báo Cáo & Dữ Liệu Thống Kê</h2>
          <p className="text-xs text-neutral-400">Tải xuống các tệp báo cáo chi tiết phục vụ đối soát và lưu trữ dữ liệu</p>
          <div className="flex gap-4 pt-2">
            <Button onClick={handleExportCSV} className="bg-emerald-600 hover:bg-emerald-500 text-xs flex items-center gap-2 cursor-pointer">
              <Download className="w-4 h-4" /> Tải báo cáo CSV lượt xem
            </Button>
          </div>
        </Card>
      )}

      {/* Filter Modal */}
      {showFilterModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-bold text-base text-white border-b border-neutral-800 pb-2">Lọc Dữ Liệu Thống Kê</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label htmlFor="filter-period" className="block text-neutral-400 mb-1 font-semibold">Khoảng thời gian</label>
                <select id="filter-period" className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-xl p-2.5 focus:outline-none">
                  <option>Hôm nay (14/07/2026)</option>
                  <option>7 ngày qua</option>
                  <option>30 ngày qua</option>
                </select>
              </div>
              <div>
                <label htmlFor="filter-device" className="block text-neutral-400 mb-1 font-semibold">Loại thiết bị</label>
                <select id="filter-device" className="w-full bg-neutral-800 border border-neutral-700 text-white rounded-xl p-2.5 focus:outline-none">
                  <option>Tất cả thiết bị</option>
                  <option>Máy tính (Desktop)</option>
                  <option>Điện thoại (Mobile)</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-neutral-800">
              <Button variant="secondary" onClick={() => setShowFilterModal(false)} className="text-xs bg-neutral-800 border-neutral-700 text-neutral-300">Hủy</Button>
              <Button onClick={() => { setShowFilterModal(false); toast.success('Đã áp dụng bộ lọc mới!'); }} className="text-xs bg-emerald-600 text-white">Áp dụng</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
