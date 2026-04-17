/**
 * DashboardPage — Admin overview with stats, charts, tables.
 */
import { TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';
import { Card, Badge, Table } from '../../components/ui';
import { RevenueChart, CommissionPieChart } from '../../components/charts/DashboardCharts';
import {
  statsCards,
  revenueChartData,
  commissionDistribution,
  recentOrders,
  topProducts,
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

/** Status label map */
const statusLabels = {
  completed: 'Hoàn thành',
  pending: 'Chờ xử lý',
  processing: 'Đang xử lý',
  cancelled: 'Đã hủy',
};

/** Recent orders table columns */
const orderColumns = [
  { key: 'id', label: 'Mã đơn', render: (v) => <span className="font-mono text-surface-200">{v}</span> },
  { key: 'customer', label: 'Khách hàng', render: (v) => <span className="text-surface-200 font-medium">{v}</span> },
  { key: 'product', label: 'Sản phẩm', className: 'hidden md:table-cell', cellClassName: 'hidden md:table-cell max-w-[200px] truncate' },
  { key: 'amount', label: 'Giá trị', render: (v) => formatCurrency(v) },
  { key: 'commission', label: 'Hoa hồng', render: (v) => <span className="text-success-400 font-medium">{formatCurrency(v)}</span> },
  {
    key: 'status',
    label: 'Trạng thái',
    render: (v) => <Badge status={v} dot>{statusLabels[v] || v}</Badge>,
  },
  {
    key: 'date',
    label: 'Thời gian',
    className: 'hidden lg:table-cell',
    cellClassName: 'hidden lg:table-cell text-surface-500 text-xs',
    render: (v) => formatDateTime(v),
  },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-surface-100">Tổng quan</h1>
        <p className="text-sm text-surface-400 mt-1">Xin chào! Đây là tổng quan hoạt động hôm nay.</p>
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
        {/* Revenue chart — 2/3 width */}
        <Card className="xl:col-span-2" padding="p-4 lg:p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-surface-100">Doanh thu & Hoa hồng</h2>
            <span className="text-xs text-surface-500">12 tháng gần nhất</span>
          </div>
          <RevenueChart data={revenueChartData} />
        </Card>

        {/* Pie chart — 1/3 width */}
        <Card padding="p-4 lg:p-5">
          <h2 className="text-lg font-semibold text-surface-100 mb-4">Phân bổ hoa hồng</h2>
          <CommissionPieChart data={commissionDistribution} />
        </Card>
      </div>

      {/* ──── Top Products ──── */}
      <Card padding="p-4 lg:p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-surface-100">Sản phẩm bán chạy</h2>
          <button className="flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300 transition-colors">
            Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <Table
          columns={[
            { key: 'name', label: 'Sản phẩm', render: (v) => <span className="font-medium text-surface-200">{v}</span> },
            { key: 'category', label: 'Danh mục', className: 'hidden md:table-cell', cellClassName: 'hidden md:table-cell' },
            { key: 'orders', label: 'Đơn hàng', render: (v) => formatNumber(v) },
            { key: 'revenue', label: 'Doanh thu', render: (v) => formatCurrency(v), className: 'hidden sm:table-cell', cellClassName: 'hidden sm:table-cell' },
            { key: 'commission', label: 'Hoa hồng', render: (v) => <span className="text-success-400 font-medium">{formatCurrency(v)}</span> },
            { key: 'rate', label: '% Hoa hồng', render: (v) => <Badge variant="brand">{v}%</Badge> },
          ]}
          data={topProducts}
        />
      </Card>

      {/* ──── Recent Orders ──── */}
      <Card padding="p-4 lg:p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-surface-100">Đơn hàng gần đây</h2>
          <button className="flex items-center gap-1 text-xs text-brand-400 hover:text-brand-300 transition-colors">
            Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <Table columns={orderColumns} data={recentOrders} />
      </Card>
    </div>
  );
}
