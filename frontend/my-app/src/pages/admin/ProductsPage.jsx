/**
 * ProductsPage — Professional product management with full CRUD,
 * image thumbnails, preview, search, filter, and data flows to public site.
 */
import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  Plus, Search, Edit2, Trash2, ExternalLink, Filter, Image,
  Copy, CheckCheck, Package, Link2, AlertTriangle, ChartNoAxesCombined, MousePointerClick, TrendingUp, ChevronLeft, ChevronRight
} from 'lucide-react';
import { Card, Button, Badge, Modal, Input } from '../../components/ui';
import { useProducts } from '../../store/ProductContext';
import { formatCurrency } from '../../utils/formatters';
import { toast } from 'react-hot-toast';
import api from '../../services/api';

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

export default function ProductsPage() {
  const { products, addProduct, updateProduct, deleteProduct, getAffiliateUrl, loading: productsLoading } = useProducts();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Tất cả');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [form, setForm] = useState(() => {
    try {
      const savedDraft = localStorage.getItem('affiliate_product_draft');
      if (savedDraft) {
        return JSON.parse(savedDraft);
      }
    } catch (e) {
      console.error("Failed to load draft", e);
    }
    return EMPTY_FORM;
  });
  const [copiedId, setCopiedId] = useState(null);
  const [imagePreviewError, setImagePreviewError] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // ──── Pagination & Analytics States ────
  const [page, setPage] = useState(0);
  const [size] = useState(20);
  const [pagedProducts, setPagedProducts] = useState([]);
  const [totalPages, setTotalPages] = useState(0);
  const [isPagedLoading, setIsPagedLoading] = useState(false);

  const [statsData, setStatsData] = useState(null);
  const [topDeals, setTopDeals] = useState([]);
  const [activeTab, setActiveTab] = useState('all');

  // ──── Fetch Analytics & Pagination ────
  const fetchDashboardData = useCallback(async () => {
    try {
      const [statsRes, topRes] = await Promise.all([
        api.get('/affiliates/products/analytics/stats'),
        api.get('/affiliates/products/analytics/top-clicked')
      ]);
      if (statsRes.data?.code === 1000) setStatsData(statsRes.data.data);
      if (topRes.data?.code === 1000) setTopDeals(topRes.data.data);
    } catch (err) {
      console.error('Failed to load stats', err);
    }
  }, []);

  const fetchPagedProducts = useCallback(async () => {
    try {
      setIsPagedLoading(true);
      const res = await api.get(`/affiliates/products/paged?page=${page}&size=${size}`);
      if (res.data?.code === 1000) {
        setPagedProducts(res.data.data.content);
        setTotalPages(res.data.data.totalPages);
      }
    } catch (err) {
      console.error('Failed to load paged products', err);
    } finally {
      setIsPagedLoading(false);
    }
  }, [page, size]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  useEffect(() => {
    fetchPagedProducts();
  }, [fetchPagedProducts]);

  // ──── Draft Preservation ────

  useEffect(() => {
    if (!editingProduct && form !== EMPTY_FORM) {
      localStorage.setItem('affiliate_product_draft', JSON.stringify(form));
    }
  }, [form, editingProduct]);

  // ──── Filter products ────
  const filtered = useMemo(() => {
    const listToFilter = activeTab === 'top' ? topDeals : pagedProducts;
    return listToFilter.filter((p) => {
      const matchSearch =
        p.name?.toLowerCase().includes(search.toLowerCase()) ||
        p.sku?.toLowerCase().includes(search.toLowerCase());
      const matchCat = categoryFilter === 'Tất cả' || p.category === categoryFilter;
      return matchSearch && matchCat;
    });
  }, [pagedProducts, topDeals, activeTab, search, categoryFilter]);

  // ──── Stats (Legacy - now unused but kept for reference if needed) ────
  const stats = useMemo(() => ({
    total: products.length,
    active: products.filter((p) => p.status === 'active').length,
    pending: products.filter((p) => p.status === 'pending').length,
    inactive: products.filter((p) => p.status === 'inactive').length,
  }), [products]);

  // ──── Form helpers ────
  const setField = useCallback((field, value) => {
    setForm((prev) => {
      let processedValue = value;

      // Logic xử lý Giá & Số lượng: Chặn số âm, xử lý dấu phân cách nghìn
      if (['price', 'originalPrice', 'stock', 'commission', 'discount'].includes(field)) {
        // Loại bỏ tất cả kí tự không phải số (bao gồm dấu chấm, phẩy, chữ cái)
        const cleanNumber = String(value).replace(/[^0-9]/g, '');
        processedValue = cleanNumber === '' ? '' : parseInt(cleanNumber, 10);
        
        // Chặn số âm (thực tế regex trên đã chặn rồi nhưng vẫn giữ logic an toàn)
        if (processedValue < 0) processedValue = 0;
      }

      const next = { ...prev, [field]: processedValue };
      
      // Bi-directional sync logic
      if (field === 'price') {
        const p = Number(processedValue);
        const op = Number(prev.originalPrice);
        if (op > 0 && p < op) {
          next.discount = Math.round(((op - p) / op) * 100);
        }
      } else if (field === 'originalPrice') {
        const op = Number(processedValue);
        const d = Number(prev.discount);
        if (d > 0) {
          next.price = Math.round(op * (1 - d / 100));
        }
      } else if (field === 'discount') {
        const d = Number(processedValue);
        const op = Number(prev.originalPrice);
        if (op > 0) {
          next.price = Math.round(op * (1 - d / 100));
        }
      }
      
      return next;
    });
  }, []);

  // Helper để hiển thị giá có dấu chấm cho người dùng dễ nhìn khi gõ
  const formatInputDisplay = (val) => {
    if (!val) return '';
    return String(val).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  const openAdd = () => {
    setEditingProduct(null);
    try {
      const savedDraft = localStorage.getItem('affiliate_product_draft');
      if (savedDraft) {
        setForm(JSON.parse(savedDraft));
      } else {
        setForm(EMPTY_FORM);
      }
    } catch {
      setForm(EMPTY_FORM);
    }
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

  const handleSave = async () => {
    // ──── Basic Validation ────
    if (!form.name.trim()) return toast.error('Vui lòng nhập tên sản phẩm');
    if (!form.sku.trim()) return toast.error('Vui lòng nhập SKU');
    if (!form.price || Number(form.price) <= 0) return toast.error('Giá bán phải lớn hơn 0');
    if (!form.affiliateLink.trim()) return toast.error('Vui lòng nhập Link Affiliate');
    
    // URL Validation
    const urlPattern = /^(https?:\/\/)/;
    if (form.imageUrl && !urlPattern.test(form.imageUrl)) {
      return toast.error('URL ảnh không hợp lệ (phải bắt đầu bằng http/https)');
    }
    if (!urlPattern.test(form.affiliateLink)) {
      return toast.error('Link Affiliate không hợp lệ');
    }

    setIsSaving(true);
    const data = {
      ...form,
      price: Number(form.price) || 0,
      originalPrice: Number(form.originalPrice) || 0,
      commission: Number(form.commission) || 0,
      stock: Number(form.stock) || 0,
      discount: Number(form.discount) || 0,
    };

    try {
      if (editingProduct) {
        const res = await updateProduct(editingProduct.id, data);
        if (res.success) {
          toast.success('Cập nhật thành công!');
          setModalOpen(false);
        } else {
          toast.error(res.message || 'Lỗi khi cập nhật sản phẩm');
        }
      } else {
        const res = await addProduct(data);
        if (res.success) {
          toast.success('Thêm sản phẩm thành công!');
          setForm(EMPTY_FORM);
          localStorage.removeItem('affiliate_product_draft');
          setModalOpen(false);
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

  const confirmDelete = () => {
    if (deletingProduct) {
      deleteProduct(deletingProduct.id);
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

  const getStockColor = (stock) => {
    if (stock === 0) return 'text-danger-400';
    if (stock < 20) return 'text-warning-400';
    return 'text-surface-300';
  };

  const isFormValid = form.name && form.sku && form.price && form.affiliateLink;

  // ──── Render Helpers ────
  const renderTableContent = () => {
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
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-surface-700/50">
              <th className="text-left px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider">Sản phẩm</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider hidden md:table-cell">Danh mục</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider">Giá bán</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider hidden lg:table-cell">Giá gốc</th>
              <th className="text-center px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider">Hoa hồng</th>
              <th className="text-center px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider hidden lg:table-cell">Tồn kho</th>
              <th className="text-center px-4 py-3 text-xs font-semibold text-brand-400 uppercase tracking-wider">Số Click</th>
              <th className="text-center px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider">Trạng thái</th>
              <th className="text-center px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider hidden xl:table-cell">Affiliate Link</th>
              <th className="text-right px-4 py-3 text-xs font-semibold text-surface-400 uppercase tracking-wider">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-800/50">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-surface-800/30 transition-colors group">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-surface-700/50 border border-surface-700 flex-shrink-0">
                      {p.imageUrl ? (
                        <img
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
                    <div className="min-w-0">
                      <p className="font-semibold text-surface-200 truncate max-w-[200px]">{p.name}</p>
                      <p className="text-xs text-surface-500 mt-0.5">SKU: {p.sku}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 hidden md:table-cell">
                  <span className="px-2 py-1 text-xs font-medium bg-surface-700/50 text-surface-300 rounded-md">{p.category}</span>
                </td>
                <td className="px-4 py-3">
                  <span className="font-semibold text-surface-200">{formatCurrency(p.price)}</span>
                </td>
                <td className="px-4 py-3 hidden lg:table-cell">
                  {p.originalPrice ? (
                    <span className="text-surface-500 line-through text-xs">{formatCurrency(p.originalPrice)}</span>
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
                  <Badge status={p.status}>{statusLabels[p.status]}</Badge>
                </td>
                <td className="px-4 py-3 text-center hidden xl:table-cell">
                  {p.affiliateLink ? (
                    <button
                      onClick={() => copyLink(p.id)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg bg-surface-700/50 text-surface-400 hover:text-brand-400 hover:bg-surface-700 transition-all"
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
                    <button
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
                    <button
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
    );
  };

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
        <Button icon={Plus} onClick={openAdd}>Thêm sản phẩm</Button>
      </div>

      {/* Stats Cards (Analytics Dashboard Mini) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Tổng Click', value: statsData?.totalClicks || 0, color: 'text-brand-400', bg: 'bg-brand-500/10 border-brand-500/20', icon: MousePointerClick },
          { label: 'Hoa Hồng (Ước tính)', value: formatCurrency(statsData?.totalCommission || 0), color: 'text-success-400', bg: 'bg-success-500/10 border-success-500/20', icon: ChartNoAxesCombined },
          { label: 'EPC (Thu nhập/Click)', value: formatCurrency(statsData?.epc || 0), color: 'text-warning-400', bg: 'bg-warning-500/10 border-warning-500/20', icon: TrendingUp },
          { label: 'Tỷ lệ chuyển đổi', value: `${statsData?.conversionRate || 0}%`, color: 'text-info-400', bg: 'bg-info-500/10 border-info-500/20', icon: CheckCheck },
        ].map((s) => (
          <div key={s.label} className={`p-4 rounded-xl border ${s.bg} transition-all relative overflow-hidden`}>
            <s.icon className={`absolute right-4 bottom-4 w-12 h-12 opacity-10 ${s.color}`} />
            <p className="text-xs text-surface-400 font-medium">{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs for All Products / Top Deals */}
      <div className="flex border-b border-surface-700/50">
        <button
          onClick={() => { setActiveTab('all'); setPage(0); }}
          className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'all' ? 'border-brand-500 text-brand-400' : 'border-transparent text-surface-400 hover:text-surface-200'}`}
        >
          Tất cả sản phẩm {activeTab === 'all' && `(Trang ${page + 1})`}
        </button>
        <button
          onClick={() => setActiveTab('top')}
          className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${activeTab === 'top' ? 'border-brand-500 text-brand-400' : 'border-transparent text-surface-400 hover:text-surface-200'}`}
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
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo tên hoặc SKU..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg bg-surface-800/60 border border-surface-700 text-surface-200 placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            <Filter className="w-4 h-4 text-surface-500 flex-shrink-0" />
            {filterCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition-all ${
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
        {renderTableContent()}
        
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
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProduct ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}
        size="xl"
        footer={
          <>
            <Button variant="ghost" onClick={() => setModalOpen(false)} disabled={isSaving}>Hủy</Button>
            <Button onClick={handleSave} disabled={!isFormValid || isSaving} className="min-w-[120px]">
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
            <label htmlFor="prod-image-url" className="text-sm font-medium text-surface-300 block mb-2">Ảnh sản phẩm</label>
            <div className="aspect-square rounded-xl overflow-hidden bg-surface-800/60 border-2 border-dashed border-surface-600 flex items-center justify-center">
              {form.imageUrl && !imagePreviewError ? (
                <img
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
                className="w-full px-3 py-2 text-xs rounded-lg bg-surface-800/60 border border-surface-700 text-surface-200 placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all"
              />
            </div>

            {/* Status */}
            <div className="mt-4">
              <span className="text-sm font-medium text-surface-300 block mb-2">Trạng thái</span>
              <div className="space-y-2">
                {statusOptions.map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex items-center gap-3 p-2.5 rounded-lg cursor-pointer border transition-all ${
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
                  className="w-full rounded-lg border border-surface-700 bg-surface-800/60 text-surface-100 text-sm py-2.5 px-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all"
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
                type="text"
                value={formatInputDisplay(form.price)}
                onChange={(e) => setField('price', e.target.value)}
                placeholder="450.000"
              />
              <Input
                id="prod-original-price"
                label="Giá gốc (₫)"
                type="text"
                value={formatInputDisplay(form.originalPrice)}
                onChange={(e) => setField('originalPrice', e.target.value)}
                placeholder="650.000"
              />
              <Input
                id="prod-commission"
                label="% Hoa hồng"
                type="number"
                value={form.commission}
                onChange={(e) => setField('commission', e.target.value)}
                placeholder="15"
              />
            </div>

            {/* Row: Stock + Discount */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input
                id="prod-stock"
                label="Tồn kho"
                type="number"
                value={form.stock}
                onChange={(e) => setField('stock', e.target.value)}
                placeholder="100"
              />
              <div className="sm:col-span-2">
                <Input
                  id="prod-discount"
                  label="% Giảm giá"
                  type="number"
                  value={form.discount}
                  onChange={(e) => setField('discount', e.target.value)}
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
              <label className="text-sm font-medium text-surface-300 flex items-center gap-2 mb-1.5">
                <Link2 className="w-4 h-4 text-brand-400" />
                Link Affiliate (Shopee)
              </label>
              <input
                type="text"
                value={form.affiliateLink}
                onChange={(e) => setField('affiliateLink', e.target.value)}
                placeholder="https://shope.ee/aff-..."
                className="w-full rounded-lg border border-surface-700 bg-surface-800/60 text-surface-100 text-sm py-2.5 px-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all placeholder:text-surface-500"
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
                className="w-full rounded-lg border border-surface-700 bg-surface-800/60 text-surface-100 text-sm py-2.5 px-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all placeholder:text-surface-500 resize-none"
              />
            </div>
          </div>
        </div>
      </Modal>

      {/* ──── Delete Confirmation Modal ──── */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Xác nhận xóa sản phẩm"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteModalOpen(false)}>Hủy</Button>
            <button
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
                <img src={deletingProduct.imageUrl} alt="" className="w-10 h-10 rounded-lg object-cover" />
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
    </div>
  );
}
