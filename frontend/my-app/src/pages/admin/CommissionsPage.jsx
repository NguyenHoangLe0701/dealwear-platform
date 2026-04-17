/**
 * CommissionsPage — commission tracking & payout management.
 */
import { useState, useMemo } from 'react';
import { Search, Filter, DollarSign, Clock, CheckCircle2 } from 'lucide-react';
import { Card, Badge, Table } from '../../components/ui';
import { mockCommissions } from '../../constants/dashboardData';
import { formatCurrency, formatDate } from '../../utils/formatters';

const statusLabels = { paid: 'Đã thanh toán', pending: 'Chờ thanh toán', processing: 'Đang xử lý' };
const statusFilters = ['Tất cả', 'paid', 'pending', 'processing'];
const filterLabels = { 'Tất cả': 'Tất cả', paid: 'Đã thanh toán', pending: 'Chờ thanh toán', processing: 'Đang xử lý' };

export default function CommissionsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tất cả');

  const filtered = useMemo(() => {
    return mockCommissions.filter((c) => {
      const matchSearch =
        c.orderId.toLowerCase().includes(search.toLowerCase()) ||
        c.product.toLowerCase().includes(search.toLowerCase()) ||
        c.affiliate.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'Tất cả' || c.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [search, statusFilter]);

  const totalPaid = mockCommissions.filter((c) => c.status === 'paid').reduce((s, c) => s + c.amount, 0);
  const totalPending = mockCommissions.filter((c) => c.status === 'pending').reduce((s, c) => s + c.amount, 0);
  const totalAll = mockCommissions.reduce((s, c) => s + c.amount, 0);

  const columns = [
    { key: 'orderId', label: 'Mã đơn', render: (v) => <span className="font-mono text-surface-200">{v}</span> },
    { key: 'product', label: 'Sản phẩm', render: (v) => <span className="text-surface-200">{v}</span>, className: 'hidden md:table-cell', cellClassName: 'hidden md:table-cell' },
    { key: 'affiliate', label: 'Affiliate', render: (v) => <span className="text-surface-300">{v}</span> },
    { key: 'rate', label: '% Hoa hồng', render: (v) => <Badge variant="brand">{v}%</Badge> },
    { key: 'amount', label: 'Số tiền', render: (v) => <span className="text-success-400 font-semibold">{formatCurrency(v)}</span> },
    { key: 'status', label: 'Trạng thái', render: (v) => <Badge status={v} dot>{statusLabels[v]}</Badge> },
    { key: 'date', label: 'Ngày', className: 'hidden lg:table-cell', cellClassName: 'hidden lg:table-cell text-xs text-surface-500', render: (v) => formatDate(v) },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-surface-100">Quản lý hoa hồng</h1>
        <p className="text-sm text-surface-400 mt-1">Theo dõi hoa hồng và thanh toán cho affiliates</p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-600 to-brand-400" />
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-500/15 flex items-center justify-center"><DollarSign className="w-5 h-5 text-brand-400" /></div>
            <div>
              <p className="text-sm text-surface-400">Tổng hoa hồng</p>
              <p className="text-xl font-bold text-surface-100">{formatCurrency(totalAll)}</p>
            </div>
          </div>
        </Card>
        <Card className="relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-success-600 to-success-400" />
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-success-500/15 flex items-center justify-center"><CheckCircle2 className="w-5 h-5 text-success-400" /></div>
            <div>
              <p className="text-sm text-surface-400">Đã thanh toán</p>
              <p className="text-xl font-bold text-success-400">{formatCurrency(totalPaid)}</p>
            </div>
          </div>
        </Card>
        <Card className="relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-warning-600 to-warning-400" />
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-warning-500/15 flex items-center justify-center"><Clock className="w-5 h-5 text-warning-400" /></div>
            <div>
              <p className="text-sm text-surface-400">Chờ thanh toán</p>
              <p className="text-xl font-bold text-warning-400">{formatCurrency(totalPending)}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card padding="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm theo mã đơn, sản phẩm, affiliate..." className="w-full pl-10 pr-4 py-2 text-sm rounded-lg bg-surface-800/60 border border-surface-700 text-surface-200 placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all" />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            <Filter className="w-4 h-4 text-surface-500 flex-shrink-0" />
            {statusFilters.map((s) => (
              <button key={s} onClick={() => setStatusFilter(s)} className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-all ${statusFilter === s ? 'bg-brand-600 text-white' : 'bg-surface-700/50 text-surface-400 hover:text-surface-200 hover:bg-surface-700'}`}>
                {filterLabels[s]}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <Card padding="p-0">
        <Table columns={columns} data={filtered} emptyMessage="Không tìm thấy hoa hồng" />
      </Card>
    </div>
  );
}
