/**
 * CampaignsPage — Full CRUD campaign management with product linking.
 * Campaigns created here appear as promotional banners on the public website.
 */
import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import {
  Plus, Search, Edit2, Trash2, Target, TrendingUp, MousePointerClick,
  Filter, Eye, Power, PowerOff, AlertTriangle, Megaphone,
  Link2, Package, DollarSign, Mail, Send, Copy, Check, ChevronDown
} from 'lucide-react';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import Dropdown from '../../components/ui/Dropdown';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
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

const UserList = ({ fetchingUsers, filteredUsersForEmail, selectedUserIds, setSelectedUserIds }) => {
  if (fetchingUsers) return <div className="p-4 text-center text-surface-500 text-xs">Đang tải danh sách...</div>;
  if (filteredUsersForEmail.length === 0) return <div className="p-4 text-center text-surface-500 text-xs">Không tìm thấy người dùng</div>;
  return filteredUsersForEmail.map(u => (
    <label key={u.id} htmlFor={`user-chk-${u.id}`} aria-label={`Chọn ${u.email}`} className="flex items-center gap-3 p-2 rounded hover:bg-surface-800 cursor-pointer transition-colors group">
      <input 
        id={`user-chk-${u.id}`}
        type="checkbox" 
        className="rounded border-surface-600 bg-surface-800 text-brand-500 focus:ring-brand-500/50"
        checked={selectedUserIds.includes(u.id)}
        onChange={(e) => {
          if (e.target.checked) setSelectedUserIds([...selectedUserIds, u.id]);
          else setSelectedUserIds(selectedUserIds.filter(id => id !== u.id));
        }}
      />
      <div className="min-w-0">
        <p className="text-xs font-medium text-surface-200 truncate group-hover:text-brand-400 transition-colors">{u.email}</p>
        <p className="text-[10px] text-surface-500 truncate">{u.fullName || 'Thành viên'}</p>
      </div>
    </label>
  ));
};

