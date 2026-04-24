/**
 * CampaignsPage — Full CRUD campaign management with product linking.
 * Campaigns created here appear as promotional banners on the public website.
 */
import { useState, useMemo, useCallback } from 'react';
import {
  Plus, Search, Edit2, Trash2, Target, TrendingUp, MousePointerClick,
  CalendarDays, Filter, Eye, Power, PowerOff, AlertTriangle, Megaphone,
  Link2, Package, ExternalLink, DollarSign, BarChart3,
} from 'lucide-react';
import { Card, Button, Badge, Modal, Input } from '../../components/ui';
import { useCampaigns } from '../../store/CampaignContext';
import { useProducts } from '../../store/ProductContext';
import { formatCurrency, formatNumber, formatDate } from '../../utils/formatters';

const platformOptions = ['TikTok', 'Facebook', 'Instagram', 'Website', 'Zalo', 'YouTube', 'Google Ads', 'Khác'];
const statusLabels = { active: 'Đang chạy', paused: 'Tạm dừng', completed: 'Kết thúc', scheduled: 'Đã lên lịch' };
const filterStatuses = ['Tất cả', 'active', 'paused', 'completed'];

const EMPTY_FORM = {
  name: '', platform: 'TikTok', status: 'active', budget: '', description: '',
  startDate: '', endDate: '', targetConversions: '', linkedProducts: [],
};

