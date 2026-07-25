import { useState } from 'react';
import PropTypes from 'prop-types';
import {
  Save, Percent, History, Edit3, Check, X,
  Award, ChevronDown, ChevronUp, ArrowRight
} from 'lucide-react';
import toast from 'react-hot-toast';
import Card from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Badge from '../../../components/ui/Badge';

/* ── Mock Data ───────────────────────────────────────────── */
const initialProductCommissions = [
  { id: 1, name: 'Thời trang Nam', rate: 12, status: 'active' },
  { id: 2, name: 'Thời trang Nữ', rate: 15, status: 'active' },
  { id: 3, name: 'Phụ kiện', rate: 10, status: 'active' },
  { id: 4, name: 'Giày dép', rate: 8, status: 'paused' },
  { id: 5, name: 'Đồ Secondhand', rate: 18, status: 'active' },
  { id: 6, name: 'Đồ thể thao', rate: 11, status: 'active' },
];

const tierCommissions = [
  { id: 1, name: 'Bronze', bonus: 0, requirement: 'Mặc định', color: '#CD7F32' },
  { id: 2, name: 'Silver', bonus: 2, requirement: '≥ 5 triệu/tháng', color: '#C0C0C0' },
  { id: 3, name: 'Gold', bonus: 5, requirement: '≥ 20 triệu/tháng', color: '#FFD700' },
  { id: 4, name: 'Diamond', bonus: 8, requirement: '≥ 50 triệu/tháng', color: '#B9F2FF' },
];

const initialHistory = [
  {
    id: 1,
    date: '30/04/2026, 16:45',
    user: 'Admin Nguyễn',
    action: 'Thay đổi hoa hồng',
    detail: 'Thời trang Nữ',
    oldValue: '12%',
    newValue: '15%',
  },
  {
    id: 2,
    date: '28/04/2026, 09:20',
    user: 'Admin Nguyễn',
    action: 'Thay đổi hoa hồng',
    detail: 'Đồ Secondhand',
    oldValue: '15%',
    newValue: '18%',
  },
  {
    id: 3,
    date: '25/04/2026, 14:10',
    user: 'Admin Trần',
    action: 'Tạm dừng hoa hồng',
    detail: 'Giày dép',
    oldValue: '8%',
    newValue: 'Tạm dừng',
  },
  {
    id: 4,
    date: '20/04/2026, 11:00',
    user: 'Admin Nguyễn',
    action: 'Thay đổi bonus',
    detail: 'Cấp Diamond',
    oldValue: '+6%',
    newValue: '+8%',
  },
];

/* ── Toggle for status ───────────────────────────────────── */
function StatusToggle({ active, onChange }) {
  return (
    <button type="button"
      onClick={onChange}
      aria-label={active ? 'Tạm dừng' : 'Kích hoạt'}
      className={`
        relative w-10 h-[22px] rounded-full transition duration-300 cursor-pointer
        ${active
          ? 'bg-brand-500 shadow-[0_0_12px_rgba(var(--brand-rgb),0.35)]'
          : 'bg-surface-600'}
      `}
    >
      <span
        className={`
          absolute top-[3px] w-4 h-4 rounded-full bg-white shadow-md
          transition duration-300
          ${active ? 'left-[22px]' : 'left-[3px]'}
        `}
      />
    </button>
  );
}

StatusToggle.propTypes = {
  active: PropTypes.bool.isRequired,
  onChange: PropTypes.func.isRequired,
};