export default function CampaignsPage() {
  const { campaigns, stats, addCampaign, updateCampaign, deleteCampaign, toggleCampaignStatus } = useCampaigns();
  const { fetchProductsApi } = useProducts();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    let active = true;
    fetchProductsApi({ page: 0, size: 200 }).then(res => {
      if (active && res.success) {
        setProducts(res.data.content || []);
      }
    });
    return () => { active = false; };
  }, [fetchProductsApi]);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Tất cả');
  const [productSearch, setProductSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState(null);
  const [viewingCampaign, setViewingCampaign] = useState(null);
  const [deletingCampaign, setDeletingCampaign] = useState(null);
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [emailingCampaign, setEmailingCampaign] = useState(null);
  const [users, setUsers] = useState([]);
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [fetchingUsers, setFetchingUsers] = useState(false);
  const [emailForm, setEmailForm] = useState({ subject: '', message: '' });
  const [emailUserSearch, setEmailUserSearch] = useState('');
  const [sendingEmail, setSendingEmail] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [toast, setToast] = useState(null);
  const [copiedLinkMap, setCopiedLinkMap] = useState({});

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleCopyTrackingLink = (campaign, product) => {
    const domain = globalThis.location.origin; // or a fixed domain like "https://dealwear.vn"
    const url = `${domain}/api/v1/affiliates/products/${product.id}/redirect?utm_source=${encodeURIComponent(campaign.platform)}&utm_campaign=${campaign.id}`;
    navigator.clipboard.writeText(url);
    setCopiedLinkMap(prev => ({ ...prev, [product.id]: true }));
    showToast("Đã copy link thành công!");
    setTimeout(() => {
      setCopiedLinkMap(prev => ({ ...prev, [product.id]: false }));
    }, 2000);
  };

  const filtered = (() => {
    return campaigns.filter((c) => {
      const matchSearch = c.name.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'Tất cả' || c.status === statusFilter;
      return matchSearch && matchStatus;
    });
  })();

  const filteredUsersForEmail = (() => {
    if (!emailUserSearch) return users;
    const lower = emailUserSearch.toLowerCase();
    return users.filter(u => 
      u.email.toLowerCase().includes(lower) || 
      (u.fullName?.toLowerCase().includes(lower))
    );
  })();

  const setField = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const openAdd = () => { setEditingCampaign(null); setForm(EMPTY_FORM); setProductSearch(''); setModalOpen(true); };
  const openEdit = (c) => {
    setEditingCampaign(c);
    setProductSearch('');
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
  const openEmail = async (c) => { 
    setEmailingCampaign(c); 
    setEmailForm({
      subject: `🔥 DEAL HOT: ${c.name} 🔥`,
      message: c.description || "Đừng bỏ lỡ các sản phẩm nổi bật nhất hôm nay!"
    });
    setSelectedUserIds([]);
    setEmailUserSearch('');
    setEmailModalOpen(true); 
    
    if (users.length === 0) {
      setFetchingUsers(true);
      try {
        const response = await api.get('/users', { params: { size: 1000 } });
        const fetchedUsers = response.data?.data || [];
        // Lọc bỏ tài khoản bị khóa/xóa/cấm
        const activeUsers = fetchedUsers.filter(u => {
          if (u.deletedAt) return false;
          const s = (u.status || '').toUpperCase();
          return s !== 'DELETED' && s !== 'SUSPENDED' && s !== 'BANNED';
        });
        setUsers(activeUsers);
      } catch (e) {
        console.error("Failed to fetch users", e);
      }
      setFetchingUsers(false);
    }
  };

  const handleSendEmail = async () => {
    if (selectedUserIds.length === 0) {
      showToast("Vui lòng chọn ít nhất 1 người dùng để gửi email.", "error");
      return;
    }

    try {
      setSendingEmail(true);
      const selectedProducts = (emailingCampaign.linkedProducts || []).flatMap(pid => {
        const p = products.find(pr => pr.id === pid);
        return p ? [{
          name: p.name,
          description: p.description || p.name,
          imageUrl: p.imageUrl || "https://dealwear.vn/placeholder.png",
          affiliateUrl: `https://dealwear.vn/product/${p.id}`
        }] : [];
      });

      if (selectedProducts.length === 0) {
        showToast("Chiến dịch chưa có sản phẩm. Vui lòng thêm sản phẩm trước khi gửi mail.", "error");
        setSendingEmail(false);
        return;
      }

      const recipients = users.flatMap(u => selectedUserIds.includes(u.id) ? [{ userId: String(u.id), email: u.email }] : []);

      const payload = {
        subject: emailForm.subject,
        message: emailForm.message,
        campaignUrl: `https://dealwear.vn/campaigns/${emailingCampaign.id}`,
        products: selectedProducts,
        recipients: recipients
      };

      await api.post("/admin/notifications/campaign", payload);
      setEmailModalOpen(false);
      showToast(`Đã lên lịch gửi Email chiến dịch cho ${recipients.length} người!`);
    } catch (error) {
      showToast("Lỗi gửi email: " + (error.response?.data?.message || error.message), "error");
    }
      setSendingEmail(false);
  };

  const handleSave = () => {
    if (!form.name || !form.name.trim()) {
      return showToast("Vui lòng nhập tên chiến dịch trước khi lưu!", "error");
    }
    if (!form.startDate) {
      return showToast("Vui lòng chọn Ngày bắt đầu cho chiến dịch!", "error");
    }
    const data = { ...form, budget: Number(form.budget) || 0, targetConversions: Number(form.targetConversions) || 0 };
    if (editingCampaign) { updateCampaign(editingCampaign.id, data); }
    else { addCampaign(data); }
    showToast(editingCampaign ? "Cập nhật chiến dịch thành công!" : "Tạo chiến dịch mới thành công!");
    setModalOpen(false);
  };

  const confirmDelete = () => { 
    if (deletingCampaign) {
      deleteCampaign(deletingCampaign.id); 
    }
    setDeleteModalOpen(false); 
  };
  const toggleProduct = (pid) => {
    setForm((p) => ({
      ...p, linkedProducts: p.linkedProducts.includes(pid)
        ? p.linkedProducts.filter((id) => id !== pid)
        : [...p.linkedProducts, pid],
    }));
  };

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
          <div key={s.label} className={`p-4 rounded-xl border ${s.bg} transition`}>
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
            <input type="text" value={search} aria-label="Tìm chiến dịch" onChange={(e) => setSearch(e.target.value)} placeholder="Tìm chiến dịch..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg bg-surface-800/60 border border-surface-700 text-surface-200 placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition" />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-surface-500 shrink-0" />
            {filterStatuses.map((s) => (
              <button type="button" key={s} onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition ${statusFilter === s ? 'bg-brand-600 text-white' : 'bg-surface-700/50 text-surface-400 hover:text-surface-200 hover:bg-surface-700'}`}>
                {s === 'Tất cả' ? s : statusLabels[s] || s}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Campaign Table */}
      <Card padding="p-0">
        <CampaignTableContent
          filtered={filtered}
          openDetail={openDetail}
          toggleCampaignStatus={toggleCampaignStatus}
          openEdit={openEdit}
          openEmail={openEmail}
          openDelete={openDelete}
          statusLabels={statusLabels}
        />
      </Card>

      {/* ── Detail Modal ── */}
      <CampaignDetailModal
        detailModalOpen={detailModalOpen}
        setDetailModalOpen={setDetailModalOpen}
        viewingCampaign={viewingCampaign}
        statusLabels={statusLabels}
        products={products}
        copiedLinkMap={copiedLinkMap}
        handleCopyTrackingLink={handleCopyTrackingLink}
      />

      {/* ── Add/Edit Modal ── */}
      <CampaignAddEditModal
        modalOpen={modalOpen}
        setModalOpen={setModalOpen}
        editingCampaign={editingCampaign}
        form={form}
        setField={setField}
        platformOptions={platformOptions}
        products={products}
        toggleProduct={toggleProduct}
        handleSave={handleSave}
        productSearch={productSearch}
        setProductSearch={setProductSearch}
      />

      {/* ── Delete Modal ── */}
      <Modal isOpen={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} title="Xác nhận xóa" size="sm"
        footer={<><Button variant="ghost" onClick={() => setDeleteModalOpen(false)}>Hủy</Button><button type="button" onClick={confirmDelete} className="px-4 py-2 text-sm font-semibold bg-danger-500 hover:bg-danger-600 text-white rounded-lg transition-colors">Xóa vĩnh viễn</button></>}>
        <div className="text-center py-4">
          <div className="w-14 h-14 mx-auto mb-4 bg-danger-500/10 rounded-2xl flex items-center justify-center"><AlertTriangle className="w-7 h-7 text-danger-400" /></div>
          <p className="text-surface-200 font-medium mb-2">Xóa chiến dịch "{deletingCampaign?.name}"?</p>
          <p className="text-xs text-surface-500">Chiến dịch sẽ bị xóa khỏi hệ thống và website. Không thể hoàn tác.</p>
        </div>
      </Modal>

      {/* ── Email Modal ── */}
      <CampaignEmailModal
        emailModalOpen={emailModalOpen}
        setEmailModalOpen={setEmailModalOpen}
        sendingEmail={sendingEmail}
        handleSendEmail={handleSendEmail}
        selectedUserIds={selectedUserIds}
        emailingCampaign={emailingCampaign}
        emailForm={emailForm}
        setEmailForm={setEmailForm}
        products={products}
        users={users}
        emailUserSearch={emailUserSearch}
        setEmailUserSearch={setEmailUserSearch}
        setSelectedUserIds={setSelectedUserIds}
        filteredUsersForEmail={filteredUsersForEmail}
        fetchingUsers={fetchingUsers}
      />

      {/* Toast notification */}
      {toast && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-xl shadow-2xl text-sm font-medium transition animate-fade-in ${
          toast.type === 'error'
            ? 'bg-danger-500/90 text-white border border-danger-400/30'
            : 'bg-brand-500/90 text-white border border-brand-400/30'
        }`}>
          {toast.message}
        </div>
      )}
    </div>
  );
}

