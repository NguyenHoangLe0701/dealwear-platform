/**
 * CampaignsPage — marketing campaign management.
 */
import { useState } from 'react';
import { Plus, Target, TrendingUp, MousePointerClick, CalendarDays } from 'lucide-react';
import { Card, Badge, Table, Button, Modal, Input } from '../../components/ui';
import { mockCampaigns } from '../../constants/dashboardData';
import { formatCurrency, formatDate, formatNumber } from '../../utils/formatters';

const statusLabels = { active: 'Đang chạy', scheduled: 'Đã lên lịch', completed: 'Kết thúc' };

export default function CampaignsPage() {
  const [modalOpen, setModalOpen] = useState(false);

  const activeCampaigns = mockCampaigns.filter((c) => c.status === 'active').length;
  const totalClicks = mockCampaigns.reduce((s, c) => s + c.clicks, 0);
  const totalConversions = mockCampaigns.reduce((s, c) => s + c.conversions, 0);

  const columns = [
    {
      key: 'name',
      label: 'Chiến dịch',
      render: (v, row) => (
        <div>
          <p className="font-medium text-surface-200">{v}</p>
          <p className="text-xs text-surface-500 mt-0.5">
            {formatDate(row.startDate)} — {formatDate(row.endDate)}
          </p>
        </div>
      ),
    },
    { key: 'status', label: 'Trạng thái', render: (v) => <Badge status={v} dot>{statusLabels[v]}</Badge> },
    {
      key: 'budget', label: 'Ngân sách',
      className: 'hidden md:table-cell', cellClassName: 'hidden md:table-cell',
      render: (v, row) => (
        <div>
          <p className="text-surface-200">{formatCurrency(v)}</p>
          <div className="w-full bg-surface-700 rounded-full h-1.5 mt-1.5">
            <div className="bg-brand-500 h-1.5 rounded-full" style={{ width: `${Math.min(100, (row.spent / v) * 100)}%` }} />
          </div>
        </div>
      ),
    },
    { key: 'clicks', label: 'Clicks', render: (v) => formatNumber(v), className: 'hidden lg:table-cell', cellClassName: 'hidden lg:table-cell' },
    { key: 'conversions', label: 'Chuyển đổi', render: (v) => formatNumber(v) },
    { key: 'revenue', label: 'Doanh thu', render: (v) => <span className="text-success-400 font-medium">{formatCurrency(v)}</span> },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-100">Chiến dịch Marketing</h1>
          <p className="text-sm text-surface-400 mt-1">Quản lý link affiliate và chiến dịch</p>
        </div>
        <Button icon={Plus} onClick={() => setModalOpen(true)}>Tạo chiến dịch</Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-500/15 flex items-center justify-center"><Target className="w-5 h-5 text-brand-400" /></div>
            <div><p className="text-sm text-surface-400">Đang hoạt động</p><p className="text-xl font-bold text-surface-100">{activeCampaigns}</p></div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-info-500/15 flex items-center justify-center"><MousePointerClick className="w-5 h-5 text-info-400" /></div>
            <div><p className="text-sm text-surface-400">Tổng clicks</p><p className="text-xl font-bold text-surface-100">{formatNumber(totalClicks)}</p></div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-success-500/15 flex items-center justify-center"><TrendingUp className="w-5 h-5 text-success-400" /></div>
            <div><p className="text-sm text-surface-400">Chuyển đổi</p><p className="text-xl font-bold text-success-400">{formatNumber(totalConversions)}</p></div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-warning-500/15 flex items-center justify-center"><CalendarDays className="w-5 h-5 text-warning-400" /></div>
            <div><p className="text-sm text-surface-400">Tổng chiến dịch</p><p className="text-xl font-bold text-surface-100">{mockCampaigns.length}</p></div>
          </div>
        </Card>
      </div>

      <Card padding="p-0">
        <Table columns={columns} data={mockCampaigns} />
      </Card>

      {/* Create campaign modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Tạo chiến dịch mới" size="lg" footer={<><Button variant="ghost" onClick={() => setModalOpen(false)}>Hủy</Button><Button onClick={() => setModalOpen(false)}>Tạo chiến dịch</Button></>}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input id="camp-name" label="Tên chiến dịch" placeholder="Flash Sale Mùa Hè" className="sm:col-span-2" />
          <Input id="camp-start" label="Ngày bắt đầu" type="date" />
          <Input id="camp-end" label="Ngày kết thúc" type="date" />
          <Input id="camp-budget" label="Ngân sách (VNĐ)" type="number" placeholder="5000000" />
          <Input id="camp-target" label="Mục tiêu chuyển đổi" type="number" placeholder="500" />
          <div className="sm:col-span-2">
            <label className="text-sm font-medium text-surface-300 mb-1.5 block">Mô tả</label>
            <textarea rows={3} placeholder="Mô tả chiến dịch..." className="w-full rounded-lg border border-surface-700 bg-surface-800/60 text-surface-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 placeholder:text-surface-500 resize-none" />
          </div>
        </div>
      </Modal>
    </div>
  );
}
