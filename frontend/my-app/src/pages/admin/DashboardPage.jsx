/**
 * DashboardPage — Admin overview with stats, charts, tables.
 * Logic updated: DealWear is a Pro Affiliate platform, tracking Clicks, EPC, Campaigns.
 */
import { TrendingUp, TrendingDown, ArrowRight, ExternalLink, Calendar, Download, FileText, BarChart3 } from 'lucide-react';
import { Card, Badge, Table, Button, Dropdown } from '../../components/ui';
import { RevenueChart, CommissionPieChart } from '../../components/charts/DashboardCharts';
import {
  statsCards,
  revenueChartData,
  commissionDistribution,
  recentClicks,
  topProducts,
  mockCampaigns,
} from '../../constants/dashboardData';
import {
  formatCurrency,
  formatNumber,
  formatPercent,
  formatDateTime,
  abbreviateNumber,
} from '../../utils/formatters';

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
      <a href="#" className="flex items-center gap-1 text-surface-300 hover:text-white transition-colors">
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

export default function DashboardPage() {
  return (
    <div className="space-y-6 animate-fade-in pb-10">
      {/* ──── Page Header & Filters ──── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-100 flex items-center gap-2">
            Tổng quan Affiliate <Badge variant="brand" className="text-[10px] uppercase font-bold tracking-wider">PRO</Badge>
          </h1>
          <p className="text-sm text-surface-400 mt-1">Phân tích dòng chảy Traffic & đo lường độ chịu chi mồi nhử (EPC).</p>
        </div>

        {/* Global Action Toolbar */}
        <div className="flex auto-wrap items-center gap-3">
          <Dropdown
            trigger={
              <Button variant="outline" size="sm" icon={Calendar} className="min-w-[160px] justify-between bg-surface-800">
                Lọc: 30 ngày qua
              </Button>
            }
          >
            {() => (
              <>
                <Dropdown.Item>Hôm nay</Dropdown.Item>
                <Dropdown.Item>7 ngày qua</Dropdown.Item>
                <Dropdown.Item>30 ngày qua</Dropdown.Item>
                <Dropdown.Separator />
                <Dropdown.Item icon={Calendar}>Tùy chỉnh khoảng ngày...</Dropdown.Item>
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
                <Dropdown.Item icon={FileText} onClick={() => alert('Chức năng đang phát triển')}>Báo cáo PDF (.pdf)</Dropdown.Item>
                <Dropdown.Item icon={BarChart3} onClick={() => alert('Chức năng đang phát triển')}>Bảng tính Excel (.xlsx)</Dropdown.Item>
              </>
            )}
          </Dropdown>
        </div>
      </div>

      {/* ──── Stat Cards ──── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statsCards.map((card) => (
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
            <span className="text-xs text-surface-500">12 tháng gần nhất</span>
          </div>
          <RevenueChart data={revenueChartData} />
        </Card>

        <Card padding="p-4 lg:p-5">
          <h2 className="text-lg font-semibold text-surface-100 mb-4">Chiệm tỉ trọng loại mồi (Sector)</h2>
          <CommissionPieChart data={commissionDistribution} />
        </Card>
      </div>

      {/* ──── Top Active Campaigns ──── */}
      <Card padding="p-4 lg:p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-surface-100">Chiến dịch Marketing (Active Campaigns)</h2>
          <button className="flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300 transition-colors">
            Xem Metrics đầy đủ <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <Table
          columns={[
            { key: 'name', label: 'Mã UTM / Campaign', render: (v) => <span className="font-mono text-surface-200">{v}</span> },
            { key: 'type', label: 'Tuyến Kênh', render: (v) => <Badge variant="ghost">{v}</Badge> },
            { key: 'clicks', label: 'Mang về (Clicks)', render: (v) => <span className="text-brand-400 font-semibold">{formatNumber(v)}</span> },
            { key: 'conversions', label: 'Chốt Sale', render: (v) => formatNumber(v) },
            { key: 'commission', label: 'Hoa hồng đổ về', render: (v) => <span className="text-success-400 font-medium">{formatCurrency(v)}</span> },
          ]}
          data={mockCampaigns}
        />
      </Card>

      {/* ──── Top Products ──── */}
      <Card padding="p-4 lg:p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-surface-100">Bảng xếp hạng Mồi nhử (Products by EPC)</h2>
          <button className="flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300 transition-colors">
            Lấy Link thêm <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <Table
          columns={[
            { key: 'name', label: 'Tên Sản phẩm', render: (v) => <span className="font-medium text-surface-200">{v}</span> },
            { key: 'category', label: 'Danh mục', className: 'hidden md:table-cell', cellClassName: 'hidden md:table-cell text-surface-300' },
            { key: 'clicks', label: 'Lượt Clicks', render: (v) => <span className="text-brand-400 font-semibold">{formatNumber(v)}</span> },
            { key: 'revenue', label: 'DT Ước tính', render: (v) => formatCurrency(v), className: 'hidden sm:table-cell', cellClassName: 'hidden sm:table-cell text-surface-400' },
            { key: 'epc', label: 'Thực thu / Click (EPC)', render: (v) => <Badge variant="brand">{formatCurrency(v)}</Badge> },
            { key: 'rate', label: 'Khấu trừ %', render: (v) => <Badge variant="ghost">{v}%</Badge> },
          ]}
          data={topProducts}
        />
      </Card>

      {/* ──── Recent Clicks / Traffic Log ──── */}
      <Card padding="p-4 lg:p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-surface-100">Tracking truy cập trực tuyến (Live Logs)</h2>
          <button className="flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300 transition-colors">
            Mở bộ giải mã Logs <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <Table columns={clickColumns} data={recentClicks} />
      </Card>
    </div>
  );
}