/* ── Main Component ──────────────────────────────────────── */
export default function CommissionSettings() {
  const [commissions, setCommissions] = useState(initialProductCommissions);
  const [tiers, setTiers] = useState(tierCommissions);
  const [history] = useState(initialHistory);
  const [editingId, setEditingId] = useState(null);
  const [editingTierId, setEditingTierId] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [saving, setSaving] = useState(false);
  const [showHistory, setShowHistory] = useState(true);
  const [hasChanges, setHasChanges] = useState(false);

  /* Product commission edit */
  const startEdit = (item) => {
    setEditingId(item.id);
    setEditValue(String(item.rate));
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditValue('');
  };

  const confirmEdit = (id) => {
    const val = Number.parseFloat(editValue);
    if (Number.isNaN(val) || val < 0 || val > 100) return;
    setCommissions((prev) =>
      prev.map((c) => (c.id === id ? { ...c, rate: val } : c))
    );
    setEditingId(null);
    setEditValue('');
    setHasChanges(true);
  };

  const toggleStatus = (id) => {
    setCommissions((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, status: c.status === 'active' ? 'paused' : 'active' }
          : c
      )
    );
    setHasChanges(true);
  };

  /* Tier bonus edit */
  const startTierEdit = (tier) => {
    setEditingTierId(tier.id);
    setEditValue(String(tier.bonus));
  };

  const cancelTierEdit = () => {
    setEditingTierId(null);
    setEditValue('');
  };

  const confirmTierEdit = (id) => {
    const val = Number.parseFloat(editValue);
    if (Number.isNaN(val) || val < 0 || val > 100) return;
    setTiers((prev) =>
      prev.map((t) => (t.id === id ? { ...t, bonus: val } : t))
    );
    setEditingTierId(null);
    setEditValue('');
    setHasChanges(true);
  };

  /* Save */
  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 800));
    setSaving(false);
    setHasChanges(false);
    toast.success('Đã lưu thay đổi hoa hồng thành công!');
  };

  return (
    <div className="space-y-5 animate-slide-up">
      {/* ─── Product Commission Table ─── */}
      <Card padding="p-0" className="border-surface-700/40 shadow-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-surface-700/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Percent className="w-5 h-5 text-brand-400 shrink-0" />
            <div>
              <h3 className="font-bold text-surface-100">Hoa hồng theo loại sản phẩm</h3>
              <p className="text-[10px] text-surface-500 mt-0.5">Thiết lập % chiết khấu cho từng danh mục</p>
            </div>
          </div>
          {hasChanges && (
            <Badge variant="warning" dot>Có thay đổi chưa lưu</Badge>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-surface-700/40 bg-surface-800/60">
                <th className="px-6 py-3.5 text-left text-xs font-semibold text-surface-400 uppercase tracking-wider">Loại sản phẩm</th>
                <th className="px-6 py-3.5 text-center text-xs font-semibold text-surface-400 uppercase tracking-wider">Tỷ lệ hoa hồng</th>
                <th className="px-6 py-3.5 text-center text-xs font-semibold text-surface-400 uppercase tracking-wider">Trạng thái</th>
                <th className="px-6 py-3.5 text-right text-xs font-semibold text-surface-400 uppercase tracking-wider">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-700/25">
              {commissions.map((item) => (
                <tr key={item.id} className="hover:bg-surface-700/20 transition-colors">
                  <td className="px-6 py-4">
                    <span className="font-medium text-surface-200">{item.name}</span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    {editingId === item.id ? (
                      <div className="inline-flex items-center gap-1.5">
                        <input
                          ref={(el) => { if (el && document.activeElement !== el) el.focus(); }}
                          type="number"
                          value={editValue}
                          onChange={(e) => { const val = Number(e.target.value); if (val >= 0) setEditValue(e.target.value); }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') confirmEdit(item.id);
                            if (e.key === 'Escape') cancelEdit();
                            if (!/\d/.test(e.key) && e.key.length === 1 && !e.ctrlKey && !e.metaKey) e.preventDefault();
                          }}
                          className="w-16 text-center rounded-lg border border-brand-500/50 bg-surface-800 text-surface-100 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                          aria-label="Tỷ lệ hoa hồng"
                          min="0"
                          max="100"
                        />
                        <span className="text-surface-400 text-sm">%</span>
                        <button type="button"
                          aria-label="Xác nhận chỉnh sửa"
                          onClick={() => confirmEdit(item.id)}
                          className="p-1 rounded-md bg-brand-500/20 text-brand-400 hover:bg-brand-500/30 transition-colors cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button type="button"
                          aria-label="Hủy chỉnh sửa"
                          onClick={cancelEdit}
                          className="p-1 rounded-md bg-surface-700 text-surface-400 hover:bg-surface-600 transition-colors cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <span className={`
                        inline-flex items-center gap-1 font-bold text-base
                        ${item.status === 'active'
                          ? 'text-brand-400'
                          : 'text-surface-500'}
                      `}>
                        {item.rate}%
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <StatusToggle
                        active={item.status === 'active'}
                        onChange={() => toggleStatus(item.id)}
                      />
                      <span className={`text-xs ${item.status === 'active' ? 'text-success-400' : 'text-surface-500'}`}>
                        {item.status === 'active' ? 'Hoạt động' : 'Tạm dừng'}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button type="button"
                      onClick={() => startEdit(item)}
                      className="inline-flex items-center gap-1.5 text-xs text-surface-400 hover:text-brand-400 transition-colors px-2.5 py-1.5 rounded-lg hover:bg-surface-700/50 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Chỉnh sửa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* ─── Tier Commission Table ─── */}
      <Card padding="p-0" className="border-surface-700/40 shadow-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-surface-700/40">
          <div className="flex items-center gap-2.5">
            <Award className="w-5 h-5 text-brand-400 shrink-0" />
            <div>
              <h3 className="font-bold text-surface-100">Bonus theo cấp bậc thành viên</h3>
              <p className="text-[10px] text-surface-500 mt-0.5">% cộng thêm dựa trên hạng affiliate</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-0 divide-y sm:divide-y-0 sm:divide-x divide-surface-700/30">
          {tiers.map((tier) => (
            <div key={tier.id} className="p-5 flex flex-col items-center gap-3 group hover:bg-surface-700/15 transition-colors">
              {/* Tier badge */}
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg"
                style={{
                  background: `linear-gradient(135deg, ${tier.color}20, ${tier.color}08)`,
                  border: `1px solid ${tier.color}30`,
                }}
              >
                <Award className="w-5 h-5" style={{ color: tier.color }} />
              </div>

              <div className="text-center">
                <p className="font-bold text-surface-100 text-sm">{tier.name}</p>
                <p className="text-[10px] text-surface-500 mt-0.5">{tier.requirement}</p>
              </div>

              {/* Editable bonus */}
              {editingTierId === tier.id ? (
                <div className="flex items-center gap-1.5">
                  <span className="text-surface-400 text-sm">+</span>
                  <input
                    ref={(el) => { if (el && document.activeElement !== el) el.focus(); }}
                    type="number"
                    value={editValue}
                    onChange={(e) => { const val = Number(e.target.value); if (val >= 0) setEditValue(e.target.value); }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') confirmTierEdit(tier.id);
                      if (e.key === 'Escape') cancelTierEdit();
                      if (!/\d/.test(e.key) && e.key.length === 1 && !e.ctrlKey && !e.metaKey) e.preventDefault();
                    }}
                    className="w-14 text-center rounded-lg border border-brand-500/50 bg-surface-800 text-surface-100 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                    aria-label="Tỷ lệ bonus"
                    min="0"
                    max="100"
                  />
                  <span className="text-surface-400 text-sm">%</span>
                  <button type="button"
                    aria-label="Xác nhận chỉnh sửa tầng"
                    onClick={() => confirmTierEdit(tier.id)}
                    className="p-1 rounded-md bg-brand-500/20 text-brand-400 hover:bg-brand-500/30 transition-colors cursor-pointer"
                  >
                    <Check className="w-3 h-3" />
                  </button>
                  <button type="button"
                    aria-label="Hủy chỉnh sửa tầng"
                    onClick={cancelTierEdit}
                    className="p-1 rounded-md bg-surface-700 text-surface-400 hover:bg-surface-600 transition-colors cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <button type="button"
                  onClick={() => startTierEdit(tier)}
                  className="flex items-center gap-1 cursor-pointer group/btn"
                >
                  <span className={`text-lg font-bold ${tier.bonus > 0 ? 'text-brand-400' : 'text-surface-500'}`}>
                    +{tier.bonus}%
                  </span>
                  <Edit3 className="w-3 h-3 text-surface-600 opacity-0 group-hover:opacity-100 group-hover/btn:text-brand-400 transition" />
                </button>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* ─── Save Button ─── */}
      <div className="flex items-center justify-between">
        <p className="text-[11px] text-surface-500">
          {hasChanges
            ? '⚠ Bạn có thay đổi chưa được lưu'
            : '✓ Tất cả thay đổi đã được lưu'}
        </p>
        <Button
          variant="primary"
          icon={Save}
          onClick={handleSave}
          loading={saving}
          disabled={!hasChanges}
          className="px-8 shadow-lg shadow-brand-500/20"
        >
          Lưu thay đổi
        </Button>
      </div>

      {/* ─── History ─── */}
      <Card padding="p-0" className="border-surface-700/40 shadow-xl overflow-hidden">
        <button type="button"
          onClick={() => setShowHistory(!showHistory)}
          className="w-full px-6 py-4 flex items-center justify-between border-b border-surface-700/40 hover:bg-surface-700/15 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <History className="w-5 h-5 text-surface-400 shrink-0" />
            <div className="text-left">
              <h3 className="font-bold text-surface-100 text-sm">Lịch sử thay đổi</h3>
              <p className="text-[10px] text-surface-500 mt-0.5">{history.length} lần thay đổi gần đây</p>
            </div>
          </div>
          {showHistory
            ? <ChevronUp className="w-4 h-4 text-surface-500" />
            : <ChevronDown className="w-4 h-4 text-surface-500" />}
        </button>

        {showHistory && (
          <div className="divide-y divide-surface-700/25">
            {history.map((item) => (
              <div key={item.id} className="px-6 py-4 flex items-start gap-4 hover:bg-surface-700/10 transition-colors">
                {/* Timeline dot */}
                <div className="mt-1.5 shrink-0">
                  <div className="w-2 h-2 rounded-full bg-brand-500/60 ring-4 ring-brand-500/10" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-surface-200">{item.action}</span>
                    <Badge variant="brand">{item.detail}</Badge>
                  </div>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="text-xs text-surface-500 line-through">{item.oldValue}</span>
                    <ArrowRight className="w-3 h-3 text-surface-600" />
                    <span className="text-xs font-semibold text-brand-400">{item.newValue}</span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-[11px] text-surface-500">{item.date}</p>
                  <p className="text-[10px] text-surface-600 mt-0.5">{item.user}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
