/**
 * ProductsPage — Professional product management with full CRUD,
 * image thumbnails, preview, search, filter, and data flows to public site.
 */
import { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import {
  Plus, Search, Edit2, Trash2, ExternalLink, Filter, Image,
  Copy, CheckCheck, Package, Link2, AlertTriangle, ChartNoAxesCombined, MousePointerClick, TrendingUp, ChevronLeft, ChevronRight, RefreshCw
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import { useProducts } from '../../store/ProductContext';
import { formatCurrency } from '../../utils/formatters';
import { toast } from 'react-hot-toast';
import api from '../../services/api';
import { useSearchParams } from 'react-router-dom';

const statusLabels = { active: 'Đang bán', pending: 'Chờ duyệt', inactive: 'Ngưng bán' };
const statusOptions = [
  { value: 'active', label: 'Đang bán' },
  { value: 'pending', label: 'Chờ duyệt' },
  { value: 'inactive', label: 'Ngưng bán' },
];
const categoryOptions = ['Thời trang', 'Điện tử', 'Mỹ phẩm', 'Phụ kiện', 'Gia dụng'];
const filterCategories = ['Tất cả', ...categoryOptions];

const EMPTY_FORM = {
  name: '', sku: '', category: 'Thời trang', price: '', originalPrice: '',
  commission: '', stock: '', imageUrl: '', affiliateLink: '', description: '', status: 'active',
  discount: '',
};

// --- Helper Functions to reduce Cognitive Complexity ---
const processNumericValue = (value) => {
  const cleanNumber = String(value).replace(/\D/g, '');
  return cleanNumber === '' ? '' : Number.parseInt(cleanNumber, 10);
};

const syncPrices = (field, nextObj) => {
  const p = Number(nextObj.price || 0);
  const op = Number(nextObj.originalPrice || 0);
  const d = Number(nextObj.discount || 0);

  if (field === 'price' && op > 0 && p < op) {
    nextObj.discount = Math.round(((op - p) / op) * 100);
  } else if (field === 'originalPrice' && d > 0) {
    nextObj.price = Math.round(op * (1 - d / 100));
  } else if (field === 'discount' && op > 0) {
    nextObj.price = Math.round(op * (1 - d / 100));
  }
};

const generateSku = (name) => {
  const randomStr = (globalThis.crypto.getRandomValues(new Uint32Array(1))[0] % 1000);
  return String(name)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-{2,}/g, '-') + '-' + randomStr;
};

const getStockColor = (stock) => {
  if (stock === 0) return 'text-danger-400';
  if (stock < 20) return 'text-warning-400';
  return 'text-surface-300';
};

let cachedDraft = null;
try {
  cachedDraft = localStorage.getItem('affiliate_product_draft');
} catch (e) { console.warn('Storage error:', e); }

const getDraft = () => {
  if (cachedDraft) {
    try { return JSON.parse(cachedDraft); } catch (e) { console.warn('Storage error:', e); }
  }
  return EMPTY_FORM;
};

const saveDraft = (val) => {
  const str = JSON.stringify(val);
  cachedDraft = str;
  try { localStorage.setItem('affiliate_product_draft', str); } catch (e) { console.warn('Storage error:', e); }
};

const clearDraft = () => {
  cachedDraft = null;
  try { localStorage.removeItem('affiliate_product_draft'); } catch (e) { console.warn('Storage error:', e); }
};

const ProductTableContent = ({ productsLoading, filtered, statusLabels, copyLink, copiedId, openEdit, openDelete }) => {
  if (productsLoading) {
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-surface-700/50">
              <th className="text-left px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider">Sản phẩm</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider">Danh mục</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider">Giá bán</th>
              <th className="text-center px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider">Số Click</th>
              <th className="text-center px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider">Trạng thái</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {['sk-1', 'sk-2', 'sk-3', 'sk-4', 'sk-5'].map((skeletonId) => (
              <tr key={skeletonId} className="animate-pulse border-b border-surface-800/50">
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-surface-700 rounded-xl"></div>
                    <div className="space-y-2">
                      <div className="h-4 w-32 bg-surface-700 rounded"></div>
                      <div className="h-3 w-16 bg-surface-800 rounded"></div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4"><div className="h-6 w-20 bg-surface-700 rounded-md"></div></td>
                <td className="px-4 py-4"><div className="h-4 w-24 bg-surface-700 rounded"></div></td>
                <td className="px-4 py-4 text-center"><div className="h-6 w-12 bg-surface-700 rounded-md mx-auto"></div></td>
                <td className="px-4 py-4 text-center"><div className="h-6 w-16 bg-surface-700 rounded-full mx-auto"></div></td>
                <td className="px-4 py-4"><div className="h-8 w-20 bg-surface-700 rounded-lg ml-auto"></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (filtered.length === 0) {
    return (
      <div className="py-16 text-center">
        <Package className="w-12 h-12 text-surface-600 mx-auto mb-3" />
        <p className="text-surface-400 font-medium">Không tìm thấy sản phẩm</p>
        <p className="text-surface-500 text-sm mt-1">Thử thay đổi bộ lọc hoặc thêm sản phẩm mới</p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden rounded-xl">
      <div className="overflow-x-auto no-scrollbar">
        <table className="w-full text-sm min-w-[1000px] xl:min-w-full">
        <thead>
          <tr className="border-b border-surface-700/50 bg-surface-800/20">
            <th className="text-left px-4 py-4 text-xs font-bold text-surface-400 uppercase tracking-wider w-[30%] lg:w-[35%]">Sản phẩm</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider hidden md:table-cell">Danh mục</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider">Giá bán</th>
            <th className="text-left px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider hidden lg:table-cell">Giá gốc</th>
            <th className="text-center px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider">Hoa hồng</th>
            <th className="text-center px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider hidden lg:table-cell">Tồn kho</th>
            <th className="text-center px-4 py-3 text-xs font-semibold text-brand-400 uppercase tracking-wider">Số Click</th>
            <th className="text-center px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider">Trạng thái</th>
            <th className="text-center px-4 py-4 text-xs font-bold text-surface-400 uppercase tracking-wider hidden xl:table-cell">Affiliate Link</th>
            <th className="text-right px-4 py-4 text-xs font-bold text-surface-400 uppercase tracking-wider w-[12%]">Thao tác</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-800/50">
          {filtered.map((p) => (
            <tr key={p.id} className="hover:bg-surface-800/30 transition-colors group">
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-surface-700/50 border border-surface-700 shrink-0">
                    {p.imageUrl ? (
                      <img loading="lazy"
                        src={p.imageUrl}
                        alt={p.name}
                        className="w-full h-full object-cover"
                        onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                      />
                    ) : null}
                    <div className={`w-full h-full items-center justify-center ${p.imageUrl ? 'hidden' : 'flex'}`}>
                      <Image className="w-5 h-5 text-surface-500" />
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-surface-200 line-clamp-2 leading-snug" title={p.name}>{p.name}</p>
                    <p className="text-[11px] text-surface-500 mt-1 line-clamp-1" title={p.sku}>SKU: {p.sku}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3 hidden md:table-cell">
                <span className="whitespace-nowrap px-2 py-1 text-xs font-medium bg-surface-700/50 text-surface-300 rounded-md">{p.category}</span>
              </td>
              <td className="px-4 py-3">
                <span className="font-semibold text-surface-200">{formatCurrency(p.price)}</span>
              </td>
              <td className="px-4 py-3 hidden lg:table-cell">
                {p.originalPrice ? (
                  <span className="whitespace-nowrap text-surface-500 line-through text-xs">{formatCurrency(p.originalPrice)}</span>
                ) : (
                  <span className="text-surface-600">—</span>
                )}
              </td>
              <td className="px-4 py-3 text-center">
                <Badge variant="brand">{p.commission}%</Badge>
              </td>
              <td className="px-4 py-3 text-center hidden lg:table-cell">
                <span className={`font-medium ${getStockColor(p.stock)}`}>
                  {p.stock}
                </span>
              </td>
              <td className="px-4 py-3 text-center">
                <span className="inline-flex items-center justify-center px-2 py-1 text-xs font-bold bg-brand-500/10 text-brand-400 rounded-md border border-brand-500/20">
                  {p.clickCount || 0}
                </span>
              </td>
              <td className="px-4 py-3 text-center">
                <Badge status={p.status} className="whitespace-nowrap">{statusLabels[p.status]}</Badge>
              </td>
              <td className="px-4 py-3 text-center hidden xl:table-cell">
                {p.affiliateLink ? (
                  <button type="button"
                    onClick={() => copyLink(p.id)}
                    className="whitespace-nowrap inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg bg-surface-700/50 text-surface-400 hover:text-brand-400 hover:bg-surface-700 transition"
                    title="Copy Link Redirector"
                  >
                    {copiedId === p.id ? (
                      <>
                        <CheckCheck className="w-3.5 h-3.5 text-success-400" />{' '}
                        <span className="text-success-400">Đã copy!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />{' '}
                        <span>Copy link</span>
                      </>
                    )}
                  </button>
                ) : (
                  <span className="text-surface-600 text-xs">Chưa có</span>
                )}
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-1">
                  <button type="button"
                    onClick={() => openEdit(p)}
                    className="p-2 rounded-lg text-surface-400 hover:text-brand-400 hover:bg-surface-700 transition-colors"
                    title="Sửa"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  {p.affiliateLink && (
                    <a
                      href={p.affiliateLink}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 rounded-lg text-surface-400 hover:text-info-400 hover:bg-surface-700 transition-colors"
                      title="Xem trên Shopee"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  )}
                  <button type="button"
                    onClick={() => openDelete(p)}
                    className="p-2 rounded-lg text-surface-400 hover:text-danger-400 hover:bg-surface-700 transition-colors"
                    title="Xóa"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  );
};

ProductTableContent.propTypes = {
  productsLoading: PropTypes.bool.isRequired,
  filtered: PropTypes.array.isRequired,
  statusLabels: PropTypes.object.isRequired,
  copyLink: PropTypes.func.isRequired,
  copiedId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  openEdit: PropTypes.func.isRequired,
  openDelete: PropTypes.func.isRequired,
};

export default function ProductsPage() {
  const { addProduct, updateProduct, deleteProduct, getAffiliateUrl, loading: productsLoading } = useProducts();
  const [searchParams] = useSearchParams();

  const searchQueryParam = searchParams.get('search') || '';
  const [search, setSearch] = useState(searchQueryParam);
  const [prevSearchParam, setPrevSearchParam] = useState(searchQueryParam);

  if (searchQueryParam !== prevSearchParam) {
    setPrevSearchParam(searchQueryParam);
    setSearch(searchQueryParam);
  }

  const [categoryFilter, setCategoryFilter] = useState('Tất cả');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [form, setForm] = useState(getDraft);
  const [copiedId, setCopiedId] = useState(null);
  const [imagePreviewError, setImagePreviewError] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!editingProduct && form !== EMPTY_FORM) {
      saveDraft(form);
    }
  }, [form, editingProduct]);

  // ──── Pagination & Analytics States ────
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [pagedProducts, setPagedProducts] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [isPagedLoading, setIsPagedLoading] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const [statsData, setStatsData] = useState(null);
  const [topDeals, setTopDeals] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // ──── Fetch Analytics & Pagination ────
  const fetchDashboardData = useCallback(() => {
    return Promise.all([
      api.get('/affiliates/products/analytics/stats'),
      api.get('/affiliates/products/analytics/top-clicked')
    ])
      .then(([statsRes, topRes]) => {
        if (statsRes.data?.code === 1000) setStatsData(statsRes.data.data);
        if (topRes.data?.code === 1000) setTopDeals(topRes.data.data);
      })
      .catch(err => {
        console.error('Failed to load stats', err);
      });
  }, []);

  const handleReload = () => {
    setIsRefreshing(true);
    fetchDashboardData()
      .then(() => {
        setRefreshTrigger(prev => prev + 1);
        toast.success('Đã làm mới dữ liệu sản phẩm và chỉ số!');
      })
      .catch(err => {
        console.error('Failed to reload data', err);
        toast.error('Lỗi khi làm mới dữ liệu');
      })
      .finally(() => {
        setIsRefreshing(false);
      });
  };

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  useEffect(() => {
    let active = true;
    async function fetchPagedProducts() {
      setIsPagedLoading(true);
      try {
        let url = `/affiliates/products/paged?page=${page}&size=${size}`;
        if (search.trim()) {
           url += `&keyword=${encodeURIComponent(search.trim())}`;
        }
        if (categoryFilter !== 'Tất cả') {
           url += `&categoryId=${encodeURIComponent(categoryFilter)}`;
        }
        const res = await api.get(url);
        if (active && res.data?.code === 1000) {
          setPagedProducts(res.data.data.content);
          setTotalPages(res.data.data.totalPages);
        }
      } catch (err) {
        console.error('Failed to load paged products', err);
      }
      if (active) setIsPagedLoading(false);
    }
    
    const handler = setTimeout(() => {
      fetchPagedProducts();
    }, 400);

    return () => { 
      active = false; 
      clearTimeout(handler);
    };
  }, [page, size, refreshTrigger, search, categoryFilter]);

  // ──── Draft Preservation ────

  // ──── Filter products ────
  const filtered = (() => {
    const listToFilter = activeTab === 'top' ? topDeals : pagedProducts;
    return listToFilter.filter((p) => {
      let matchSearch = true;
      let matchCat = true;
      if (activeTab === 'top') {
        const q = search.toLowerCase();
        matchSearch = p.name?.toLowerCase().includes(q) || p.sku?.toLowerCase().includes(q);
        matchCat = categoryFilter === 'Tất cả' || p.category === categoryFilter;
      }
      return matchSearch && matchCat;
    });
  })();


  // ──── Form helpers ────
  const setField = (field, value) => {
    setForm((prev) => {
      let processedValue = value;
      if (['price', 'originalPrice', 'stock', 'commission', 'discount'].includes(field)) {
        processedValue = processNumericValue(value);
      }

      const next = { ...prev, [field]: processedValue };
      
      syncPrices(field, next);

      // Auto-generate SKU
      if (field === 'name' && !prev.sku && value) {
        next.sku = generateSku(value);
      }
      
      return next;
    });
  };

  const openAdd = () => {
    setEditingProduct(null);
    setForm(getDraft());
    setImagePreviewError(false);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingProduct(p);
    const op = Number(p.originalPrice || 0);
    const pr = Number(p.price || 0);
    const calculatedDiscount = op > 0 ? Math.round(((op - pr) / op) * 100) : 0;
    
    setForm({
      name: p.name || '',
      sku: p.sku || '',
      category: p.category || 'Thời trang',
      price: p.price || '',
      originalPrice: p.originalPrice || '',
      commission: p.commission || '',
      stock: p.stock || '',
      imageUrl: p.imageUrl || '',
      affiliateLink: p.affiliateLink || '',
      description: p.description || '',
      status: p.status || 'active',
      discount: p.discount ?? calculatedDiscount,
    });
    setImagePreviewError(false);
    setModalOpen(true);
  };

  const validateForm = () => {
    if (!form.name.trim()) return 'Vui lòng nhập tên sản phẩm';
    if (!form.sku.trim()) return 'Vui lòng nhập SKU';
    if (!form.price || Number(form.price) <= 0) return 'Giá bán phải lớn hơn 0';
    if (!form.imageUrl || !form.imageUrl.trim()) return 'Vui lòng nhập URL ảnh (hoặc ảnh sản phẩm) trước khi lưu!';
    if (!form.affiliateLink.trim()) return 'Vui lòng nhập Link Affiliate (Shopee)';
    
    const urlPattern = /^(https?:\/\/)/;
    if (form.imageUrl && !urlPattern.test(form.imageUrl) && !form.imageUrl.startsWith('/') && !form.imageUrl.startsWith('data:')) {
      return 'URL ảnh không hợp lệ (phải bắt đầu bằng http/https hoặc đường dẫn hợp lệ)';
    }
    if (!urlPattern.test(form.affiliateLink)) {
      return 'Link Affiliate không hợp lệ (phải bắt đầu bằng http:// hoặc https://)';
    }
    return null;
  };

  const handleSave = async () => {
    const errorMsg = validateForm();
    if (errorMsg) return toast.error(errorMsg);

    setIsSaving(true);
    const data = {
      ...form,
      price: Number(form.price) || 0,
      originalPrice: Number(form.originalPrice) || 0,
      commission: Number(form.commission) || 0,
      stock: form.stock === '' ? 999 : Number(form.stock),
      discount: Number(form.discount) || 0,
    };

    try {
      if (editingProduct) {
        const res = await updateProduct(editingProduct.id, data);
        if (res.success) {
          toast.success('Cập nhật thành công!');
          setModalOpen(false);
          setRefreshTrigger(prev => prev + 1);
        } else {
          toast.error(res.message || 'Lỗi khi cập nhật sản phẩm');
        }
      } else {
        const res = await addProduct(data);
        if (res.success) {
          toast.success('Thêm sản phẩm thành công!');
          setForm(EMPTY_FORM);
          clearDraft();
          setModalOpen(false);
          setRefreshTrigger(prev => prev + 1);
        } else {
          toast.error(res.message || 'Lỗi: SKU đã tồn tại hoặc bạn không có quyền Admin');
        }
      }
      setIsSaving(false);
    } catch (err) {
      console.error("Lỗi khi lưu sản phẩm:", err);
      toast.error('Có lỗi hệ thống xảy ra!');
      setIsSaving(false);
    }
  };

  const openDelete = (p) => {
    setDeletingProduct(p);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (deletingProduct) {
      const res = await deleteProduct(deletingProduct.id);
      if (res.success) {
        toast.success('Đã xóa sản phẩm thành công!');
        setRefreshTrigger(prev => prev + 1);
      } else {
        toast.error(res.message || 'Lỗi khi xóa sản phẩm');
      }
    }
    setDeleteModalOpen(false);
    setDeletingProduct(null);
  };

  const copyLink = async (id) => {
    const link = await getAffiliateUrl(id);
    if (link) {
      navigator.clipboard.writeText(link);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } else {
      alert("Lỗi khi tạo link bảo mật!");
    }
  };

  // ──── Render Helpers ────
    const saveButtonLabel = editingProduct ? 'Cập nhật' : 'Thêm mới';

    return (
      <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-100">Kho Sản phẩm & Link</h1>
          <p className="text-sm text-surface-400 mt-1">
            Quản lý sản phẩm & affiliate link — dữ liệu sẽ hiển thị trực tiếp trên website
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            icon={RefreshCw} 
            onClick={handleReload} 
            loading={isRefreshing}
            className="border-surface-700 hover:bg-surface-800 text-surface-300"
          >
            Làm mới
          </Button>
          <Button icon={Plus} onClick={openAdd}>Thêm sản phẩm</Button>
        </div>
      </div>

      {/* Stats Cards (Analytics Dashboard Mini) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Tổng Click', value: statsData?.totalClicks || 0, color: 'text-brand-400', bg: 'bg-brand-500/10 border-brand-500/20', icon: MousePointerClick },
          { label: 'Hoa Hồng (Ước tính)', value: formatCurrency(statsData?.totalCommission || 0), color: 'text-success-400', bg: 'bg-success-500/10 border-success-500/20', icon: ChartNoAxesCombined },
          { label: 'EPC (Thu nhập/Click)', value: formatCurrency(statsData?.epc || 0), color: 'text-warning-400', bg: 'bg-warning-500/10 border-warning-500/20', icon: TrendingUp },
          { label: 'Tỷ lệ chuyển đổi', value: `${statsData?.conversionRate || 0}%`, color: 'text-info-400', bg: 'bg-info-500/10 border-info-500/20', icon: CheckCheck },
        ].map((s) => (
          <div key={s.label} className={`p-4 rounded-xl border ${s.bg} transition relative overflow-hidden`}>
            <s.icon className={`absolute right-4 bottom-4 w-12 h-12 opacity-10 ${s.color}`} />
            <p className="text-xs text-surface-400 font-medium">{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs for All Products / Top Deals */}
      <div className="flex border-b border-surface-700/50">
        <button type="button"
          onClick={() => { setActiveTab('all'); setPage(0); }}
          className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'all' ? 'border-brand-50 text-brand-400' : 'border-transparent text-surface-400 hover:text-surface-200'}`}
        >
          Tất cả sản phẩm {activeTab === 'all' && `(Trang ${page + 1})`}
        </button>
        <button type="button"
          onClick={() => setActiveTab('top')}
          className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'top' ? 'border-brand-50 text-brand-400' : 'border-transparent text-surface-400 hover:text-surface-200'}`}
        >
          Top 5 Clicked Deals
        </button>
      </div>

      {/* Filters */}
      <Card padding="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
            <input
              type="text"
              value={search}
              aria-label="Tìm kiếm sản phẩm"
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo tên hoặc SKU..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg bg-surface-800/60 border border-surface-700 text-surface-200 placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            <Filter className="w-4 h-4 text-surface-500 shrink-0" />
            {filterCategories.map((cat) => (
              <button type="button"
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition ${
                  categoryFilter === cat
                    ? 'bg-brand-600 text-white'
                    : 'bg-surface-700/50 text-surface-400 hover:text-surface-200 hover:bg-surface-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Product Table */}
      <Card padding="p-0">
        <ProductTableContent productsLoading={productsLoading} filtered={filtered} statusLabels={statusLabels} copyLink={copyLink} copiedId={copiedId} openEdit={openEdit} openDelete={openDelete} />
        
        {/* Pagination Controls */}
        {activeTab === 'all' && totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-surface-700/50 bg-surface-800/20">
            <p className="text-xs text-surface-400">Trang {page + 1} / {totalPages}</p>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0 || isPagedLoading}>
                <ChevronLeft className="w-4 h-4" /> Trước
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page === totalPages - 1 || isPagedLoading}>
                Sau <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* ──── Add/Edit Product Modal ──── */}
      <ProductAddEditModal
        modalOpen={modalOpen}
        setModalOpen={setModalOpen}
        editingProduct={editingProduct}
        form={form}
        setField={setField}
        imagePreviewError={imagePreviewError}
        setImagePreviewError={setImagePreviewError}
        isSaving={isSaving}
        handleSave={handleSave}
        saveButtonLabel={saveButtonLabel}
        statusOptions={statusOptions}
        categoryOptions={categoryOptions}
        formatCurrency={formatCurrency}
      />

      {/* ──── Delete Confirmation Modal ──── */}
      <ProductDeleteModal
        deleteModalOpen={deleteModalOpen}
        setDeleteModalOpen={setDeleteModalOpen}
        deletingProduct={deletingProduct}
        confirmDelete={confirmDelete}
      />
    </div>
  );
}

function ProductAddEditModal({
  modalOpen,
  setModalOpen,
  editingProduct,
  form,
  setField,
  imagePreviewError,
  setImagePreviewError,
  isSaving,
  handleSave,
  saveButtonLabel,
  statusOptions,
  categoryOptions,
  formatCurrency,
}) {
  return (
    <Modal
      isOpen={modalOpen}
      onClose={() => setModalOpen(false)}
      title={editingProduct ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}
      size="xl"
      footer={
        <>
          <Button variant="ghost" onClick={() => setModalOpen(false)} disabled={isSaving}>Hủy</Button>
          <Button onClick={handleSave} disabled={isSaving} className="min-w-[120px]">
            {isSaving ? (
              <div className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>{' '}
                Đang lưu...
              </div>
            ) : saveButtonLabel}
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Image preview */}
        <div className="lg:col-span-1">
          <label htmlFor="prod-image-url" className="text-sm font-medium text-surface-300 block mb-2">
            Ảnh sản phẩm <span className="text-danger-400">*</span>
          </label>
          <div className="aspect-square rounded-xl overflow-hidden bg-surface-800/60 border-2 border-dashed border-surface-600 flex items-center justify-center">
            {form.imageUrl && !imagePreviewError ? (
              <img loading="lazy"
                src={form.imageUrl}
                alt="Preview"
                className="w-full h-full object-cover"
                onError={() => setImagePreviewError(true)}
              />
            ) : (
              <div className="text-center p-4">
                <Image className="w-10 h-10 text-surface-600 mx-auto mb-2" />
                <p className="text-xs text-surface-500">Nhập URL ảnh bên dưới</p>
                <p className="text-xs text-surface-600 mt-1">Hỗ trợ JPG, PNG, WebP</p>
              </div>
            )}
          </div>
          <div className="mt-3">
            <input
              id="prod-image-url"
              type="text"
              value={form.imageUrl}
              onChange={(e) => { setField('imageUrl', e.target.value); setImagePreviewError(false); }}
              placeholder="https://images.unsplash.com/..."
              className="w-full px-3 py-2 text-xs rounded-lg bg-surface-800/60 border border-surface-700 text-surface-200 placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition"
            />
          </div>

          {/* Status */}
          <div className="mt-4">
            <span className="text-sm font-medium text-surface-300 block mb-2">Trạng thái</span>
            <div className="space-y-2">
              {statusOptions.map((opt) => (
                <label
                  key={opt.value}
                  className={`flex items-center gap-3 p-2.5 rounded-lg cursor-pointer border transition ${
                    form.status === opt.value
                      ? 'border-brand-500/50 bg-brand-500/10'
                      : 'border-surface-700 bg-surface-800/30 hover:border-surface-600'
                  }`}
                >
                  <input
                    type="radio"
                    name="status"
                    value={opt.value}
                    checked={form.status === opt.value}
                    onChange={(e) => setField('status', e.target.value)}
                    className="accent-brand-500"
                  />
                  <span className="text-sm text-surface-200">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Form fields */}
        <div className="lg:col-span-2 space-y-4">
          {/* Row: Name */}
          <Input
            id="prod-name"
            label="Tên sản phẩm *"
            value={form.name}
            onChange={(e) => setField('name', e.target.value)}
            placeholder="VD: Áo Hoodie Streetwear Premium"
          />

          {/* Row: SKU + Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              id="prod-sku"
              label="SKU *"
              value={form.sku}
              onChange={(e) => setField('sku', e.target.value)}
              placeholder="VD: HW-001"
            />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="prod-category" className="text-sm font-medium text-surface-300">Danh mục</label>
              <select
                id="prod-category"
                value={form.category}
                onChange={(e) => setField('category', e.target.value)}
                className="w-full rounded-lg border border-surface-700 bg-surface-800/60 text-surface-100 text-sm py-2.5 px-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition"
              >
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Row: Prices */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              id="prod-price"
              label="Giá bán (₫) *"
              type="number"
              min="0"
              onKeyPress={(e) => { if (!/\d/.test(e.key)) e.preventDefault(); }}
              value={form.price}
              onChange={e => { const val = Number(e.target.value); if (val >= 0) setField('price', e.target.value); }}
              placeholder="1500000"
            />
            <Input
              id="prod-orig-price"
              label="Giá gốc (₫)"
              type="number"
              min="0"
              onKeyPress={(e) => { if (!/\d/.test(e.key)) e.preventDefault(); }}
              value={form.originalPrice}
              onChange={e => { const val = Number(e.target.value); if (val >= 0) setField('originalPrice', e.target.value); }}
              placeholder="2000000"
            />
            <Input
              id="prod-commission"
              label="% Hoa hồng"
              type="number"
              min="0"
              onKeyPress={(e) => { if (!/\d/.test(e.key)) e.preventDefault(); }}
              value={form.commission}
              onChange={(e) => { const val = Number(e.target.value); if (val >= 0) setField('commission', e.target.value); }}
              placeholder="15"
            />
          </div>

          {/* Row: Stock + Discount */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              id="prod-stock"
              label="Tồn kho"
              type="number"
              min="0"
              onKeyPress={(e) => { if (!/\d/.test(e.key)) e.preventDefault(); }}
              value={form.stock}
              onChange={(e) => { const val = Number(e.target.value); if (val >= 0) setField('stock', e.target.value); }}
              placeholder="100"
            />
            <div className="sm:col-span-2">
              <Input
                id="prod-discount"
                label="% Giảm giá"
                type="number"
                min="0"
                onKeyPress={(e) => { if (!/\d/.test(e.key)) e.preventDefault(); }}
                value={form.discount}
                onChange={(e) => { const val = Number(e.target.value); if (val >= 0) setField('discount', e.target.value); }}
                placeholder="33"
                className="!bg-success-500/5 !border-success-500/20 text-success-400 font-bold"
              />
              {form.price && form.originalPrice && Number(form.originalPrice) > Number(form.price) && (
                <p className="text-[10px] text-success-500 mt-1.5 font-medium ml-1">
                  Tiết kiệm {formatCurrency(Number(form.originalPrice) - Number(form.price))} so với giá gốc
                </p>
              )}
            </div>
          </div>

          {/* Affiliate Link */}
          <div>
            <label htmlFor="prod-affiliate-link" className="text-sm font-medium text-surface-300 flex items-center gap-2 mb-1.5">
              <Link2 className="w-4 h-4 text-brand-400" />
              Link Affiliate (Shopee) <span className="text-danger-400">*</span>
            </label>
            <input
              id="prod-affiliate-link"
              type="text"
              value={form.affiliateLink}
              onChange={(e) => setField('affiliateLink', e.target.value)}
              placeholder="https://shope.ee/aff-..."
              className="w-full rounded-lg border border-surface-700 bg-surface-800/60 text-surface-100 text-sm py-2.5 px-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition placeholder:text-surface-500"
            />
            <p className="text-xs text-surface-500 mt-1.5">
              💡 Link này sẽ được dùng làm nút "Mua ngay" trên website công khai
            </p>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="prod-description" className="text-sm font-medium text-surface-300 block mb-1.5">Mô tả sản phẩm</label>
            <textarea
              id="prod-description"
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
              placeholder="Mô tả chi tiết sản phẩm, chất liệu, kích thước, tính năng..."
              rows={3}
              className="w-full rounded-lg border border-surface-700 bg-surface-800/60 text-surface-100 text-sm py-2.5 px-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition placeholder:text-surface-500 resize-none"
            />
          </div>
        </div>
      </div>
    </Modal>
  );
}

ProductAddEditModal.propTypes = {
  modalOpen: PropTypes.bool.isRequired,
  setModalOpen: PropTypes.func.isRequired,
  editingProduct: PropTypes.object,
  form: PropTypes.object.isRequired,
  setField: PropTypes.func.isRequired,
  imagePreviewError: PropTypes.bool.isRequired,
  setImagePreviewError: PropTypes.func.isRequired,
  isSaving: PropTypes.bool.isRequired,
  handleSave: PropTypes.func.isRequired,
  saveButtonLabel: PropTypes.string.isRequired,
  statusOptions: PropTypes.array.isRequired,
  categoryOptions: PropTypes.array.isRequired,
  formatCurrency: PropTypes.func.isRequired,
};

function ProductDeleteModal({ deleteModalOpen, setDeleteModalOpen, deletingProduct, confirmDelete }) {
  return (
    <Modal
      isOpen={deleteModalOpen}
      onClose={() => setDeleteModalOpen(false)}
      title="Xác nhận xóa sản phẩm"
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={() => setDeleteModalOpen(false)}>Hủy</Button>
          <button type="button"
            onClick={confirmDelete}
            className="px-4 py-2 text-sm font-semibold bg-danger-500 hover:bg-danger-600 text-white rounded-lg transition-colors"
          >
            Xóa vĩnh viễn
          </button>
        </>
      }
    >
      <div className="text-center py-4">
        <div className="w-14 h-14 mx-auto mb-4 bg-danger-500/10 rounded-2xl flex items-center justify-center">
          <AlertTriangle className="w-7 h-7 text-danger-400" />
        </div>
        <p className="text-surface-200 font-medium mb-2">
          Bạn có chắc chắn muốn xóa sản phẩm này?
        </p>
        {deletingProduct && (
          <div className="flex items-center justify-center gap-3 p-3 bg-surface-800/50 rounded-xl mt-3">
            {deletingProduct.imageUrl && (
              <img loading="lazy" src={deletingProduct.imageUrl} alt="" className="w-10 h-10 rounded-lg object-cover" />
            )}
            <div className="text-left">
              <p className="text-sm font-semibold text-surface-200">{deletingProduct.name}</p>
              <p className="text-xs text-surface-500">SKU: {deletingProduct.sku}</p>
            </div>
          </div>
        )}
        <p className="text-xs text-surface-500 mt-3">
          Sản phẩm sẽ bị xóa khỏi cả Admin lẫn website công khai. Thao tác này không thể hoàn tác.
        </p>
      </div>
    </Modal>
  );
}

ProductDeleteModal.propTypes = {
  deleteModalOpen: PropTypes.bool.isRequired,
  setDeleteModalOpen: PropTypes.func.isRequired,
  deletingProduct: PropTypes.object,
  confirmDelete: PropTypes.func.isRequired,
};

