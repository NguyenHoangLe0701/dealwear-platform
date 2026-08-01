/**
 * CategoryManagementPage — Quản lý danh mục sản phẩm kiểu WooCommerce.
 * Giao diện 2 cột: Form thêm mới (trái) + Bảng danh sách (phải).
 */
import { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import {
  Tag, Plus, Edit2, Trash2, FolderOpen, Folder,
  Save, X, Loader2, AlertCircle, Package, RefreshCw
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import { toast } from 'react-hot-toast';
import {
  getCategories, createCategory, updateCategory, deleteCategory
} from '../../services/categoryService';

const EMPTY_FORM = {
  name: '',
  slug: '',
  description: '',
  imageUrl: '',
  parentId: null,
  displayOrder: 0,
  isActive: false,
};

/** Tự tạo slug từ tên */
function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replaceAll('đ', 'd')
    .replaceAll('Đ', 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

/** Build cây phân cấp từ flat list */
function buildTree(flat) {
  const map = {};
  flat.forEach(c => { map[c.id] = { ...c, children: [] }; });
  const roots = [];
  flat.forEach(c => {
    if (c.parentId && map[c.parentId]) {
      map[c.parentId].children.push(map[c.id]);
    } else {
      roots.push(map[c.id]);
    }
  });
  return roots;
}

function getSubmitIcon(saving, editingId) {
  if (saving) return Loader2;
  return editingId ? Save : Plus;
}

function getSubmitText(saving, editingId) {
  if (saving) return 'Đang lưu...';
  return editingId ? 'Lưu thay đổi' : 'Thêm danh mục';
}

function getSubmitButtonClass(saving) {
  return `flex-1 ${saving ? 'animate-pulse' : ''}`;
}

function isCatActive(c) {
  if (!c) return false;
  if (typeof c.isActive === 'boolean') return c.isActive;
  if (typeof c.active === 'boolean') return c.active;
  return false;
}

/** Row đệ quy hiển thị cây */
function CategoryRow({ cat, level = 0, onEdit, onDelete, onToggleVisibility }) {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = cat.children && cat.children.length > 0;
  const indent = level * 20;

  return (
    <>
      <tr className="border-b border-surface-700/30 hover:bg-surface-800/30 transition-colors">
        <td className="py-3 px-4 whitespace-nowrap">
          <div className="flex items-center gap-2" style={{ paddingLeft: indent }}>
            {hasChildren ? (
              <button
                type="button"
                aria-label={expanded ? 'Thu gọn danh mục con' : 'Mở rộng danh mục con'}
                onClick={() => setExpanded(v => !v)}
                className="text-surface-400 hover:text-brand-400 transition-colors"
              >
                {expanded
                  ? <FolderOpen className="w-4 h-4 text-brand-400" />
                  : <Folder className="w-4 h-4 text-surface-400" />}
              </button>
            ) : (
              <span style={{ width: 16, display: 'inline-block' }} />
            )}
            <span className="text-white font-medium text-sm">{cat.name}</span>
            {!isCatActive(cat) && (
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-surface-700 text-surface-400">Ẩn</span>
            )}
          </div>
        </td>
        <td className="py-3 px-4 text-surface-400 text-xs font-mono whitespace-nowrap">{cat.slug}</td>
        <td className="py-3 px-4 text-center whitespace-nowrap">
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-400">
            <Package className="w-3.5 h-3.5" />
            {cat.productCount ?? 0}
          </span>
        </td>
        <td className="py-3 px-4 text-center text-surface-400 text-sm whitespace-nowrap">{cat.displayOrder}</td>
        <td className="py-3 px-4 text-center whitespace-nowrap">
          <button
            type="button"
            role="switch"
            aria-checked={isCatActive(cat)}
            onClick={() => onToggleVisibility(cat)}
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all duration-200 cursor-pointer ${
              isCatActive(cat)
                ? 'bg-success-500/20 border-success-500/50 text-success-300 shadow-sm shadow-success-500/20'
                : 'bg-surface-800 border-surface-700 text-surface-400 hover:border-surface-600 hover:text-surface-200'
            }`}
            title={isCatActive(cat) ? 'Bấm để TẮT hiển thị trên Web' : 'Bấm để BẬT hiển thị trên Web'}
          >
            <div className={`relative w-8 h-4.5 rounded-full transition-colors duration-200 ${isCatActive(cat) ? 'bg-success-500' : 'bg-surface-600'}`}>
              <div className={`absolute top-0.5 w-3.5 h-3.5 rounded-full bg-white shadow transition-transform duration-200 ${isCatActive(cat) ? 'translate-x-4' : 'translate-x-0.5'}`} />
            </div>
            <span className="text-xs font-bold whitespace-nowrap">
              {isCatActive(cat) ? 'Hiện ở Web' : 'Ẩn khỏi Web'}
            </span>
          </button>
        </td>
        <td className="py-3 px-4 whitespace-nowrap">
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => onEdit(cat)}
              className="p-1.5 rounded-lg text-surface-400 hover:text-brand-400 hover:bg-brand-500/10 transition-all"
              title="Sửa"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(cat)}
              className="p-1.5 rounded-lg text-surface-400 hover:text-danger-400 hover:bg-danger-500/10 transition-all"
              title="Xóa"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </td>
      </tr>
      {hasChildren && expanded && cat.children.map(child => (
        <CategoryRow key={child.id} cat={child} level={level + 1} onEdit={onEdit} onDelete={onDelete} onToggleVisibility={onToggleVisibility} />
      ))}
    </>
  );
}

CategoryRow.propTypes = {
  cat: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string.isRequired,
    slug: PropTypes.string,
    productCount: PropTypes.number,
    displayOrder: PropTypes.number,
    isActive: PropTypes.bool,
    children: PropTypes.array,
  }).isRequired,
  level: PropTypes.number,
  onEdit: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onToggleVisibility: PropTypes.func.isRequired,
};

export default function CategoryManagementPage() {
  const [categories, setCategories] = useState([]);      // flat list
  const [tree, setTree] = useState([]);                  // cây phân cấp
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);      // null = đang tạo mới
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    let flat;
    try {
      flat = await getCategories();
    } catch {
      toast.error('Không thể tải danh mục');
      setLoading(false);
      return;
    }
    setCategories(Array.isArray(flat) ? flat : []);
    setTree(buildTree(Array.isArray(flat) ? flat : []));
    setLoading(false);
  }, []);

  useEffect(() => {
    let ignore = false;
    async function init() {
      let flat;
      try {
        flat = await getCategories();
      } catch {
        if (!ignore) {
          toast.error('Không thể tải danh mục');
          setLoading(false);
        }
        return;
      }
      if (!ignore) {
        setCategories(Array.isArray(flat) ? flat : []);
        setTree(buildTree(Array.isArray(flat) ? flat : []));
        setLoading(false);
      }
    }
    init();
    return () => { ignore = true; };
  }, []);

  const handleNameChange = (e) => {
    const name = e.target.value;
    setForm(f => ({
      ...f,
      name,
      slug: editingId ? f.slug : slugify(name),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name?.trim()) { toast.error('Vui lòng nhập tên danh mục trước khi lưu!'); return; }
    setSaving(true);
    try {
      const payload = {
        ...form,
        parentId: form.parentId ? Number(form.parentId) : null,
        displayOrder: Number(form.displayOrder) || 0,
      };
      if (editingId) {
        await updateCategory(editingId, payload);
        toast.success('Đã cập nhật danh mục');
      } else {
        await createCategory(payload);
        toast.success('Đã thêm danh mục mới');
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await loadCategories();
      setSaving(false);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Có lỗi xảy ra');
      setSaving(false);
    }
  };

  const handleEdit = (cat) => {
    setEditingId(cat.id);
    setForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || '',
      imageUrl: cat.imageUrl || '',
      parentId: cat.parentId || null,
      displayOrder: cat.displayOrder || 0,
      isActive: isCatActive(cat),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleToggleVisibility = async (cat) => {
    const currentStatus = isCatActive(cat);
    const updatedStatus = !currentStatus;
    try {
      await updateCategory(cat.id, {
        name: cat.name,
        slug: cat.slug,
        description: cat.description || '',
        imageUrl: cat.imageUrl || '',
        parentId: cat.parentId || null,
        displayOrder: cat.displayOrder || 0,
        isActive: updatedStatus,
        active: updatedStatus,
      });
      if (updatedStatus) {
        toast.success(`Đã bật hiển thị "${cat.name}" trên Web bán hàng`);
      } else {
        toast.success(`Đã ẩn danh mục "${cat.name}" khỏi Web bán hàng`);
      }
      await loadCategories();
    } catch (err) {
      console.error('Toggle category error:', err);
      toast.error('Không thể thay đổi trạng thái xuất hiện');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await deleteCategory(deleteTarget.id);
      toast.success(`Đã xóa danh mục "${deleteTarget.name}"`);
      setDeleteTarget(null);
      await loadCategories();
    } catch {
      toast.error('Không thể xóa danh mục');
    }
  };

  const submitIcon = getSubmitIcon(saving, editingId);
  const submitText = getSubmitText(saving, editingId);
  const submitBtnClass = getSubmitButtonClass(saving);

  return (
    <div className="space-y-6 animate-fade-in pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Tag className="w-6 h-6 text-brand-400" />
            Quản lý Danh mục
          </h1>
          <p className="text-surface-400 text-sm mt-1">
            Phân loại sản phẩm theo danh mục & Quản lý hiển thị trên Web bán hàng của các Shop
          </p>
        </div>
        <Button variant="ghost" icon={RefreshCw} onClick={loadCategories} disabled={loading}>
          Làm mới
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* ─── Form thêm / sửa (trái — 4 cột / 12) ─── */}
        <Card className="lg:col-span-4 border-surface-700/50 bg-surface-900/50">
          <div className="p-6">
            <h2 className="text-base font-bold text-white mb-5 flex items-center gap-2">
              {editingId ? (
                <><Edit2 className="w-4 h-4 text-brand-400" /> Sửa danh mục</>
              ) : (
                <><Plus className="w-4 h-4 text-brand-400" /> Thêm danh mục mới</>
              )}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Tên danh mục */}
              <div>
                <label htmlFor="cat-name" className="block text-xs font-semibold text-surface-300 mb-1.5">
                  Tên danh mục <span className="text-danger-400">*</span>
                </label>
                <Input
                  id="cat-name"
                  value={form.name}
                  onChange={handleNameChange}
                  placeholder="VD: Áo khoác, Túi xách..."
                />
              </div>

              {/* Slug */}
              <div>
                <label htmlFor="cat-slug" className="block text-xs font-semibold text-surface-300 mb-1.5">
                  Slug (URL)
                </label>
                <Input
                  id="cat-slug"
                  value={form.slug}
                  onChange={e => setForm(f => ({ ...f, slug: e.target.value }))}
                  placeholder="ao-khoac"
                  className="font-mono text-sm"
                />
                <p className="text-[10px] text-surface-500 mt-1">
                  Tự động tạo từ tên. Dùng cho URL: /products?category=<em>{form.slug || 'slug'}</em>
                </p>
              </div>

              {/* Danh mục cha */}
              <div>
                <label htmlFor="cat-parent" className="block text-xs font-semibold text-surface-300 mb-1.5">
                  Danh mục cha
                </label>
                <select
                  id="cat-parent"
                  value={form.parentId || ''}
                  onChange={e => setForm(f => ({ ...f, parentId: e.target.value || null }))}
                  className="w-full bg-surface-800 border border-surface-600 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500 transition-colors"
                >
                  <option value="">— Không có (root) —</option>
                  {categories
                    .filter(c => c.id !== editingId)  // không cho chọn chính mình
                    .map(c => (
                      <option key={c.id} value={c.id}>
                        {c.parentId ? `   ↳ ${c.name}` : c.name}
                      </option>
                    ))}
                </select>
              </div>

              {/* Mô tả */}
              <div>
                <label htmlFor="cat-desc" className="block text-xs font-semibold text-surface-300 mb-1.5">Mô tả</label>
                <textarea
                  id="cat-desc"
                  value={form.description}
                  onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="Mô tả ngắn về danh mục này..."
                  rows={2}
                  className="w-full bg-surface-800 border border-surface-600 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-brand-500 transition-colors resize-none"
                />
              </div>

              {/* Ảnh cover */}
              <div>
                <label htmlFor="cat-img" className="block text-xs font-semibold text-surface-300 mb-1.5">URL ảnh cover</label>
                <Input
                  id="cat-img"
                  value={form.imageUrl}
                  onChange={e => setForm(f => ({ ...f, imageUrl: e.target.value }))}
                  placeholder="https://..."
                />
                {form.imageUrl && (
                  <img
                    src={form.imageUrl}
                    alt="preview"
                    className="mt-2 h-16 w-full object-cover rounded-lg border border-surface-600"
                    onError={e => { e.target.style.display = 'none'; }}
                  />
                )}
              </div>

              {/* Thứ tự + Active */}
              <div className="flex gap-3">
                <div className="flex-1">
                  <label htmlFor="cat-order" className="block text-xs font-semibold text-surface-300 mb-1.5">Thứ tự</label>
                  <Input
                    id="cat-order"
                    type="number"
                    min={0}
                    value={form.displayOrder}
                    onChange={e => setForm(f => ({ ...f, displayOrder: e.target.value }))}
                  />
                </div>
                <div className="flex items-end pb-0.5">
                  <label htmlFor="cat-active" className="flex items-center gap-2 cursor-pointer select-none">
                    <button
                      type="button"
                      id="cat-active"
                      role="switch"
                      aria-checked={form.isActive}
                      className={`relative w-11 h-6 rounded-full transition-colors ${form.isActive ? 'bg-success-500' : 'bg-surface-600'}`}
                      onClick={() => setForm(f => ({ ...f, isActive: !f.isActive }))}
                    >
                      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${form.isActive ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                    <span className="text-xs font-bold text-surface-200">
                      {form.isActive ? '✓ Cho xuất hiện trên Web' : 'Ẩn khỏi Web'}
                    </span>
                  </label>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-2 pt-2">
                {editingId && (
                  <Button type="button" variant="ghost" icon={X} onClick={handleCancelEdit} className="flex-1">
                    Hủy
                  </Button>
                )}
                <Button
                  type="submit"
                  variant="brand"
                  icon={submitIcon}
                  disabled={saving}
                  className={submitBtnClass}
                >
                  {submitText}
                </Button>
              </div>
            </form>
          </div>
        </Card>

        {/* ─── Bảng danh sách (phải — 8 cột / 12) ─── */}
        <Card className="lg:col-span-8 border-surface-700/50 bg-surface-900/50 overflow-hidden">
          <div className="p-5 border-b border-surface-700/30">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-brand-400" />
                Danh sách danh mục
                <span className="ml-1 text-xs bg-surface-700 text-surface-300 px-2 py-0.5 rounded-full">
                  {categories.length}
                </span>
              </h2>
            </div>
          </div>

          {loading && (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 text-brand-500 animate-spin" />
            </div>
          )}

          {!loading && categories.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-surface-400">
              <Tag className="w-10 h-10 mb-3 opacity-30" />
              <p className="text-sm">Chưa có danh mục nào</p>
              <p className="text-xs mt-1">Thêm danh mục đầu tiên từ form bên trái</p>
            </div>
          )}

          {!loading && categories.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-surface-700/50 bg-surface-800/30">
                    <th className="text-left py-3 px-4 text-xs font-bold uppercase tracking-wider text-surface-400 whitespace-nowrap">
                      Tên danh mục
                    </th>
                    <th className="text-left py-3 px-4 text-xs font-bold uppercase tracking-wider text-surface-400 whitespace-nowrap">
                      Slug
                    </th>
                    <th className="text-center py-3 px-4 text-xs font-bold uppercase tracking-wider text-surface-400 whitespace-nowrap">
                      SP
                    </th>
                    <th className="text-center py-3 px-4 text-xs font-bold uppercase tracking-wider text-surface-400 whitespace-nowrap">
                      Thứ tự
                    </th>
                    <th className="text-center py-3 px-4 text-xs font-bold uppercase tracking-wider text-surface-400 whitespace-nowrap">
                      Hiển thị Web
                    </th>
                    <th className="text-right py-3 px-4 text-xs font-bold uppercase tracking-wider text-surface-400 whitespace-nowrap">
                      Hành động
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {tree.map(cat => (
                    <CategoryRow
                      key={cat.id}
                      cat={cat}
                      level={0}
                      onEdit={handleEdit}
                      onDelete={setDeleteTarget}
                      onToggleVisibility={handleToggleVisibility}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>



      {/* Modal xác nhận xóa */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Xác nhận xóa danh mục"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-4 bg-danger-500/10 border border-danger-500/30 rounded-xl">
            <AlertCircle className="w-5 h-5 text-danger-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-white font-medium">
                Bạn sắp xóa danh mục <strong>"{deleteTarget?.name}"</strong>
              </p>
              <p className="text-xs text-surface-400 mt-1">
                Thao tác này sẽ ẩn danh mục khỏi hệ thống. Các sản phẩm đã gán vẫn giữ nguyên.
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => setDeleteTarget(null)} className="flex-1">
              Hủy bỏ
            </Button>
            <Button variant="danger" onClick={handleDeleteConfirm} className="flex-1">
              Xóa danh mục
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