function CampaignTableContent({ filtered, openDetail, toggleCampaignStatus, openEdit, openEmail, openDelete, statusLabels }) {
  if (filtered.length === 0) {
    return (
      <div className="py-16 text-center">
        <Megaphone className="w-12 h-12 text-surface-600 mx-auto mb-3" />
        <p className="text-surface-400 font-medium">Chưa có chiến dịch nào</p>
        <p className="text-surface-500 text-sm mt-1">Tạo chiến dịch đầu tiên để bắt đầu</p>
      </div>
    );
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-surface-700/50">
            {['Chiến dịch', 'Nền tảng', 'Trạng thái', 'Ngân sách', 'Clicks', 'Chuyển đổi', 'Doanh thu', 'Sản phẩm', 'Thao tác'].map((h, i) => (
              <th key={h} className={`text-left px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider whitespace-nowrap ${i >= 3 && i <= 5 ? 'hidden lg:table-cell' : ''} ${i === 7 ? 'hidden xl:table-cell' : ''}`}>{h}</th>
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
                        <div className="bg-brand-500 h-1.5 rounded-full transition" style={{ width: `${budgetPct}%` }} />
                      </div>
                    </div>
                  ) : <span className="text-surface-600 text-xs">Organic</span>}
                </td>
                <td className="px-4 py-3 hidden lg:table-cell font-medium text-surface-300">{formatNumber(c.clicks)}</td>
                <td className="px-4 py-3 hidden lg:table-cell font-medium text-surface-300">{formatNumber(c.conversions)}</td>
                <td className="px-4 py-3"><span className="text-success-400 font-semibold">{formatCurrency(c.revenue)}</span></td>
                <td className="px-4 py-3 hidden xl:table-cell">
                  {linkedCount > 0 ? (
                    <span className="text-brand-400 font-bold text-xs">{linkedCount} SP</span>
                  ) : <span className="text-surface-600 text-xs">—</span>}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button type="button" onClick={() => openDetail(c)} className="p-2 rounded-lg text-surface-400 hover:text-info-400 hover:bg-surface-700 transition-colors" title="Xem chi tiết"><Eye className="w-4 h-4" /></button>
                    <button type="button" onClick={() => toggleCampaignStatus(c.id)} className={`p-2 rounded-lg transition-colors ${c.status === 'active' ? 'text-success-400 hover:text-warning-400 hover:bg-surface-700' : 'text-surface-400 hover:text-success-400 hover:bg-surface-700'}`}
                      title={c.status === 'active' ? 'Tạm dừng' : 'Kích hoạt'}>
                      {c.status === 'active' ? <Power className="w-4 h-4" /> : <PowerOff className="w-4 h-4" />}
                    </button>
                    <button type="button" onClick={() => openEdit(c)} className="p-2 rounded-lg text-surface-400 hover:text-brand-400 hover:bg-surface-700 transition-colors" title="Sửa"><Edit2 className="w-4 h-4" /></button>
                    <button type="button" onClick={() => openEmail(c)} className="p-2 rounded-lg text-surface-400 hover:text-brand-400 hover:bg-surface-700 transition-colors" title="Gửi Email"><Mail className="w-4 h-4" /></button>
                    <button type="button" onClick={() => openDelete(c)} className="p-2 rounded-lg text-surface-400 hover:text-danger-400 hover:bg-surface-700 transition-colors" title="Xóa"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function CampaignDetailModal({ detailModalOpen, setDetailModalOpen, viewingCampaign, statusLabels, products, copiedLinkMap, handleCopyTrackingLink }) {
  return (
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
                  const isCopied = copiedLinkMap[pid];
                  return (
                    <div key={pid} className="flex items-center gap-3 p-2.5 bg-surface-800/30 rounded-xl">
                      {p.imageUrl && <img loading="lazy" src={p.imageUrl} alt="" className="w-10 h-10 rounded-lg object-cover" />}
                      <div className="flex-1 min-w-0"><p className="text-sm font-medium text-surface-200 truncate">{p.name}</p><p className="text-xs text-surface-500">{formatCurrency(p.price)}</p></div>
                      <button type="button" 
                        onClick={() => handleCopyTrackingLink(viewingCampaign, p)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                          isCopied ? 'bg-success-500/20 text-success-400' : 'bg-brand-500/10 text-brand-400 hover:bg-brand-500/20'
                        }`}
                      >
                        {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        {isCopied ? 'Đã Copy' : 'Copy Tracking Link'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}

function CampaignAddEditModal({ modalOpen, setModalOpen, editingCampaign, form, setField, platformOptions, products, toggleProduct, handleSave, productSearch, setProductSearch }) {
  return (
    <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingCampaign ? 'Chỉnh sửa chiến dịch' : 'Tạo chiến dịch mới'} size="xl"
      footer={<><Button variant="ghost" onClick={() => setModalOpen(false)}>Hủy</Button><Button onClick={handleSave}>{editingCampaign ? 'Cập nhật' : 'Tạo chiến dịch'}</Button></>}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input id="camp-name" label="Tên chiến dịch *" value={form.name} onChange={(e) => setField('name', e.target.value)} placeholder="VD: tiktok_review_summer" className="sm:col-span-2" />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="camp-platform" className="text-sm font-medium text-surface-300">Nền tảng</label>
            <Dropdown
              align="left"
              className="w-full"
              trigger={
                <div className="w-full flex items-center justify-between rounded-lg border border-surface-700 bg-surface-800/60 text-surface-100 text-sm py-2.5 px-3.5 hover:border-surface-600 transition">
                  <span>{form.platform || 'Chọn nền tảng'}</span>
                  <ChevronDown className="w-4 h-4 text-surface-500" />
                </div>
              }
            >
              {(close) => (
                <div className="py-1">
                  {platformOptions.map((p) => (
                    <Dropdown.Item
                      key={p}
                      onClick={() => { setField('platform', p); close(); }}
                    >
                      <div className={`flex-1 ${form.platform === p ? 'text-brand-400 font-medium' : ''}`}>{p}</div>
                    </Dropdown.Item>
                  ))}
                </div>
              )}
            </Dropdown>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="camp-status" className="text-sm font-medium text-surface-300">Trạng thái</label>
            <Dropdown
              align="left"
              className="w-full"
              trigger={
                <div className="w-full flex items-center justify-between rounded-lg border border-surface-700 bg-surface-800/60 text-surface-100 text-sm py-2.5 px-3.5 hover:border-surface-600 transition">
                  <span>{statusLabels[form.status] || 'Đã lên lịch'}</span>
                  <ChevronDown className="w-4 h-4 text-surface-500" />
                </div>
              }
            >
              {(close) => (
                <div className="py-1">
                  <Dropdown.Item onClick={() => { setField('status', 'active'); close(); }}>
                    <div className={`flex-1 ${form.status === 'active' ? 'text-brand-400 font-medium' : ''}`}>Đang chạy</div>
                  </Dropdown.Item>
                  <Dropdown.Item onClick={() => { setField('status', 'paused'); close(); }}>
                    <div className={`flex-1 ${form.status === 'paused' ? 'text-brand-400 font-medium' : ''}`}>Tạm dừng</div>
                  </Dropdown.Item>
                  <Dropdown.Item onClick={() => { setField('status', 'scheduled'); close(); }}>
                    <div className={`flex-1 ${form.status === 'scheduled' ? 'text-brand-400 font-medium' : ''}`}>Đã lên lịch</div>
                  </Dropdown.Item>
                </div>
              )}
            </Dropdown>
          </div>
          <Input id="camp-start" label="Ngày bắt đầu *" type="date" value={form.startDate} onChange={(e) => setField('startDate', e.target.value)} />
          <Input id="camp-end" label="Ngày kết thúc" type="date" value={form.endDate} onChange={(e) => setField('endDate', e.target.value)} />
          <Input id="camp-budget" label="Ngân sách (₫)" type="number" min="0" onKeyPress={(e) => { if (!/\d/.test(e.key)) e.preventDefault(); }} value={form.budget} onChange={(e) => { const val = Number(e.target.value); if (val >= 0) setField('budget', e.target.value) }} placeholder="0 = Organic" />
          <Input id="camp-target" label="Mục tiêu chuyển đổi" type="number" min="0" onKeyPress={(e) => { if (!/\d/.test(e.key)) e.preventDefault(); }} value={form.targetConversions} onChange={(e) => { const val = Number(e.target.value); if (val >= 0) setField('targetConversions', e.target.value) }} placeholder="500" />
        </div>
        <div>
          <label htmlFor="camp-desc" className="text-sm font-medium text-surface-300 block mb-1.5">Mô tả chiến dịch</label>
          <textarea id="camp-desc" value={form.description} onChange={(e) => setField('description', e.target.value)} rows={2} placeholder="Mô tả mục tiêu, kênh, đối tượng..."
            className="w-full rounded-lg border border-surface-700 bg-surface-800/60 text-surface-100 text-sm py-2.5 px-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-50 placeholder:text-surface-500 resize-none" />
        </div>
        {/* Product Linking */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="text-sm font-medium text-surface-300 flex items-center gap-2">
              <Link2 className="w-4 h-4 text-brand-400" />Gắn sản phẩm vào chiến dịch
              <span className="text-xs text-surface-500">({form.linkedProducts.length} đã chọn)</span>
            </div>
            <div className="relative w-1/2">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-surface-500" />
              <input type="text" placeholder="Tìm kiếm sản phẩm..." value={productSearch} onChange={(e) => setProductSearch(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-surface-800/60 border border-surface-700 text-surface-200 placeholder:text-surface-500 focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-brand-500 transition" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[250px] overflow-y-auto pr-1">
            {products.flatMap((p) => {
              if (p.status !== 'active') return [];
              if (productSearch && !p.name.toLowerCase().includes(productSearch.toLowerCase())) return [];
              const selected = form.linkedProducts.includes(p.id);
              return [
                <button key={p.id} type="button" onClick={() => toggleProduct(p.id)}
                  className={`flex items-center gap-3 p-2.5 rounded-xl border text-left transition ${selected ? 'border-brand-500/50 bg-brand-500/10' : 'border-surface-700 bg-surface-800/30 hover:border-surface-600'}`}>
                  {p.imageUrl ? <img loading="lazy" src={p.imageUrl} alt="" className="w-9 h-9 rounded-lg object-cover shrink-0" /> :
                    <div className="w-9 h-9 rounded-lg bg-surface-700 flex items-center justify-center shrink-0"><Package className="w-4 h-4 text-surface-500" /></div>}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-surface-200 truncate">{p.name}</p>
                    <p className="text-xs text-surface-500">{formatCurrency(p.price)}</p>
                  </div>
                  {selected && <div className="w-5 h-5 bg-brand-500 rounded-full flex items-center justify-center shrink-0"><svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg></div>}
                </button>
              ];
            })}
          </div>
          <p className="text-xs text-surface-500 mt-2">💡 Sản phẩm được gắn sẽ hiển thị trong banner chiến dịch trên website</p>
        </div>
      </div>
    </Modal>
  );
}

function CampaignEmailModal({ emailModalOpen, setEmailModalOpen, sendingEmail, handleSendEmail, selectedUserIds, emailingCampaign, emailForm, setEmailForm, products, users, emailUserSearch, setEmailUserSearch, setSelectedUserIds, filteredUsersForEmail, fetchingUsers }) {
  return (
    <Modal isOpen={emailModalOpen} onClose={() => !sendingEmail && setEmailModalOpen(false)} title="Soạn & Gửi Email Chiến Dịch" size="xl"
      footer={<><Button variant="ghost" onClick={() => setEmailModalOpen(false)} disabled={sendingEmail}>Hủy</Button><button type="button" onClick={handleSendEmail} disabled={sendingEmail || selectedUserIds.length === 0} className="px-4 py-2 text-sm font-semibold bg-brand-600 hover:bg-brand-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg flex items-center gap-2 transition-colors">{sendingEmail ? 'Đang gửi...' : <><Send className="w-4 h-4"/> Gửi Email</>}</button></>}>
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Left: Compose Form */}
        <div className="flex-1 space-y-4">
          <div className="p-3 bg-brand-500/10 border border-brand-500/20 rounded-xl mb-2">
            <p className="text-xs text-brand-300">💡 Giao diện gửi tự động dùng thiết kế "Soft Dark Theme" (Ngoài sáng - Trong tối) với danh sách {(emailingCampaign?.linkedProducts || []).length} sản phẩm liên kết.</p>
          </div>
          
          <Input 
            id="camp-email-subject" 
            label="Tiêu đề Email *" 
            value={emailForm.subject} 
            onChange={(e) => setEmailForm({...emailForm, subject: e.target.value})} 
          />
          
          <div>
            <label htmlFor="camp-msg" className="text-sm font-medium text-surface-300 block mb-1.5">Lời nhắn / Lời chào *</label>
            <textarea id="camp-msg" value={emailForm.message} onChange={(e) => setEmailForm({...emailForm, message: e.target.value})} rows={3}
              className="w-full rounded-lg border border-surface-700 bg-surface-800/60 text-surface-100 text-sm py-2.5 px-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-50 placeholder:text-surface-500 resize-none" />
          </div>
          
          <div className="bg-surface-800/50 rounded-lg p-3">
            <p className="text-xs font-semibold text-surface-300 mb-2">Sản phẩm sẽ đính kèm:</p>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {(emailingCampaign?.linkedProducts || []).map(pid => {
                const p = products.find(pr => pr.id === pid);
                return p ? (
                  <img loading="lazy" key={p.id} src={p.imageUrl} alt="" className="w-12 h-12 rounded bg-surface-700 object-cover shrink-0" title={p.name} />
                ) : null;
              })}
              {(emailingCampaign?.linkedProducts || []).length === 0 && <span className="text-xs text-danger-400">Chưa có sản phẩm nào!</span>}
            </div>
          </div>
        </div>
        
        {/* Right: Select Users */}
        <div className="w-full lg:w-[280px] flex flex-col h-[400px]">
          <label htmlFor="camp-user-search" className="text-sm font-medium text-surface-300 flex items-center justify-between mb-2">
            <span>Chọn người nhận</span>
            <span className="text-xs bg-brand-500/20 text-brand-400 px-2 py-0.5 rounded-full">{selectedUserIds.length} / {users.length}</span>
          </label>
          
          <div className="relative mb-2">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-surface-500" />
            <input 
              id="camp-user-search"
              type="text" 
              placeholder="Tìm kiếm email / tên..." 
              value={emailUserSearch}
              onChange={(e) => setEmailUserSearch(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-surface-800/60 border border-surface-700 text-surface-200 placeholder:text-surface-500 focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-brand-50 transition"
            />
          </div>
          
          <div className="flex items-center gap-2 mb-2">
            <button type="button" 
              onClick={() => setSelectedUserIds(Array.from(new Set([...selectedUserIds, ...filteredUsersForEmail.map(u => u.id)])))}
              className="flex-1 py-1.5 text-xs font-medium bg-surface-800 hover:bg-surface-700 text-surface-200 rounded transition-colors border border-surface-700">
              Tất cả
            </button>
            <button type="button" 
              onClick={() => setSelectedUserIds(selectedUserIds.filter(id => !filteredUsersForEmail.some(u => u.id === id)))}
              className="flex-1 py-1.5 text-xs font-medium bg-surface-800 hover:bg-surface-700 text-surface-400 hover:text-surface-200 rounded transition-colors border border-surface-700">
              Bỏ chọn
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto border border-surface-700 rounded-lg bg-surface-800/30 p-2 space-y-1">
            <UserList fetchingUsers={fetchingUsers} filteredUsersForEmail={filteredUsersForEmail} selectedUserIds={selectedUserIds} setSelectedUserIds={setSelectedUserIds} />
          </div>
        </div>
      </div>
    </Modal>
  );
}

UserList.propTypes = {
  fetchingUsers: PropTypes.bool.isRequired,
  filteredUsersForEmail: PropTypes.array.isRequired,
  selectedUserIds: PropTypes.array.isRequired,
  setSelectedUserIds: PropTypes.func.isRequired,
};

CampaignTableContent.propTypes = {
  filtered: PropTypes.array.isRequired,
  openDetail: PropTypes.func.isRequired,
  toggleCampaignStatus: PropTypes.func.isRequired,
  openEdit: PropTypes.func.isRequired,
  openEmail: PropTypes.func.isRequired,
  openDelete: PropTypes.func.isRequired,
  statusLabels: PropTypes.object.isRequired,
};

CampaignDetailModal.propTypes = {
  detailModalOpen: PropTypes.bool.isRequired,
  setDetailModalOpen: PropTypes.func.isRequired,
  viewingCampaign: PropTypes.object,
  statusLabels: PropTypes.object.isRequired,
  products: PropTypes.array.isRequired,
  copiedLinkMap: PropTypes.object.isRequired,
  handleCopyTrackingLink: PropTypes.func.isRequired,
};

CampaignEmailModal.propTypes = {
  emailModalOpen: PropTypes.bool.isRequired,
  setEmailModalOpen: PropTypes.func.isRequired,
  sendingEmail: PropTypes.bool.isRequired,
  handleSendEmail: PropTypes.func.isRequired,
  selectedUserIds: PropTypes.array.isRequired,
  emailingCampaign: PropTypes.object,
  emailForm: PropTypes.object.isRequired,
  setEmailForm: PropTypes.func.isRequired,
  products: PropTypes.array.isRequired,
  users: PropTypes.array.isRequired,
  emailUserSearch: PropTypes.string.isRequired,
  setEmailUserSearch: PropTypes.func.isRequired,
  setSelectedUserIds: PropTypes.func.isRequired,
  filteredUsersForEmail: PropTypes.array.isRequired,
  fetchingUsers: PropTypes.bool.isRequired,
};

CampaignAddEditModal.propTypes = {
  modalOpen: PropTypes.bool.isRequired,
  setModalOpen: PropTypes.func.isRequired,
  editingCampaign: PropTypes.object,
  form: PropTypes.object.isRequired,
  setField: PropTypes.func.isRequired,
  platformOptions: PropTypes.array.isRequired,
  products: PropTypes.array.isRequired,
  toggleProduct: PropTypes.func.isRequired,
  handleSave: PropTypes.func.isRequired,
  productSearch: PropTypes.string.isRequired,
  setProductSearch: PropTypes.func.isRequired,
};
