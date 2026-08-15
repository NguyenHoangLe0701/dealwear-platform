'use no memo';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { 
  ArrowLeft, 
  Search, 
  LayoutGrid, 
  List, 
  CheckCircle2, 
  XCircle, 
  Settings, 
  ExternalLink,
  Loader2,
  RefreshCcw,
  Zap,
  MoreVertical,
  Edit,
  Trash2,
  Camera,
  Package,
  Tag,
  Film,
  Save,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import TagInput from '../../components/ui/TagInput';
import { useShops } from '../../store/ShopContext';
import { crawlerService } from '../../services/crawlerService';
import { toast } from 'react-hot-toast';
import { formatCurrency } from '../../utils/formatters';
import { getCategoryTree, assignProductCategories } from '../../services/categoryService';
import auagptImg from '../../image/auagpt.jpg';

function safeIsoDate(dateString) {
  if (!dateString) return undefined;
  try {
    return new Date(dateString).toISOString();
  } catch (e) {
    console.warn('Invalid date format:', e);
    return undefined;
  }
}

async function safeAssignCategories(prodId, categoryIds) {
  if (!categoryIds || categoryIds.length === 0) return;
  try {
    await assignProductCategories(prodId, categoryIds.map(Number));
  } catch (catErr) {
    console.warn('Assign categories error:', catErr);
  }
}

const getTabButtonClass = (tabId, activeTabId) => {
  if (activeTabId !== tabId) {
    return 'text-surface-500 hover:text-surface-300';
  }
  if (tabId === 'vlog') {
    return 'bg-purple-900/60 text-purple-200 shadow-xl ring-1 ring-purple-700/50';
  }
  return 'bg-surface-800 text-white shadow-xl ring-1 ring-surface-700';
};

/** Helper lấy danh sách tên danh mục từ mảng id đã chọn */
function getCategoryNamesFromIds(tree, ids) {
  if (!tree || !ids || ids.length === 0) return [];
  const idSet = new Set(ids.map(String));
  const names = [];

  function traverse(nodes) {
    if (!Array.isArray(nodes)) return;
    for (const node of nodes) {
      if (idSet.has(String(node.id))) {
        names.push(node.name);
      }
      if (node.children && node.children.length > 0) {
        traverse(node.children);
      }
    }
  }

  traverse(tree);
  return names;
}

function getCategoryObjectsFromIds(tree, ids) {
  if (!tree || !ids || ids.length === 0) return [];
  const idSet = new Set(ids.map(String));
  const objects = [];

  function traverse(nodes) {
    if (!Array.isArray(nodes)) return;
    for (const node of nodes) {
      if (idSet.has(String(node.id))) {
        objects.push({
          id: node.id,
          name: node.name,
          slug: node.slug,
        });
      }
      if (node.children && node.children.length > 0) {
        traverse(node.children);
      }
    }
  }

  traverse(tree);
  return objects;
}

/** Component checkbox danh mục phân cấp */
function CategoryCheckboxTree({ categories, selected, onChange, level = 0 }) {
  return (
    <div style={{ paddingLeft: level * 18 }}>
      {categories.map(cat => {
        const isSelected = selected.includes(String(cat.id)) || selected.includes(cat.id);
        const strId = String(cat.id);
        return (
          <div key={cat.id}>
            <label className="flex items-center gap-2.5 py-1.5 cursor-pointer group">
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => {
                  const newSel = isSelected
                    ? selected.filter(id => id !== strId && id !== cat.id)
                    : [...selected, strId];
                  onChange(newSel);
                }}
                className="sr-only"
              />
              <div
                className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                  isSelected
                    ? 'bg-brand-500 border-brand-500'
                    : 'border-surface-500 group-hover:border-brand-400'
                }`}
              >
                {isSelected && (
                  <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>
              <span className={`text-sm ${
                isSelected ? 'text-white font-medium' : 'text-surface-300 group-hover:text-white'
              }`}>
                {cat.name}
              </span>
              {cat.productCount !== undefined && (
                <span className="text-[10px] text-surface-500">({cat.productCount})</span>
              )}
            </label>
            {cat.children && cat.children.length > 0 && (
              <CategoryCheckboxTree
                categories={cat.children}
                selected={selected}
                onChange={onChange}
                level={level + 1}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

CategoryCheckboxTree.propTypes = {
  categories: PropTypes.array.isRequired,
  selected: PropTypes.array.isRequired,
  onChange: PropTypes.func.isRequired,
  level: PropTypes.number,
};

function parseArrayToString(val) {
  if (Array.isArray(val)) return val.join(', ');
  if (typeof val === 'string') {
    try { return JSON.parse(val || '[]').join(', '); } 
    catch { return val; }
  }
  return '';
}

function parseArrayValue(val, fallback) {
  if (val === undefined) {
    if (typeof fallback === 'string') {
      try { return JSON.parse(fallback || '[]'); } catch { return []; }
    }
    return fallback || [];
  }
  if (typeof val === 'string') {
    return val.split(',').map(s => s.trim()).filter(Boolean);
  }
  return Array.isArray(val) ? val : [];
}

function preventNonNumericInput(e) {
  if (!/\d/.test(e.key)) {
    e.preventDefault();
  }
}

function countShopProductsByStatus(products, tabId) {
  if (!Array.isArray(products)) return 0;
  if (tabId === 'vlog') {
    return products.filter(p => (p.category || '').toUpperCase() === 'VLOG').length;
  }
  return products.filter(p => {
    // Exclude vlogs from other tabs
    if ((p.category || '').toUpperCase() === 'VLOG') return false;
    const status = (p.status || '').toLowerCase();
    let mappedStatus = status;
    if (status === 'approved') mappedStatus = 'active';
    if (status === 'ai_synced') mappedStatus = 'pending';
    return mappedStatus === tabId;
  }).length;
}

function formatDateTimeLocal(createdAt) {
  if (!createdAt) return '';
  try {
    const d = new Date(createdAt);
    if (!Number.isNaN(d.getTime())) {
      return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    }
  } catch {
    return '';
  }
  return '';
}

function getFilteredAndSortedProducts(shop, activeTab, search, sortBy) {
  if (!shop) return [];
  const list = shop.products.filter(p => {
    const isVlogEntry = (p.category || '').toUpperCase() === 'VLOG';
    if (activeTab === 'vlog') {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
                          p.description?.toLowerCase().includes(search.toLowerCase());
      return isVlogEntry && matchSearch;
    }
    // Exclude vlog entries from normal product tabs
    if (isVlogEntry) return false;
    const status = (p.status || '').toLowerCase();
    let mappedStatus = status;
    if (status === 'approved') mappedStatus = 'active';
    if (status === 'ai_synced') mappedStatus = 'pending';
    const matchStatus = mappedStatus === activeTab.toLowerCase();
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                        p.description?.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return list.sort((a, b) => {
    const getTimestamp = (item) => {
      if (item.createdAt) {
        const t = new Date(item.createdAt).getTime();
        if (!Number.isNaN(t)) return t;
      }
      return item.id ? Number(String(item.id).slice(0, 13)) : 0;
    };

    if (sortBy === 'newest') {
      return getTimestamp(b) - getTimestamp(a);
    }
    if (sortBy === 'oldest') {
      return getTimestamp(a) - getTimestamp(b);
    }
    if (sortBy === 'price-desc') {
      return (b.dealwearPrice || 0) - (a.dealwearPrice || 0);
    }
    if (sortBy === 'price-asc') {
      return (a.dealwearPrice || 0) - (b.dealwearPrice || 0);
    }
    return 0;
  });
}

function ProductCardGridItem({ prod, onApprove, onEditClick, onReject, onDelete, onToggleVlog }) {
  const status = (prod.status || '').toLowerCase();
  const isPending = status === 'pending' || status === 'ai_synced';
  const isActive = status === 'active' || status === 'approved';
  const isRejected = status === 'rejected';
  const isVlog = (prod.category || '').toUpperCase() === 'VLOG';

  const displayCategory = (prod.categories && prod.categories.length > 0)
    ? prod.categories.map(c => c.name).join(', ')
    : (prod.category || 'THỜI TRANG');

  return (
    <Card className={`group overflow-hidden transition duration-500 flex flex-col h-full hover:shadow-2xl ${
      isVlog 
        ? 'border-purple-500/50 bg-purple-950/20 hover:border-purple-400/70 hover:shadow-purple-500/10' 
        : 'border-surface-700/50 bg-surface-900/40 hover:border-brand-500/50 hover:shadow-brand-500/5'
    }`}>
      <div className="aspect-[4/5] relative overflow-hidden bg-surface-800">
        {prod.imageUrl ? (
          <img loading="lazy" src={prod.imageUrl} alt={prod.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Camera className="w-10 h-10 text-surface-700" />
          </div>
        )}

        {/* Vlog badge */}
        {isVlog && (
          <div className="absolute top-2 left-2 flex items-center gap-1 bg-purple-600/90 backdrop-blur-sm text-white text-[9px] font-black uppercase tracking-widest px-2 py-1 rounded-full">
            <Film className="w-3 h-3" />
            Vlog
          </div>
        )}
        
        <div className="absolute top-2 right-2">
          <button type="button" aria-label="Tùy chọn thêm" className="w-8 h-8 rounded-lg bg-surface-950/60 backdrop-blur-md flex items-center justify-center text-surface-400 hover:text-white transition-colors">
            <MoreVertical className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <p className={`text-[10px] uppercase tracking-widest font-bold ${
            isVlog ? 'text-purple-400' : 'text-surface-500'
          }`}>{displayCategory}</p>
          <span className="text-[10px] text-surface-400 font-mono">#{prod.id.toString().slice(-4)}</span>
        </div>
        <h4 className="font-semibold text-surface-200 line-clamp-1 group-hover:text-brand-400 transition-colors">{prod.name}</h4>
        <p className="text-xs text-surface-500 line-clamp-2 min-h-[32px]">{prod.description || 'Không có mô tả.'}</p>
        
        {!isVlog && (
          <div className="pt-2 mt-auto border-t border-surface-800/50 flex items-center justify-between mb-1">
            <div className="flex flex-col">
              <span className="text-[10px] text-surface-500 line-through">{formatCurrency(prod.shopPrice)}</span>
              <span className="text-sm font-bold text-white">{formatCurrency(prod.dealwearPrice)}</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-surface-500 block">Lợi nhuận</span>
              <span className="text-xs font-bold text-success-400">+{formatCurrency(prod.dealwearPrice - prod.shopPrice)}</span>
            </div>
          </div>
        )}

        {/* Vlog toggle button — always visible */}
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onToggleVlog(prod); }}
          className={`flex items-center justify-center gap-1.5 w-full py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all mt-1 ${
            isVlog
              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 hover:bg-purple-500/10 hover:text-purple-200'
              : 'bg-surface-800/60 text-surface-500 border border-surface-700/50 hover:bg-purple-500/10 hover:text-purple-400 hover:border-purple-500/30'
          }`}
        >
          <Film className="w-3 h-3" />
          {isVlog ? '✓ Đang là Vlog — Bỏ đặt' : 'Đặt làm Vlog'}
        </button>
        
        {/* Action Buttons */}
        {!isVlog && (
          <div className="flex gap-2">
            {isPending && (
              <>
                <Button size="sm" variant="brand" icon={CheckCircle2} className="flex-1 shadow-lg shadow-brand-500/20" onClick={(e) => { e.stopPropagation(); onApprove(prod); }}>Duyệt</Button>
                <Button size="sm" variant="outline" icon={Edit} className="bg-surface-800 border-surface-700" onClick={(e) => { e.stopPropagation(); onEditClick(prod); }}>Sửa</Button>
                <button type="button" aria-label="Từ chối sản phẩm" onClick={(e) => { e.stopPropagation(); onReject(prod); }} className="px-3 rounded-lg text-surface-400 hover:bg-danger-500/10 hover:text-danger-400 transition-colors border border-surface-700 hover:border-danger-500/30">
                  <XCircle className="w-4 h-4" />
                </button>
              </>
            )}
            {isActive && (
              <Button size="sm" variant="outline" icon={XCircle} fullWidth onClick={(e) => { e.stopPropagation(); onReject(prod); }}>Hạ kệ</Button>
            )}
            {isRejected && (
              <>
                <Button size="sm" variant="brand" className="flex-1" onClick={(e) => { e.stopPropagation(); onEditClick(prod); }}>Duyệt lại</Button>
                <Button size="sm" variant="outline" className="border-danger-500/30 text-danger-400 hover:bg-danger-500/10 px-3" onClick={(e) => { e.stopPropagation(); onDelete(prod); }}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </>
            )}
          </div>
        )}
        {isVlog && (
          <div className="flex gap-2">
            <Button size="sm" variant="outline" icon={Edit} className="flex-1 bg-surface-800 border-surface-700" onClick={(e) => { e.stopPropagation(); onEditClick(prod); }}>Sửa caption</Button>
            <Button size="sm" variant="outline" className="border-danger-500/30 text-danger-400 hover:bg-danger-500/10 px-3" onClick={(e) => { e.stopPropagation(); onDelete(prod); }}>
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}

ProductCardGridItem.propTypes = {
  prod: PropTypes.object.isRequired,
  onApprove: PropTypes.func.isRequired,
  onEditClick: PropTypes.func.isRequired,
  onReject: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onToggleVlog: PropTypes.func.isRequired,
};

function ProductListItem({ prod, onApprove, onEditClick, onReject, onDelete, onToggleVlog }) {
  const status = (prod.status || '').toLowerCase();
  const isPending = status === 'pending';
  const isRejected = status === 'rejected';
  const isVlog = (prod.category || '').toUpperCase() === 'VLOG';

  const displayCategory = (prod.categories && prod.categories.length > 0)
    ? prod.categories.map(c => c.name).join(', ')
    : (prod.category || 'THỜI TRANG');

  return (
    <div className={`p-3 border rounded-xl transition-colors flex items-center gap-4 ${
      isVlog 
        ? 'bg-purple-950/20 border-purple-500/30 hover:bg-purple-950/30' 
        : 'bg-surface-900/40 border-surface-700/50 hover:bg-surface-800/40'
    }`}>
      <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-surface-800 shrink-0">
        <img loading="lazy" src={prod.imageUrl} alt="" className="w-full h-full object-cover" />
        {isVlog && (
          <div className="absolute inset-0 bg-purple-600/50 flex items-center justify-center">
            <Film className="w-4 h-4 text-white" />
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h4 className="text-sm font-medium text-surface-200 truncate">{prod.name}</h4>
          {isVlog ? (
            <span className="text-[9px] bg-purple-500/20 text-purple-300 border border-purple-500/30 px-1.5 py-0.5 rounded-full font-bold uppercase">Vlog</span>
          ) : (
            <span className="text-[9px] bg-surface-800 text-surface-400 border border-surface-700 px-1.5 py-0.5 rounded-full font-medium">
              {displayCategory}
            </span>
          )}
        </div>
        <p className="text-xs text-surface-500 truncate">{prod.description}</p>
      </div>
      {!isVlog && (
        <div className="text-right px-4 hidden sm:block">
          <p className="text-xs font-bold text-white">{formatCurrency(prod.dealwearPrice)}</p>
          <p className="text-[10px] text-success-400">Profit: +{formatCurrency(prod.dealwearPrice - prod.shopPrice)}</p>
        </div>
      )}
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onToggleVlog(prod)}
          className={`p-2 rounded-lg transition-colors ${
            isVlog 
              ? 'text-purple-400 bg-purple-500/20 hover:bg-purple-500/30' 
              : 'text-surface-400 hover:text-purple-400 hover:bg-purple-500/10'
          }`}
          title={isVlog ? 'Bỏ đặt Vlog' : 'Đặt làm Vlog'}
        >
          <Film className="w-4 h-4" />
        </button>
        {!isVlog && isPending && (
          <button type="button" onClick={() => onApprove(prod)} className="p-2 rounded-lg text-surface-400 hover:text-success-400 hover:bg-success-500/10" title="Duyệt nhanh"><CheckCircle2 className="w-4 h-4" /></button>
        )}
        <button type="button" onClick={() => onEditClick(prod)} className="p-2 rounded-lg text-surface-400 hover:text-brand-400 hover:bg-brand-500/10" title="Chỉnh sửa"><Edit className="w-4 h-4" /></button>
        {isRejected ? (
          <button type="button" onClick={() => onDelete(prod)} className="p-2 rounded-lg text-surface-400 hover:text-danger-400 hover:bg-danger-500/10" title="Xóa vĩnh viễn khỏi Database"><Trash2 className="w-4 h-4" /></button>
        ) : (
          <button type="button" onClick={() => onReject(prod)} className="p-2 rounded-lg text-surface-400 hover:text-danger-400 hover:bg-danger-500/10" title="Từ chối / Hạ kệ"><XCircle className="w-4 h-4" /></button>
        )}
      </div>
    </div>
  );
}

ProductListItem.propTypes = {
  prod: PropTypes.object.isRequired,
  onApprove: PropTypes.func.isRequired,
  onEditClick: PropTypes.func.isRequired,
  onReject: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  onToggleVlog: PropTypes.func.isRequired,
};

function EditProductModal({
  editingProduct,
  editFormData,
  setEditFormData,
  categoryTree,
  selectedCategories,
  setSelectedCategories,
  onClose,
  onApprove,
  onSaveOnly
}) {
  if (!editingProduct) return null;

  return (
    <Modal
      isOpen={!!editingProduct}
      onClose={onClose}
      title="Kiểm duyệt & Chỉnh sửa sản phẩm"
      size="lg"
    >
      <div className="space-y-4 pt-2">
        <div className="flex flex-col md:flex-row gap-6">
          {/* Image Preview Section */}
          <div className="md:w-1/3 space-y-4">
            <div className="aspect-[3/4] rounded-xl overflow-hidden bg-surface-800 border border-surface-700/50 relative group">
              <img loading="lazy" src={editFormData.imageUrl} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <p className="text-[10px] text-white font-bold uppercase tracking-widest">Ảnh đại diện</p>
              </div>
            </div>

            {/* Gallery Preview */}
            {editFormData.gallery && editFormData.gallery.length > 0 && (
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-surface-500 mb-2">Ảnh phụ ({editFormData.gallery.length})</p>
                <div className="grid grid-cols-4 gap-2">
                  {editFormData.gallery.map((img) => (
                    <button 
                      key={img} 
                      type="button"
                      aria-label={`Chọn ảnh ${img}`}
                      className={`aspect-square rounded-lg overflow-hidden border cursor-pointer transition ${editFormData.imageUrl === img ? 'border-brand-500 scale-105 shadow-lg shadow-brand-500/20' : 'border-surface-700 bg-surface-800 hover:border-surface-500'}`} 
                      onClick={() => setEditFormData({...editFormData, imageUrl: img})}
                    >
                      <img loading="lazy" src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="md:w-2/3 space-y-4">
            <Input 
              label="Tên sản phẩm" 
              value={editFormData.name}
              onChange={(e) => setEditFormData({...editFormData, name: e.target.value})}
            />
            
            <div className="grid grid-cols-2 gap-4">
              <Input 
                label="Giá gốc tại Shop (đ)" 
                type="number"
                min="0"
                onKeyPress={preventNonNumericInput}
                value={editFormData.shopPrice}
                onChange={(e) => { const val = Number(e.target.value); if (val >= 0) setEditFormData({...editFormData, shopPrice: e.target.value}); }}
              />
              <Input 
                label="Giá bán trên DealWear" 
                type="number"
                min="0"
                onKeyPress={preventNonNumericInput}
                value={editFormData.dealwearPrice}
                onChange={(e) => { const val = Number(e.target.value); if (val >= 0) setEditFormData({...editFormData, dealwearPrice: e.target.value}); }}
                className="border-brand-500/30 focus:border-brand-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <TagInput 
                label="Kích cỡ" 
                value={editFormData.sizes || ''}
                placeholder="Nhập & nhấn phẩy..."
                onChange={(val) => setEditFormData({...editFormData, sizes: val})}
              />
              <TagInput 
                label="Màu sắc" 
                value={editFormData.colors || ''}
                placeholder="Nhập & nhấn phẩy..."
                onChange={(val) => setEditFormData({...editFormData, colors: val})}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input 
                label="Thời gian đăng lên Shop (Sắp xếp Mới/Cũ)" 
                type="datetime-local"
                value={editFormData.createdAt || ''}
                onChange={(e) => setEditFormData({...editFormData, createdAt: e.target.value})}
              />
              <div className="flex flex-col justify-center bg-surface-900/80 border border-surface-700/50 rounded-xl px-4 py-2">
                <span className="text-[10px] uppercase font-bold text-surface-500 tracking-wider">Thời gian ghi nhận</span>
                <span className="text-xs text-brand-400 font-mono font-bold">
                  {editingProduct?.createdAt ? new Date(editingProduct.createdAt).toLocaleString('vi-VN') : 'Mới khởi tạo'}
                </span>
              </div>
            </div>

            {/* Danh mục sản phẩm — dùng cùng hệ thống category tree */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium text-surface-300">
                <Tag className="w-4 h-4 text-brand-400" />
                Chọn danh mục sản phẩm
              </div>
              <div className="rounded-xl border border-surface-700 bg-surface-900/60 p-3 max-h-48 overflow-y-auto">
                {categoryTree.length === 0 ? (
                  <p className="text-xs text-surface-500 py-2">Không có danh mục nào. Kiểm tra kết nối.</p>
                ) : (
                  <CategoryCheckboxTree
                    categories={categoryTree}
                    selected={selectedCategories}
                    onChange={setSelectedCategories}
                  />
                )}
              </div>
              <p className="text-[10px] text-surface-500">Có thể chọn nhiều danh mục. Bỏ qua nếu chưa muốn phân loại.</p>
            </div>
            
            <div className="bg-success-500/10 border border-success-500/20 rounded-xl p-3 flex items-center justify-between mt-2">
              <span className="text-sm font-medium text-success-400/80 flex items-center gap-1.5">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Lợi nhuận dự kiến
              </span>
              <span className="text-xl font-bold text-success-400">
                +{formatCurrency(Math.max(0, editFormData.dealwearPrice - editFormData.shopPrice))}
              </span>
            </div>

            <div className="space-y-1">
              <label htmlFor="product-description" className="block text-sm font-medium text-surface-300">Mô tả (Caption từ Instagram)</label>
              <textarea 
                id="product-description"
                rows={6}
                value={editFormData.description}
                onChange={(e) => setEditFormData({...editFormData, description: e.target.value})}
                className="w-full rounded-xl bg-surface-900 border border-surface-700 p-3 text-surface-100 placeholder:text-surface-600 focus:outline-none focus:ring-2 focus:ring-brand-500/50 text-xs resize-none leading-relaxed"
              ></textarea>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 justify-end pt-4 border-t border-surface-800">
          <Button variant="ghost" onClick={onClose}>Hủy bỏ</Button>
          <Button variant="outline" icon={Save} onClick={() => onSaveOnly(editingProduct, editFormData, selectedCategories)}>
            Chỉ lưu thay đổi
          </Button>
          <Button variant="brand" icon={CheckCircle2} onClick={() => onApprove(editingProduct, editFormData, selectedCategories)}>
            Lưu & Xuất bản lên kệ
          </Button>
        </div>
      </div>
    </Modal>
  );
}

EditProductModal.propTypes = {
  editingProduct: PropTypes.object,
  editFormData: PropTypes.object.isRequired,
  setEditFormData: PropTypes.func.isRequired,
  categoryTree: PropTypes.array.isRequired,
  selectedCategories: PropTypes.array.isRequired,
  setSelectedCategories: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
  onApprove: PropTypes.func.isRequired,
  onSaveOnly: PropTypes.func.isRequired,
};

function ApproveCategoryModal({
  approveTarget,
  categoryTree,
  selectedCategories,
  setSelectedCategories,
  isApprovingSaving,
  onClose,
  onConfirm
}) {
  if (!approveTarget) return null;

  return (
    <Modal
      isOpen={!!approveTarget}
      onClose={onClose}
      title={`Duyệt sản phẩm: "${approveTarget?.prod?.name}"`}
      size="md"
    >
      <div className="space-y-5">
        {/* Preview sản phẩm */}
        <div className="flex gap-3 p-3 bg-surface-800/50 rounded-xl">
          {approveTarget?.prod?.imageUrl && (
            <img
              src={approveTarget.prod.imageUrl}
              alt={approveTarget.prod.name}
              className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
            />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-white font-semibold text-sm line-clamp-2">{approveTarget?.prod?.name}</p>
            <p className="text-surface-400 text-xs mt-0.5">
              {approveTarget?.prod?.shopPrice && `Giá shop: ${Number(approveTarget.prod.shopPrice).toLocaleString('vi-VN')}đ`}
            </p>
          </div>
        </div>

        {/* Checkbox danh mục */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Tag className="w-4 h-4 text-brand-400" />
            <span className="text-sm font-semibold text-white">Chọn danh mục sản phẩm</span>
            {selectedCategories.length > 0 && (
              <span className="text-xs bg-brand-500/20 text-brand-300 px-2 py-0.5 rounded-full">
                {selectedCategories.length} đã chọn
              </span>
            )}
          </div>

          {categoryTree.length === 0 ? (
            <p className="text-surface-400 text-xs text-center py-4">
              Chưa có danh mục — vào <strong>Quản lý Danh mục</strong> để tạo
            </p>
          ) : (
            <div className="max-h-64 overflow-y-auto border border-surface-700/50 rounded-xl p-3 bg-surface-800/30 space-y-0.5">
              <CategoryCheckboxTree
                categories={categoryTree}
                selected={selectedCategories}
                onChange={setSelectedCategories}
              />
            </div>
          )}
          <p className="text-[10px] text-surface-500 mt-1.5">
            Có thể chọn nhiều danh mục. Bỏ qua nếu chưa muốn phân loại.
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2 border-t border-surface-700/30">
          <Button
            variant="ghost"
            onClick={onClose}
            className="flex-1"
          >
            Hủy
          </Button>
          <Button
            variant="brand"
            icon={isApprovingSaving ? Loader2 : CheckCircle2}
            onClick={onConfirm}
            disabled={isApprovingSaving}
            className={`flex-1 ${isApprovingSaving ? 'animate-pulse' : ''}`}
          >
            {isApprovingSaving ? 'Đang duyệt...' : 'Xác nhận duyệt'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

ApproveCategoryModal.propTypes = {
  approveTarget: PropTypes.object,
  categoryTree: PropTypes.array.isRequired,
  selectedCategories: PropTypes.array.isRequired,
  setSelectedCategories: PropTypes.func.isRequired,
  isApprovingSaving: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
};

export default function ShopConsolePage() {
  'use no memo';
  const { id } = useParams();
  const navigate = useNavigate();
  const { shops, loading, updateShopProduct, deleteShopProduct, refreshShops } = useShops();
  
  const [activeTab, setActiveTab] = useState('pending'); // pending, active, rejected
  const [search, setSearch] = useState('');
  const [isCrawling, setIsCrawling] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // grid, list

  const [editingProduct, setEditingProduct] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'oldest' | 'price-desc' | 'price-asc'
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 16;
  const productsSectionRef = useRef(null);

  // Category approval modal
  const [approveTarget, setApproveTarget] = useState(null);  // sản phẩm đang chờ approve
  const [categoryTree, setCategoryTree] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [isApprovingSaving, setIsApprovingSaving] = useState(false);

  const shop = shops.find(s => s.id.toString() === id);

  const fetchLatestCategories = useCallback(() => {
    getCategoryTree()
      .then(tree => setCategoryTree(Array.isArray(tree) ? tree : []))
      .catch(() => {});
  }, []);

  // Tải cây danh mục ban đầu & khi tab/cửa sổ được focus lại
  useEffect(() => {
    fetchLatestCategories();
    window.addEventListener('focus', fetchLatestCategories);
    return () => window.removeEventListener('focus', fetchLatestCategories);
  }, [fetchLatestCategories]);

  // Sync data on load
  useEffect(() => {
    if (!shop && !loading) {
      refreshShops();
    }
  }, [shop, loading, refreshShops]);

  const filteredProducts = getFilteredAndSortedProducts(shop, activeTab, search, sortBy);


  // Scroll smoothly to products section when page changes
  useEffect(() => {
    if (productsSectionRef.current) {
      productsSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [currentPage]);

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE) || 1;
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handleStartCrawl = async () => {
    if (!shop) return;
    const target = shop.website?.split('instagram.com/')?.[1]?.replace(/\/$/, '') || shop.slug;
    
    setIsCrawling(true);
    try {
      toast.loading(`Đang khởi động cào cho ${target}...`, { id: 'crawl' });
      await crawlerService.startCrawl(target, shop.id);
      toast.success('Yêu cầu cào đã được gửi! Chờ kết quả...', { id: 'crawl' });
    } catch (err) {
      console.error('Crawl Error:', err);
      toast.error('Không thể kết nối tới Crawler Service', { id: 'crawl' });
    }
    setIsCrawling(false);
  };

  const handleApprove = (prod, updatedData = {}) => {
    fetchLatestCategories();
    setApproveTarget({ prod, updatedData });
    const existingCats = prod.categories?.map(c => String(c.id)) || [];
    setSelectedCategories(existingCats);
  };

  const handleApproveConfirm = async () => {
    if (!approveTarget) return;
    const { prod, updatedData } = approveTarget;
    setIsApprovingSaving(true);
    try {
      const sizes = parseArrayValue(updatedData.sizes, prod.sizes);
      const colors = parseArrayValue(updatedData.colors, prod.colors);

      const catNames = getCategoryNamesFromIds(categoryTree, selectedCategories);
      const primaryCategory = catNames.length > 0 ? catNames.join(', ') : prod.category;
      const categoryObjects = getCategoryObjectsFromIds(categoryTree, selectedCategories);

      const formattedCreatedAt = safeIsoDate(updatedData.createdAt);

      const payload = {
        name: prod.name,
        description: prod.description,
        imageUrl: prod.imageUrl,
        gallery: prod.gallery || [],
        ...updatedData,
        category: primaryCategory,
        categories: categoryObjects,
        sizes,
        colors,
        shopPrice: Number.parseFloat(updatedData.shopPrice ?? prod.shopPrice) || 0,
        dealwearPrice: Number.parseFloat(updatedData.dealwearPrice ?? prod.dealwearPrice) || 0,
        status: 'APPROVED',
        ...(formattedCreatedAt ? { createdAt: formattedCreatedAt } : {})
      };

      await safeAssignCategories(prod.id, selectedCategories);
      await updateShopProduct(shop.id, prod.id, payload);
      toast.success('Đã duyệt và đưa sản phẩm lên kệ!');
      setApproveTarget(null);
      setSelectedCategories([]);
      setEditingProduct(null);
      setIsApprovingSaving(false);
      fetchLatestCategories();
      refreshShops();
    } catch (err) {
      console.error('Approve Error:', err);
      toast.error('Có lỗi xảy ra khi duyệt');
      setIsApprovingSaving(false);
    }
  };

  const handleApproveDirectly = async (prod, updatedData = {}, categories = []) => {
    if (!prod) return;
    setIsApprovingSaving(true);
    try {
      const sizes = parseArrayValue(updatedData.sizes, prod.sizes);
      const colors = parseArrayValue(updatedData.colors, prod.colors);

      const catNames = getCategoryNamesFromIds(categoryTree, categories);
      const primaryCategory = catNames.length > 0 ? catNames.join(', ') : (updatedData.category || prod.category);
      const categoryObjects = getCategoryObjectsFromIds(categoryTree, categories);

      const formattedCreatedAt = safeIsoDate(updatedData.createdAt);

      const payload = {
        name: prod.name,
        description: prod.description,
        imageUrl: prod.imageUrl,
        gallery: prod.gallery || [],
        ...updatedData,
        category: primaryCategory,
        categories: categoryObjects,
        sizes,
        colors,
        shopPrice: Number.parseFloat(updatedData.shopPrice ?? prod.shopPrice) || 0,
        dealwearPrice: Number.parseFloat(updatedData.dealwearPrice ?? prod.dealwearPrice) || 0,
        status: 'APPROVED',
        ...(formattedCreatedAt ? { createdAt: formattedCreatedAt } : {})
      };

      await safeAssignCategories(prod.id, categories);
      await updateShopProduct(shop.id, prod.id, payload);
      toast.success('Đã duyệt và xuất bản lên kệ!');
      setEditingProduct(null);
      setSelectedCategories([]);
      fetchLatestCategories();
      refreshShops();
      setIsApprovingSaving(false);
    } catch (err) {
      console.error('Approve Error:', err);
      toast.error('Có lỗi xảy ra khi duyệt');
      setIsApprovingSaving(false);
    }
  };

  const handleSaveOnly = async (prod, updatedData = {}, categories = []) => {
    if (!prod) return;
    try {
      const sizes = parseArrayValue(updatedData.sizes, prod.sizes);
      const colors = parseArrayValue(updatedData.colors, prod.colors);

      const catNames = getCategoryNamesFromIds(categoryTree, categories);
      const primaryCategory = catNames.length > 0 ? catNames.join(', ') : (updatedData.category || prod.category);
      const categoryObjects = getCategoryObjectsFromIds(categoryTree, categories);

      const formattedCreatedAt = safeIsoDate(updatedData.createdAt);

      const payload = {
        name: prod.name,
        description: prod.description,
        imageUrl: prod.imageUrl,
        gallery: prod.gallery || [],
        ...updatedData,
        category: primaryCategory,
        categories: categoryObjects,
        sizes,
        colors,
        shopPrice: Number.parseFloat(updatedData.shopPrice ?? prod.shopPrice) || 0,
        dealwearPrice: Number.parseFloat(updatedData.dealwearPrice ?? prod.dealwearPrice) || 0,
        status: prod.status || 'PENDING',
        ...(formattedCreatedAt ? { createdAt: formattedCreatedAt } : {})
      };

      await safeAssignCategories(prod.id, categories);
      await updateShopProduct(shop.id, prod.id, payload);
      toast.success('Đã lưu thay đổi thành công!');
      setEditingProduct(null);
      setSelectedCategories([]);
      fetchLatestCategories();
      refreshShops();
    } catch (err) {
      toast.error('Có lỗi xảy ra khi lưu');
      console.error('Save Only Error:', err);
    }
  };

  const handleReject = async (prod) => {
    try {
      const payload = {
        name: prod.name,
        description: prod.description,
        imageUrl: prod.imageUrl,
        gallery: prod.gallery || [],
        shopPrice: Number.parseFloat(prod.shopPrice) || 0,
        dealwearPrice: Number.parseFloat(prod.dealwearPrice) || 0,
        category: prod.category,
        sizes: typeof prod.sizes === 'string' ? JSON.parse(prod.sizes || '[]') : (prod.sizes || []),
        colors: typeof prod.colors === 'string' ? JSON.parse(prod.colors || '[]') : (prod.colors || []),
        status: 'REJECTED'
      };

      toast.promise(
        updateShopProduct(shop.id, prod.id, payload),
        {
          loading: 'Đang thao tác...',
          success: 'Đã hoàn tất',
          error: 'Có lỗi xảy ra'
        }
      );
    } catch (err) {
      console.error('Reject Error:', err);
    }
  };

  const handleToggleVlog = async (prod) => {
    const currentIsVlog = (prod.category || '').toUpperCase() === 'VLOG';
    const newCategory = currentIsVlog ? (prod._prevCategory || 'THOI_TRANG') : 'VLOG';
    try {
      const sizes = typeof prod.sizes === 'string' ? JSON.parse(prod.sizes || '[]') : (prod.sizes || []);
      const colors = typeof prod.colors === 'string' ? JSON.parse(prod.colors || '[]') : (prod.colors || []);
      const payload = {
        name: prod.name,
        description: prod.description,
        imageUrl: prod.imageUrl,
        gallery: prod.gallery || [],
        shopPrice: Number.parseFloat(prod.shopPrice) || 0,
        dealwearPrice: Number.parseFloat(prod.dealwearPrice) || 0,
        category: newCategory,
        sizes,
        colors,
        status: prod.status,
      };
      toast.promise(
        updateShopProduct(shop.id, prod.id, payload),
        {
          loading: currentIsVlog ? 'Đang bỏ đặt Vlog...' : 'Đang đặt làm Vlog...',
          success: currentIsVlog ? '✅ Đã bỏ Vlog' : '📸 Đã đặt làm Vlog!',
          error: 'Có lỗi xảy ra'
        }
      );
    } catch (err) {
      console.error('Toggle vlog error:', err);
    }
  };

  const handleDelete = async (prod) => {
    if (globalThis.confirm(`Bạn có chắc chắn muốn xóa vĩnh viễn sản phẩm "${prod.name}" không?\nThao tác này không thể hoàn tác.`)) {
      try {
        toast.promise(
          deleteShopProduct(shop.id, prod.id),
          {
            loading: 'Đang xóa...',
            success: 'Đã xóa sản phẩm vĩnh viễn',
            error: 'Có lỗi xảy ra khi xóa'
          }
        );
      } catch (err) {
        console.error('Delete Error:', err);
      }
    }
  };

  const handleEditClick = (prod) => {
    fetchLatestCategories();
    setEditingProduct(prod);
    // Pre-load existing assigned taxonomy categories
    const existingCats = prod.categories?.map(c => String(c.id)) || [];
    setSelectedCategories(existingCats);
    setEditFormData({
      name: prod.name,
      description: prod.description || '',
      shopPrice: prod.shopPrice || 0,
      dealwearPrice: prod.dealwearPrice || 0,
      category: prod.category || 'INSTAGRAM_CRAWLED',
      imageUrl: prod.imageUrl,
      gallery: prod.gallery || [],
      sizes: parseArrayToString(prod.sizes),
      colors: parseArrayToString(prod.colors),
      createdAt: formatDateTimeLocal(prod.createdAt)
    });
  };

  if (loading && !shop) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <Loader2 className="w-10 h-10 text-brand-500 animate-spin" />
        <p className="text-surface-400 animate-pulse">Đang tải dữ liệu cửa hàng...</p>
      </div>
    );
  }

  if (!shop) {
    return (
      <div className="p-8 text-center">
        <p className="text-surface-400">Không tìm thấy shop này.</p>
        <Button onClick={() => navigate('/admin/partner-shops')} variant="ghost" className="mt-4">Quay lại</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in pb-20">
      {/* Glass Header */}
      <div className="relative overflow-hidden rounded-3xl border border-surface-700/50 bg-surface-900/50 backdrop-blur-xl">
        {/* Banner Blur Background */}
        <div className="absolute inset-0 -z-10 opacity-20 blur-3xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500 rounded-full mix-blend-multiply filter blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-info-500 rounded-full mix-blend-multiply filter blur-3xl"></div>
        </div>

        <div className="p-6 md:p-8">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="relative group">
              <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-brand-500/30 bg-surface-800 shadow-2xl transition-transform group-hover:scale-105">
                {(() => {
                  const isAuAgpt = shop.logo?.includes('auagpt') || shop.logo?.startsWith('/src/image/') || shop.slug === 'aphiau-garments' || shop.slug === 'au-agpt';
                  const resolvedLogo = isAuAgpt ? auagptImg : shop.logo;
                  return resolvedLogo ? (
                    <img loading="lazy" src={resolvedLogo} alt={shop.name} className="w-full h-full object-cover" onError={e => { e.target.style.display = 'none'; }} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-surface-800">
                      <Camera className="w-8 h-8 text-surface-600" />
                    </div>
                  );
                })()}
              </div>
              <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center shadow-lg">
                <Settings className="w-4 h-4 text-white" />
              </div>
            </div>

            <div className="flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-3xl font-bold text-white tracking-tight">{shop.name}</h1>
                <Badge variant="brand">{shop.category}</Badge>
                <Badge status={shop.status}>{shop.status === 'active' ? 'Hoạt động' : 'Tạm dừng'}</Badge>
              </div>
              <p className="text-surface-400 max-w-2xl line-clamp-2">{shop.description}</p>
              
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a href={shop.website} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-xs font-medium text-brand-400 hover:text-brand-300 transition-colors bg-brand-500/10 px-3 py-1.5 rounded-full">
                  <Camera className="w-3.5 h-3.5" />
                  Instagram Profile
                  <ExternalLink className="w-3 h-3" />
                </a>
                <span className="text-surface-500 text-xs flex items-center gap-1">
                  <Package className="w-3.5 h-3.5" />
                  {shop.products.length} sản phẩm trong kho
                </span>
              </div>
            </div>

            <div className="flex gap-2 w-full md:w-auto">
              <Button variant="ghost" icon={ArrowLeft} onClick={() => navigate('/admin/partner-shops')} className="flex-1 md:flex-none">Thoát</Button>
              <Button variant="outline" icon={RefreshCcw} onClick={refreshShops} className="flex-1 md:flex-none">Làm mới</Button>
            </div>
          </div>
        </div>
      </div>

      {/* Control Center */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 overflow-hidden border-surface-700/50 bg-surface-900/40 backdrop-blur-md">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Zap className="w-5 h-5 text-warning-500" />
                Crawler Command Center
              </h2>
              <div className="flex items-center gap-2 p-1 bg-surface-800/50 rounded-lg border border-surface-700/50">
                <button type="button" aria-label="Xem dạng lưới" onClick={() => setViewMode('grid')} className={`p-1.5 rounded-md transition ${viewMode === 'grid' ? 'bg-brand-600 text-white shadow-lg' : 'text-surface-500 hover:text-surface-300'}`}><LayoutGrid className="w-4 h-4" /></button>
                <button type="button" aria-label="Xem dạng danh sách" onClick={() => setViewMode('list')} className={`p-1.5 rounded-md transition ${viewMode === 'list' ? 'bg-brand-600 text-white shadow-lg' : 'text-surface-500 hover:text-surface-300'}`}><List className="w-4 h-4" /></button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1 group">
                <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                  <Search className="w-4 h-4 text-surface-500 group-focus-within:text-brand-500 transition-colors" />
                </div>
                <input 
                  type="text" 
                  defaultValue={shop.website}
                  placeholder="Instagram URL..." 
                  className="w-full bg-surface-950/50 border border-surface-700 rounded-xl py-3 pl-10 pr-4 text-sm text-surface-100 placeholder:text-surface-600 focus:outline-none focus:ring-2 focus:ring-brand-500/40 transition shadow-inner"
                />
              </div>
              <Button 
                variant="brand" 
                size="lg" 
                icon={isCrawling ? Loader2 : Zap} 
                className={`shadow-lg shadow-brand-500/20 px-8 ${isCrawling ? 'opacity-70 cursor-not-allowed' : 'hover:scale-105 active:scale-95'}`}
                onClick={handleStartCrawl}
                disabled={isCrawling}
              >
                {isCrawling ? 'Đang cào...' : 'BLAST CRAWL'}
              </Button>
            </div>
            
            <p className="text-[10px] text-surface-500 mt-3 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-success-500" />
              Crawler sẽ tự động bóc tách ảnh, caption và tạo nháp sản phẩm vào mục "Chờ duyệt".
            </p>
          </div>
        </Card>

        <Card className="border-brand-500/20 bg-brand-500/5 backdrop-blur-md">
          <div className="p-6 h-full flex flex-col">
            <h3 className="text-sm font-semibold text-brand-300 uppercase tracking-wider mb-4">Cài đặt Markup</h3>
            <div className="space-y-4 flex-1">
              <div className="flex items-center justify-between">
                <span className="text-surface-400 text-sm">Hoa hồng hệ thống:</span>
                <span className="text-white font-bold">{shop.commissionRate}%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-surface-400 text-sm">Giảm giá cho khách:</span>
                <span className="text-success-400 font-bold">{shop.discountPercent}%</span>
              </div>
              <div className="h-[1px] bg-surface-700/50"></div>
              <div className="flex items-center justify-between">
                <span className="text-surface-400 text-sm">Mã Voucher:</span>
                <Badge variant="outline" className="border-brand-500/30 text-brand-400 font-mono">{shop.discountCode || 'N/A'}</Badge>
              </div>
            </div>
            <Button variant="ghost" size="sm" fullWidth className="mt-4 border-brand-500/10 hover:bg-brand-500/10">Sửa cấu hình shop</Button>
          </div>
        </Card>
      </div>

      {/* Tabs & Content */}
      <div ref={productsSectionRef} className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center p-1 bg-surface-900/60 border border-surface-700/50 rounded-2xl">
            {[
              { id: 'pending', label: 'Chờ duyệt', icon: RefreshCcw, color: 'text-warning-500' },
              { id: 'active', label: 'Đang bán', icon: CheckCircle2, color: 'text-success-500' },
              { id: 'rejected', label: 'Từ chối', icon: XCircle, color: 'text-danger-500' },
              { id: 'vlog', label: 'Vlog', icon: Film, color: 'text-purple-400' },
            ].map(tab => (
              <button type="button"
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); setCurrentPage(1); }}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition duration-300 ${getTabButtonClass(tab.id, activeTab)}`}
              >
                <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? tab.color : ''}`} />
                {tab.label}
                <span className={`ml-1 text-[10px] px-1.5 py-0.5 rounded-full ${activeTab === tab.id ? 'bg-surface-700' : 'bg-surface-800'}`}>
                  {countShopProductsByStatus(shop.products, tab.id)}
                </span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64 group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500 group-focus-within:text-brand-500 transition-colors" />
              <input 
                type="text" 
                value={search}
                aria-label="Tìm kiếm sản phẩm"
                onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                placeholder="Tìm sản phẩm..." 
                className="w-full bg-surface-900/60 border border-surface-700/50 rounded-xl py-2.5 pl-10 pr-4 text-sm text-surface-200 focus:outline-none focus:ring-2 focus:ring-brand-500/30 transition"
              />
            </div>

            <select
              aria-label="Sắp xếp sản phẩm"
              value={sortBy}
              onChange={(e) => { setSortBy(e.target.value); setCurrentPage(1); }}
              className="bg-surface-900/60 border border-surface-700/50 rounded-xl px-3 py-2.5 text-xs font-semibold text-surface-200 focus:outline-none focus:ring-2 focus:ring-brand-500/30 transition cursor-pointer"
            >
              <option value="newest">🕒 Mới nhất (Mới đăng trước)</option>
              <option value="oldest">⏳ Cũ nhất (Đăng từ trước)</option>
              <option value="price-desc">💲 Giá: Cao ➔ Thấp</option>
              <option value="price-asc">💲 Giá: Thấp ➔ Cao</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 bg-surface-900/20 rounded-3xl border-2 border-dashed border-surface-800">
            <div className="w-16 h-16 bg-surface-800/50 rounded-full flex items-center justify-center mb-4">
              <Package className="w-8 h-8 text-surface-600" />
            </div>
            <h3 className="text-surface-300 font-bold text-lg">Không tìm thấy sản phẩm nào</h3>
            <p className="text-surface-500 text-sm">Hãy thử thay đổi bộ lọc hoặc khởi động crawler mới.</p>
          </div>
        ) : (
          <>
            <div className={viewMode === 'grid' ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" : "space-y-3"}>
              {paginatedProducts.map(prod => (
                viewMode === 'grid' ? (
                  <ProductCardGridItem
                    key={prod.id}
                    prod={prod}
                    onApprove={handleApprove}
                    onEditClick={handleEditClick}
                    onReject={handleReject}
                    onDelete={handleDelete}
                    onToggleVlog={handleToggleVlog}
                  />
                ) : (
                  <ProductListItem
                    key={prod.id}
                    prod={prod}
                    onApprove={handleApprove}
                    onEditClick={handleEditClick}
                    onReject={handleReject}
                    onDelete={handleDelete}
                    onToggleVlog={handleToggleVlog}
                  />
                )
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-surface-800/60 mt-6">
                <p className="text-xs text-surface-400">
                  Hiển thị <span className="font-bold text-white">{(currentPage - 1) * ITEMS_PER_PAGE + 1}</span> - <span className="font-bold text-white">{Math.min(currentPage * ITEMS_PER_PAGE, filteredProducts.length)}</span> trên tổng số <span className="font-bold text-white">{filteredProducts.length}</span> sản phẩm
                </p>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                    disabled={currentPage === 1}
                    className="p-2 rounded-xl bg-surface-900 border border-surface-700/60 text-surface-300 hover:text-white hover:bg-surface-800 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                    aria-label="Trang trước"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter(page => page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1)
                    .map((page, idx, arr) => {
                      const prevPage = arr[idx - 1];
                      const showEllipsis = prevPage && page - prevPage > 1;

                      return (
                        <div key={page} className="flex items-center gap-1.5">
                          {showEllipsis && (
                            <span className="px-2 text-surface-500 text-xs font-mono">...</span>
                          )}
                          <button
                            type="button"
                            onClick={() => setCurrentPage(page)}
                            className={`w-9 h-9 rounded-xl text-xs font-semibold transition cursor-pointer ${
                              currentPage === page
                                ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/20'
                                : 'bg-surface-900 border border-surface-700/60 text-surface-400 hover:text-white hover:bg-surface-800'
                            }`}
                          >
                            {page}
                          </button>
                        </div>
                      );
                    })}

                  <button
                    type="button"
                    onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-xl bg-surface-900 border border-surface-700/60 text-surface-300 hover:text-white hover:bg-surface-800 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
                    aria-label="Trang sau"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Edit Modal */}
      <EditProductModal
        editingProduct={editingProduct}
        editFormData={editFormData}
        setEditFormData={setEditFormData}
        categoryTree={categoryTree}
        selectedCategories={selectedCategories}
        setSelectedCategories={setSelectedCategories}
        onClose={() => { setEditingProduct(null); setSelectedCategories([]); }}
        onApprove={handleApproveDirectly}
        onSaveOnly={handleSaveOnly}
      />

      {/* Modal gán danh mục khi Approve */}
      <ApproveCategoryModal
        approveTarget={approveTarget}
        categoryTree={categoryTree}
        selectedCategories={selectedCategories}
        setSelectedCategories={setSelectedCategories}
        isApprovingSaving={isApprovingSaving}
        onClose={() => { setApproveTarget(null); setSelectedCategories([]); }}
        onConfirm={handleApproveConfirm}
      />
    </div>
  );
}
