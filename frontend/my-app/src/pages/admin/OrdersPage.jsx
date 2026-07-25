/**
 * OrdersPage — order management with filtering & status tracking.
 */
import { useState } from 'react';
import { Search, Filter } from 'lucide-react';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Table from '../../components/ui/Table';
import { recentOrders } from '../../constants/dashboardData';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

const statusLabels = { completed: 'Hoàn thành', pending: 'Chờ xử lý', processing: 'Đang xử lý', cancelled: 'Đã hủy' };
const statusFilters = ['Tất cả', 'completed', 'pending', 'processing', 'cancelled'];
const filterLabels = { 'Tất cả': 'Tất cả', completed: 'Hoàn thành', pending: 'Chờ xử lý', processing: 'Đang xử lý', cancelled: 'Đã hủy' };

export default function OrdersPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tất cả');

  const filtered = (() => {
    return recentOrders.filter((o) => {
      const matchSearch =
        o.id?.toLowerCase().includes(search.toLowerCase()) ||
        o.customer?.toLowerCase().includes(search.toLowerCase()) ||
        o.product?.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'Tất cả' || o.status === statusFilter;
      return matchSearch && matchStatus;
    });
  })();

  const columns = [
    { key: 'id', label: 'Mã đơn', render: (v) => <span className="font-mono text-surface-200 font-medium">{v}</span> },
    { key: 'customer', label: 'Khách hàng', render: (v) => <span className="text-surface-200">{v}</span> },
    { key: 'product', label: 'Sản phẩm', className: 'hidden md:table-cell', cellClassName: 'hidden md:table-cell max-w-[180px] truncate' },
    { key: 'amount', label: 'Giá trị', render: (v) => formatCurrency(v) },
    { key: 'commission', label: 'Hoa hồng', render: (v) => <span className="text-success-400 font-medium">{formatCurrency(v)}</span> },
    { key: 'status', label: 'Trạng thái', render: (v) => <Badge status={v} dot>{statusLabels[v]}</Badge> },
    { key: 'date', label: 'Thời gian', className: 'hidden lg:table-cell', cellClassName: 'hidden lg:table-cell text-xs text-surface-500', render: (v) => formatDateTime(v) },
  ];

  // Summary stats
  const totalRevenue = recentOrders.reduce((s, o) => s + o.amount, 0);
  const totalCommission = recentOrders.reduce((s, o) => s + o.commission, 0);
  const completedCount = recentOrders.filter((o) => o.status === 'completed').length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-surface-100">Quản lý đơn hàng e-commerce</h1>
          <span className="px-2.5 py-0.5 text-xs font-semibold bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-full">Legacy System</span>
        </div>
        <p className="text-sm text-surface-400 mt-1">
          Hệ thống cũ dành cho bán hàng trực tiếp. Với mô hình Pro Affiliate (Traffic Aggregator), vui lòng xem đối soát tại <a href="/admin/commissions" className="text-brand-400 hover:underline font-medium">Hoa hồng & Đối soát</a>.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <p className="text-sm text-surface-400">Tổng doanh thu</p>
          <p className="text-xl font-bold text-surface-100 mt-1">{formatCurrency(totalRevenue)}</p>
        </Card>
        <Card>
          <p className="text-sm text-surface-400">Tổng hoa hồng</p>
          <p className="text-xl font-bold text-success-400 mt-1">{formatCurrency(totalCommission)}</p>
        </Card>
        <Card>
          <p className="text-sm text-surface-400">Đơn hoàn thành</p>
          <p className="text-xl font-bold text-surface-100 mt-1">{completedCount}/{recentOrders.length}</p>
        </Card>
      </div>

      {/* Filters */}
      <Card padding="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
            <input
              type="text"
              value={search}
              aria-label="Tìm kiếm đơn hàng"
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo mã đơn, khách hàng, sản phẩm..."
              className="w-full pl-10 pr-4 py-2 text-sm rounded-lg bg-surface-800/60 border border-surface-700 text-surface-200 placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            <Filter className="w-4 h-4 text-surface-500 shrink-0" />
            {statusFilters.map((s) => (
              <button type="button"
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition ${
                  statusFilter === s
                    ? 'bg-brand-600 text-white'
                    : 'bg-surface-700/50 text-surface-400 hover:text-surface-200 hover:bg-surface-700'
                }`}
              >
                {filterLabels[s]}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card padding="p-0">
        <Table columns={columns} data={filtered} emptyMessage="Không có đơn hàng truyền thống (Hệ thống đang chạy ở mô hình Pure Affiliate)" />
      </Card>
    </div>
  );
}