export default function CampaignsPage() {
  const { campaigns, stats, addCampaign, updateCampaign, deleteCampaign, toggleCampaignStatus } = useCampaigns();
  const { products } = useProducts();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tất cả');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState(null);
  const [viewingCampaign, setViewingCampaign] = useState(null);
  const [deletingCampaign, setDeletingCampaign] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const filtered = useMemo(() => {
    return campaigns.filter((c) => {
      const matchSearch = c.name.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'Tất cả' || c.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [campaigns, search, statusFilter]);

  const setField = useCallback((k, v) => setForm((p) => ({ ...p, [k]: v })), []);

  const openAdd = () => { setEditingCampaign(null); setForm(EMPTY_FORM); setModalOpen(true); };
  const openEdit = (c) => {
    setEditingCampaign(c);
    setForm({
      name: c.name || '', platform: c.platform || 'TikTok', status: c.status || 'active',
      budget: c.budget || '', description: c.description || '',
      startDate: c.startDate || '', endDate: c.endDate || '',
      targetConversions: c.targetConversions || '', linkedProducts: c.linkedProducts || [],
    });
    setModalOpen(true);
  };
  const openDetail = (c) => { setViewingCampaign(c); setDetailModalOpen(true); };
  const openDelete = (c) => { setDeletingCampaign(c); setDeleteModalOpen(true); };

  const handleSave = () => {
    const data = { ...form, budget: Number(form.budget) || 0, targetConversions: Number(form.targetConversions) || 0 };
    if (editingCampaign) { updateCampaign(editingCampaign.id, data); }
    else { addCampaign(data); }
    setModalOpen(false);
  };

  const confirmDelete = () => { if (deletingCampaign) deleteCampaign(deletingCampaign.id); setDeleteModalOpen(false); };
  const toggleProduct = (pid) => {
    setForm((p) => ({
      ...p, linkedProducts: p.linkedProducts.includes(pid)
        ? p.linkedProducts.filter((id) => id !== pid)
        : [...p.linkedProducts, pid],
    }));
  };

  const isValid = form.name && form.startDate;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-100">Chiến dịch Marketing</h1>
          <p className="text-sm text-surface-400 mt-1">Tạo & quản lý chiến dịch — hiển thị trực tiếp trên website công khai</p>
        </div>
        <Button icon={Plus} onClick={openAdd}>Tạo chiến dịch</Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { icon: Target, label: 'Đang hoạt động', value: stats.active, color: 'text-brand-400', bg: 'bg-brand-500/10 border-brand-500/20' },
          { icon: MousePointerClick, label: 'Tổng clicks', value: formatNumber(stats.totalClicks), color: 'text-info-400', bg: 'bg-info-500/10 border-info-500/20' },
          { icon: TrendingUp, label: 'Chuyển đổi', value: formatNumber(stats.totalConversions), color: 'text-success-400', bg: 'bg-success-500/10 border-success-500/20' },
          { icon: DollarSign, label: 'Doanh thu', value: formatCurrency(stats.totalRevenue), color: 'text-warning-400', bg: 'bg-warning-500/10 border-warning-500/20' },
        ].map((s) => (
          <div key={s.label} className={`p-4 rounded-xl border ${s.bg} transition-all`}>
            <div className="flex items-center gap-2 mb-2">
              <s.icon className={`w-4 h-4 ${s.color}`} />
              <p className="text-xs text-surface-400 font-medium">{s.label}</p>
            </div>
            <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <Card padding="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm chiến dịch..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg bg-surface-800/60 border border-surface-700 text-surface-200 placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all" />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-surface-500 flex-shrink-0" />
            {filterStatuses.map((s) => (
              <button key={s} onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-all ${statusFilter === s ? 'bg-brand-600 text-white' : 'bg-surface-700/50 text-surface-400 hover:text-surface-200 hover:bg-surface-700'}`}>
                {s === 'Tất cả' ? s : statusLabels[s] || s}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Campaign Table */}
      <Card padding="p-0">
        {filtered.length === 0 ? (
          <div className="py-16 text-center">
            <Megaphone className="w-12 h-12 text-surface-600 mx-auto mb-3" />
            <p className="text-surface-400 font-medium">Chưa có chiến dịch nào</p>
            <p className="text-surface-500 text-sm mt-1">Tạo chiến dịch đầu tiên để bắt đầu</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-700/50">
                  {['Chiến dịch', 'Nền tảng', 'Trạng thái', 'Ngân sách', 'Clicks', 'Chuyển đổi', 'Doanh thu', 'Sản phẩm', 'Thao tác'].map((h, i) => (
                    <th key={h} className={`text-left px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider ${i >= 3 && i <= 5 ? 'hidden lg:table-cell' : ''} ${i === 7 ? 'hidden xl:table-cell' : ''}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-800/50">
                {filtered.map((c) => {
                  const linkedCount = (c.linkedProducts || []).length;
                  const budgetPct = c.budget > 0 ? Math.min(100, ((c.spent || 0) / c.budget) * 100) : 0;
                  return (
                    <tr key={c.id} className="hover:bg-surface-800/30 transition-colors group">
                      <td className="px-4 py-3">
                        <div>
                          <p className="font-semibold text-surface-200">{c.name}</p>
                          <p className="text-xs text-surface-500 mt-0.5">{formatDate(c.startDate)} — {formatDate(c.endDate)}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-1 text-xs font-medium bg-surface-700/50 text-surface-300 rounded-md">{c.platform}</span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge status={c.status === 'paused' ? 'pending' : c.status} dot>{statusLabels[c.status] || c.status}</Badge>
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell">
                        {c.budget > 0 ? (
                          <div>
                            <p className="text-surface-200 text-xs">{formatCurrency(c.budget)}</p>
                            <div className="w-20 bg-surface-700 rounded-full h-1.5 mt-1">
                              <div className="bg-brand-500 h-1.5 rounded-full transition-all" style={{ width: `${budgetPct}%` }} />
                            </div>
                          </div>
                        ) : <span className="text-surface-600 text-xs">Organic</span>}
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell font-medium text-surface-300">{formatNumber(c.clicks)}</td>
                      <td className="px-4 py-3 hidden lg:table-cell font-medium text-surface-300">{formatNumber(c.conversions)}</td>
                      <td className="px-4 py-3"><span className="text-success-400 font-semibold">{formatCurrency(c.revenue)}</span></td>
                      <td className="px-4 py-3 hidden xl:table-cell">
                        {linkedCount > 0 ? (
                          <span className="px-2 py-1 text-xs font-medium bg-brand-500/10 text-brand-400 rounded-md">{linkedCount} SP</span>
                        ) : <span className="text-surface-600 text-xs">—</span>}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => openDetail(c)} className="p-2 rounded-lg text-surface-400 hover:text-info-400 hover:bg-surface-700 transition-colors" title="Xem chi tiết"><Eye className="w-4 h-4" /></button>
                          <button onClick={() => toggleCampaignStatus(c.id)} className={`p-2 rounded-lg transition-colors ${c.status === 'active' ? 'text-success-400 hover:text-warning-400 hover:bg-surface-700' : 'text-surface-400 hover:text-success-400 hover:bg-surface-700'}`}
                            title={c.status === 'active' ? 'Tạm dừng' : 'Kích hoạt'}>
                            {c.status === 'active' ? <Power className="w-4 h-4" /> : <PowerOff className="w-4 h-4" />}
                          </button>
                          <button onClick={() => openEdit(c)} className="p-2 rounded-lg text-surface-400 hover:text-brand-400 hover:bg-surface-700 transition-colors" title="Sửa"><Edit2 className="w-4 h-4" /></button>
                          <button onClick={() => openDelete(c)} className="p-2 rounded-lg text-surface-400 hover:text-danger-400 hover:bg-surface-700 transition-colors" title="Xóa"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* ── Detail Modal ── */}
      <Modal isOpen={detailModalOpen} onClose={() => setDetailModalOpen(false)} title="Chi tiết chiến dịch" size="lg">
        {viewingCampaign && (
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-brand-500/15 flex items-center justify-center"><Megaphone className="w-6 h-6 text-brand-400" /></div>
              <div>
                <h3 className="text-lg font-bold text-surface-100">{viewingCampaign.name}</h3>
                <p className="text-sm text-surface-400">{viewingCampaign.platform} · {statusLabels[viewingCampaign.status]}</p>
              </div>
            </div>
            {viewingCampaign.description && <p className="text-sm text-surface-300 bg-surface-800/50 p-4 rounded-xl">{viewingCampaign.description}</p>}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Clicks', value: formatNumber(viewingCampaign.clicks), color: 'text-info-400' },
                { label: 'Chuyển đổi', value: formatNumber(viewingCampaign.conversions), color: 'text-success-400' },
                { label: 'Tỷ lệ CR', value: `${viewingCampaign.conversionRate}%`, color: 'text-brand-400' },
                { label: 'Doanh thu', value: formatCurrency(viewingCampaign.revenue), color: 'text-warning-400' },
              ].map((m) => (
                <div key={m.label} className="p-3 bg-surface-800/50 rounded-xl text-center">
                  <p className="text-xs text-surface-500">{m.label}</p>
                  <p className={`text-lg font-bold mt-1 ${m.color}`}>{m.value}</p>
                </div>
              ))}
            </div>
            {(viewingCampaign.linkedProducts || []).length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-surface-300 mb-3">Sản phẩm liên kết</h4>
                <div className="space-y-2">
                  {viewingCampaign.linkedProducts.map((pid) => {
                    const p = products.find((pr) => pr.id === pid);
                    if (!p) return null;
                    return (
                      <div key={pid} className="flex items-center gap-3 p-2.5 bg-surface-800/30 rounded-xl">
                        {p.imageUrl && <img src={p.imageUrl} alt="" className="w-10 h-10 rounded-lg object-cover" />}
                        <div className="flex-1 min-w-0"><p className="text-sm font-medium text-surface-200 truncate">{p.name}</p><p className="text-xs text-surface-500">{formatCurrency(p.price)}</p></div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* ── Add/Edit Modal ── */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingCampaign ? 'Chỉnh sửa chiến dịch' : 'Tạo chiến dịch mới'} size="xl"
        footer={<><Button variant="ghost" onClick={() => setModalOpen(false)}>Hủy</Button><Button onClick={handleSave} disabled={!isValid}>{editingCampaign ? 'Cập nhật' : 'Tạo chiến dịch'}</Button></>}>
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input id="camp-name" label="Tên chiến dịch *" value={form.name} onChange={(e) => setField('name', e.target.value)} placeholder="VD: tiktok_review_summer" className="sm:col-span-2" />
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-surface-300">Nền tảng</label>
              <select value={form.platform} onChange={(e) => setField('platform', e.target.value)}
                className="w-full rounded-lg border border-surface-700 bg-surface-800/60 text-surface-100 text-sm py-2.5 px-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all">
                {platformOptions.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-surface-300">Trạng thái</label>
              <select value={form.status} onChange={(e) => setField('status', e.target.value)}
                className="w-full rounded-lg border border-surface-700 bg-surface-800/60 text-surface-100 text-sm py-2.5 px-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all">
                <option value="active">Đang chạy</option><option value="paused">Tạm dừng</option><option value="scheduled">Đã lên lịch</option>
              </select>
            </div>
            <Input id="camp-start" label="Ngày bắt đầu *" type="date" value={form.startDate} onChange={(e) => setField('startDate', e.target.value)} />
            <Input id="camp-end" label="Ngày kết thúc" type="date" value={form.endDate} onChange={(e) => setField('endDate', e.target.value)} />
            <Input id="camp-budget" label="Ngân sách (₫)" type="number" value={form.budget} onChange={(e) => setField('budget', e.target.value)} placeholder="0 = Organic" />
            <Input id="camp-target" label="Mục tiêu chuyển đổi" type="number" value={form.targetConversions} onChange={(e) => setField('targetConversions', e.target.value)} placeholder="500" />
          </div>
          <div>
            <label className="text-sm font-medium text-surface-300 block mb-1.5">Mô tả chiến dịch</label>
            <textarea value={form.description} onChange={(e) => setField('description', e.target.value)} rows={2} placeholder="Mô tả mục tiêu, kênh, đối tượng..."
              className="w-full rounded-lg border border-surface-700 bg-surface-800/60 text-surface-100 text-sm py-2.5 px-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 placeholder:text-surface-500 resize-none" />
          </div>
          {/* Product Linking */}
          <div>
            <label className="text-sm font-medium text-surface-300 flex items-center gap-2 mb-3">
              <Link2 className="w-4 h-4 text-brand-400" />Gắn sản phẩm vào chiến dịch
              <span className="text-xs text-surface-500">({form.linkedProducts.length} đã chọn)</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[200px] overflow-y-auto pr-1">
              {products.filter((p) => p.status === 'active').map((p) => {
                const selected = form.linkedProducts.includes(p.id);
                return (
                  <button key={p.id} type="button" onClick={() => toggleProduct(p.id)}
                    className={`flex items-center gap-3 p-2.5 rounded-xl border text-left transition-all ${selected ? 'border-brand-500/50 bg-brand-500/10' : 'border-surface-700 bg-surface-800/30 hover:border-surface-600'}`}>
                    {p.imageUrl ? <img src={p.imageUrl} alt="" className="w-9 h-9 rounded-lg object-cover flex-shrink-0" /> :
                      <div className="w-9 h-9 rounded-lg bg-surface-700 flex items-center justify-center flex-shrink-0"><Package className="w-4 h-4 text-surface-500" /></div>}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-surface-200 truncate">{p.name}</p>
                      <p className="text-xs text-surface-500">{formatCurrency(p.price)}</p>
                    </div>
                    {selected && <div className="w-5 h-5 bg-brand-500 rounded-full flex items-center justify-center flex-shrink-0"><svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg></div>}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-surface-500 mt-2">💡 Sản phẩm được gắn sẽ hiển thị trong banner chiến dịch trên website</p>
          </div>
        </div>
      </Modal>

      {/* ── Delete Modal ── */}
      <Modal isOpen={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} title="Xác nhận xóa" size="sm"
        footer={<><Button variant="ghost" onClick={() => setDeleteModalOpen(false)}>Hủy</Button><button onClick={confirmDelete} className="px-4 py-2 text-sm font-semibold bg-danger-500 hover:bg-danger-600 text-white rounded-lg transition-colors">Xóa vĩnh viễn</button></>}>
        <div className="text-center py-4">
          <div className="w-14 h-14 mx-auto mb-4 bg-danger-500/10 rounded-2xl flex items-center justify-center"><AlertTriangle className="w-7 h-7 text-danger-400" /></div>
          <p className="text-surface-200 font-medium mb-2">Xóa chiến dịch "{deletingCampaign?.name}"?</p>
          <p className="text-xs text-surface-500">Chiến dịch sẽ bị xóa khỏi hệ thống và website. Không thể hoàn tác.</p>
        </div>
      </Modal>
    </div>
  );
}
