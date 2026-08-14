/**
 * PartnerShopsPage — Admin CRUD for Partner Shops.
 * DealWear marks up shop prices, gives discount codes to customers.
 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Edit2, Trash2, Store, Package, Eye, EyeOff, ChevronDown, ChevronUp, AlertTriangle, Percent, Tag, Camera, LayoutGrid, RefreshCw } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import { useShops } from '../../store/ShopContext';
import { crawlerService } from '../../services/crawlerService';
import { toast } from 'react-hot-toast';
import { formatCurrency } from '../../utils/formatters';
import { shopCategories, productCategories } from '../../constants/partnerShops';

const EMPTY_SHOP = { name:'', description:'', logo:'', coverImage:'', category:'Thời trang', contactPhone:'', contactZalo:'', contactMessenger:'', website:'', address:'', commissionRate:15, discountCode:'', discountPercent:5, featured:false, status:'active', displayLimit:8 };
const EMPTY_PRODUCT = { name:'', shopPrice:'', dealwearPrice:'', imageUrl:'', description:'', category:'', sizes:'', colors:'', status:'active' };


const getDiscountedPrice = (shop, prod) => Math.round(prod.dealwearPrice * (1 - (shop.discountPercent||0)/100));
const getProfit = (shop, prod) => prod.dealwearPrice - prod.shopPrice;

const handleInstagramCrawl = async (shop) => {
  // Lấy username từ website hoặc tên shop (giả định username giống tên slug)
  const target = shop.website?.split('instagram.com/')?.[1]?.replace(/\/$/, '') || shop.slug;
  
  try {
    toast.loading(`Đang khởi động cào cho ${target}...`, { id: 'crawl' });
    await crawlerService.startCrawl(target, shop.id);
    toast.success('Yêu cầu cào đã được gửi! Dữ liệu sẽ xuất hiện trong danh sách chờ duyệt sau ít phút.', { id: 'crawl' });
  } catch (err) {
    console.error('Crawl error:', err);
    toast.error('Không thể kết nối tới Crawler Service', { id: 'crawl' });
  }
};

export default function PartnerShopsPage() {
  const navigate = useNavigate();
  const { shops, stats, loading, refreshShops, addShop, updateShop, deleteShop, addShopProduct, updateShopProduct, deleteShopProduct } = useShops();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('Tất cả');
  const [expandedShop, setExpandedShop] = useState(null);
  // Modals
  const [shopModal, setShopModal] = useState(false);
  const [productModal, setProductModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [editingShop, setEditingShop] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [activeShopId, setActiveShopId] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [shopForm, setShopForm] = useState(EMPTY_SHOP);
  const [prodForm, setProdForm] = useState(EMPTY_PRODUCT);

  const filtered = (() => shops.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = catFilter === 'Tất cả' || 
                     s.category === catFilter || 
                     s.products?.some(p => {
                       if (!p.category) return false;
                       if (p.category === catFilter) return true;
                       if (catFilter === 'Áo' && p.category.includes('Áo')) return true;
                       if (catFilter === 'Quần' && p.category.includes('Quần')) return true;
                       if (catFilter === 'Túi & Balo' && (p.category.includes('Túi') || p.category.includes('Balo'))) return true;
                       return false;
                     });
    return matchSearch && matchCat;
  }))();

  const setShopField = (f,v) => {
    setShopForm(p => {
      const next = {...p, [f]: v};
      return next;
    });
  };

  const setProdField = (f,v) => {
    setProdForm(p => {
      const next = {...p, [f]: v};
      if (f === 'shopPrice') {
        const shop = shops.find(s => s.id === activeShopId);
        const rate = shop?.commissionRate || 15;
        next.dealwearPrice = Math.round(Number(v) * (1 + rate/100));
      }
      return next;
    });
  };

  // Shop handlers
  const openAddShop = () => { setEditingShop(null); setShopForm(EMPTY_SHOP); setShopModal(true); };
  const openEditShop = (s) => { setEditingShop(s); setShopForm({...EMPTY_SHOP, ...s, commissionRate: s.commissionRate||15, discountPercent: s.discountPercent||5, displayLimit: s.displayLimit||8}); setShopModal(true); };
  const saveShop = async () => {
    if (!shopForm.name?.trim()) {
      return toast.error('Vui lòng nhập tên Shop trước khi lưu!');
    }
    if (!shopForm.logo?.trim()) {
      return toast.error('Vui lòng nhập URL Logo hoặc tải ảnh cho Shop!');
    }
    if (!shopForm.website?.trim()) {
      return toast.error('Vui lòng nhập Website (hoặc Link Shop/IG/Shopee)!');
    }
    const data = {...shopForm, commissionRate: Number(shopForm.commissionRate), discountPercent: Number(shopForm.discountPercent), displayLimit: Number(shopForm.displayLimit)};
    try {
      if (editingShop) await updateShop(editingShop.id, data);
      else await addShop(data);
      toast.success(editingShop ? 'Cập nhật Shop thành công!' : 'Thêm Shop mới thành công!');
      setShopModal(false);
    } catch (err) { 
      console.error('Save shop error:', err);
      toast.error('Lỗi khi lưu thông tin Shop!');
    }
  };


  // Product handlers
  const openAddProduct = (shopId) => { setActiveShopId(shopId); setEditingProduct(null); setProdForm(EMPTY_PRODUCT); setProductModal(true); };
  const openEditProduct = (shopId, prod) => {
    setActiveShopId(shopId);
    setEditingProduct(prod);
    setProdForm({...EMPTY_PRODUCT, ...prod, shopPrice: prod.shopPrice||'', dealwearPrice: prod.dealwearPrice||'', sizes: Array.isArray(prod.sizes) ? prod.sizes.join(', ') : prod.sizes||'', colors: Array.isArray(prod.colors) ? prod.colors.join(', ') : prod.colors||''});
    setProductModal(true);
  };
  const saveProduct = async () => {
    if (!prodForm.name?.trim()) {
      return toast.error('Vui lòng nhập tên sản phẩm trước khi lưu!');
    }
    if (!prodForm.shopPrice || Number(prodForm.shopPrice) <= 0) {
      return toast.error('Vui lòng nhập giá gốc tại Shop (phải lớn hơn 0)!');
    }
    if (!prodForm.imageUrl?.trim()) {
      return toast.error('Vui lòng nhập URL ảnh (hoặc tải ảnh sản phẩm) trước khi lưu!');
    }
    const data = {...prodForm, shopPrice: Number(prodForm.shopPrice), dealwearPrice: Number(prodForm.dealwearPrice), sizes: typeof prodForm.sizes === 'string' ? prodForm.sizes.split(',').flatMap(s => s.trim() ? [s.trim()] : []) : prodForm.sizes, colors: typeof prodForm.colors === 'string' ? prodForm.colors.split(',').flatMap(s => s.trim() ? [s.trim()] : []) : prodForm.colors};
    try {
      if (editingProduct) await updateShopProduct(activeShopId, editingProduct.id, data);
      else await addShopProduct(activeShopId, data);
      toast.success(editingProduct ? 'Cập nhật sản phẩm thành công!' : 'Thêm sản phẩm cho Shop thành công!');
      setProductModal(false);
    } catch (err) { 
      console.error('Save product error:', err);
      toast.error('Lỗi khi lưu sản phẩm của Shop!');
    }
  };

  // Delete
  const openDelete = (type, item, shopId) => { setDeletingItem({type, item, shopId}); setDeleteModal(true); };
  const confirmDelete = async () => {
    if (!deletingItem) return;
    try {
      if (deletingItem.type === 'shop') await deleteShop(deletingItem.item.id);
      else await deleteShopProduct(deletingItem.shopId, deletingItem.item.id);
      setDeleteModal(false); setDeletingItem(null);
    } catch (err) {
      console.error('Delete error:', err);
      // Detailed error handled in context
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-surface-100">Shops Đối tác</h1>
            {loading && <span className="w-5 h-5 border-2 border-brand-500 border-t-transparent rounded-full animate-spin"></span>}
          </div>
          <p className="text-sm text-surface-400 mt-1">Quản lý cửa hàng hợp tác — sản phẩm hiển thị trên trang Shops công khai</p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            icon={RefreshCw} 
            onClick={refreshShops} 
            loading={loading}
            className="border-surface-700 hover:bg-surface-800 text-surface-300"
          >
            Làm mới
          </Button>
          <Button icon={Plus} onClick={openAddShop}>Thêm Shop</Button>
        </div>
      </div>
      

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label:'Tổng Shop', value: stats.totalShops, color:'text-brand-400', bg:'bg-brand-500/10 border-brand-500/20' },
          { label:'Shop hoạt động', value: stats.activeShops, color:'text-success-400', bg:'bg-success-500/10 border-success-500/20' },
          { label:'Tổng sản phẩm', value: stats.totalProducts, color:'text-info-400', bg:'bg-info-500/10 border-info-500/20' },
          { label:'SP đang bán', value: stats.activeProducts, color:'text-warning-400', bg:'bg-warning-500/10 border-warning-500/20' },
        ].map(s => (
          <div key={s.label} className={`p-4 rounded-xl border ${s.bg}`}>
            <p className="text-xs text-surface-400 font-medium">{s.label}</p>
            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <Card padding="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
            <input type="text" aria-label="Tìm shop" value={search} onChange={e => setSearch(e.target.value)} placeholder="Tìm shop..." className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg bg-surface-800/60 border border-surface-700 text-surface-200 placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition" />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            {shopCategories.map(cat => (
              <button type="button" key={cat} onClick={() => setCatFilter(cat)} className={`px-3 py-1.5 text-xs font-medium rounded-lg whitespace-nowrap transition ${catFilter === cat ? 'bg-brand-600 text-white' : 'bg-surface-700/50 text-surface-400 hover:text-surface-200'}`}>{cat}</button>
            ))}
          </div>
        </div>
      </Card>

      {/* Shop List */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <Card padding="p-16"><div className="text-center"><Store className="w-12 h-12 text-surface-600 mx-auto mb-3" /><p className="text-surface-400 font-medium">Chưa có shop nào</p></div></Card>
        ) : filtered.map(shop => (
          <Card key={shop.id} padding="p-0">
            {/* Shop Header Row */}
            <div className="flex items-center gap-4 p-4 hover:bg-surface-800/30 transition-colors group">
              <button type="button" 
                className="flex-1 flex items-center gap-4 text-left focus:outline-none" 
                onClick={() => setExpandedShop(expandedShop === shop.id ? null : shop.id)}
                aria-expanded={expandedShop === shop.id}
                title="Xem sản phẩm"
              >
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-surface-700/50 border border-surface-700 shrink-0 group-hover:border-brand-500/50 transition-colors relative">
                  {shop.logo ? (
                    <img
                      loading="lazy"
                      src={shop.logo}
                      alt={shop.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div
                    className="w-full h-full items-center justify-center"
                    style={{ display: shop.logo ? 'none' : 'flex' }}
                  >
                    <Store className="w-5 h-5 text-surface-500" />
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-surface-200 truncate">{shop.name}</h3>
                    {shop.featured && <Badge variant="brand">Featured</Badge>}
                    <Badge status={shop.status}>{shop.status === 'active' ? 'Hoạt động' : 'Tạm ẩn'}</Badge>
                  </div>
                  <div className="flex items-center gap-4 mt-1 text-xs text-surface-500">
                    <span>{shop.category}</span>
                    <span><Package className="w-3 h-3 inline mr-1" />{shop.products.length} sản phẩm</span>
                    <span><Percent className="w-3 h-3 inline mr-1" />Markup {shop.commissionRate}%</span>
                    {shop.discountCode && <span><Tag className="w-3 h-3 inline mr-1" />{shop.discountCode} (-{shop.discountPercent}%)</span>}
                  </div>
                </div>
                {expandedShop === shop.id ? <ChevronUp className="w-5 h-5 text-surface-500 ml-2" /> : <ChevronDown className="w-5 h-5 text-surface-500 ml-2" />}
              </button>

              <div className="flex items-center gap-1 border-l border-surface-700/50 pl-3">
                <button type="button" onClick={() => navigate(`/admin/partner-shops/${shop.id}`)} className="p-2 rounded-lg text-brand-400 hover:bg-brand-500/10 transition-colors" title="Bàn làm việc"><LayoutGrid className="w-4 h-4" /></button>
                <button type="button" onClick={() => openEditShop(shop)} className="p-2 rounded-lg text-surface-400 hover:text-brand-400 hover:bg-surface-700 transition-colors" title="Sửa"><Edit2 className="w-4 h-4" /></button>
                <button type="button" onClick={() => openDelete('shop', shop)} className="p-2 rounded-lg text-surface-400 hover:text-danger-400 hover:bg-surface-700 transition-colors" title="Xóa"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>

            {/* Expanded: Products Table */}
            {expandedShop === shop.id && (
              <div className="border-t border-surface-700/50 p-4">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-sm font-semibold text-surface-300">Sản phẩm của {shop.name}</h4>
                  <div className="flex items-center gap-2">
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      icon={Camera} 
                      className="text-pink-500 hover:text-pink-400 hover:bg-pink-500/10"
                      onClick={() => handleInstagramCrawl(shop)}
                      disabled={loading}
                    >
                      Instagram Crawl
                    </Button>
                    <Button size="sm" icon={Plus} onClick={() => openAddProduct(shop.id)}>Thêm SP</Button>
                  </div>
                </div>
                {shop.products.length === 0 ? (
                  <p className="text-sm text-surface-500 text-center py-8">Chưa có sản phẩm nào. Nhấn &quot;Thêm SP&quot; để bắt đầu.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead><tr className="border-b border-surface-700/50">
                        <th className="text-left px-3 py-2 text-xs font-semibold text-surface-400 uppercase">Sản phẩm</th>
                        <th className="text-right px-3 py-2 text-xs font-semibold text-surface-400 uppercase">Giá Shop</th>
                        <th className="text-right px-3 py-2 text-xs font-semibold text-surface-400 uppercase">Giá DealWear</th>
                        <th className="text-right px-3 py-2 text-xs font-semibold text-surface-400 uppercase">Lợi nhuận</th>
                        <th className="text-center px-3 py-2 text-xs font-semibold text-surface-400 uppercase">Trạng thái</th>
                        <th className="text-right px-3 py-2 text-xs font-semibold text-surface-400 uppercase">Thao tác</th>
                      </tr></thead>
                      <tbody className="divide-y divide-surface-800/50">
                        {shop.products.map(prod => {
                          const discounted = getDiscountedPrice(shop, prod);
                          const profit = getProfit(shop, prod);
                          const isApproved = prod.status?.toLowerCase() === 'approved' || prod.status?.toLowerCase() === 'active';
                          return (
                            <tr key={prod.id} className="hover:bg-surface-800/30 transition-colors">
                              <td className="px-3 py-2.5">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 rounded-lg overflow-hidden bg-surface-700/50 shrink-0">
                                    {prod.imageUrl ? <img loading="lazy" src={prod.imageUrl} alt={prod.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><Package className="w-4 h-4 text-surface-500" /></div>}
                                  </div>
                                  <div className="min-w-0"><p className="font-medium text-surface-200 truncate max-w-[200px]">{prod.name}</p><p className="text-xs text-surface-500">{prod.category}</p></div>
                                </div>
                              </td>
                              <td className="px-3 py-2.5 text-right text-surface-400">{formatCurrency(prod.shopPrice)}</td>
                              <td className="px-3 py-2.5 text-right font-semibold text-surface-200">{formatCurrency(prod.dealwearPrice)}</td>
                              <td className="px-3 py-2.5 text-right text-success-400 font-medium">{formatCurrency(discounted)}</td>
                              <td className="px-3 py-2.5 text-right"><span className={`font-semibold ${profit > 0 ? 'text-brand-400' : 'text-danger-400'}`}>+{formatCurrency(profit)}</span></td>
                              <td className="px-3 py-2.5 text-center"><Badge status={isApproved ? 'active' : 'inactive'}>{isApproved ? 'Bán' : 'Ẩn'}</Badge></td>
                              <td className="px-3 py-2.5">
                                <div className="flex items-center justify-end gap-1">
                                  <button type="button" aria-label="Sửa sản phẩm" onClick={() => openEditProduct(shop.id, prod)} className="p-1.5 rounded-lg text-surface-400 hover:text-brand-400 hover:bg-surface-700 transition-colors"><Edit2 className="w-3.5 h-3.5" /></button>
                                  <button type="button" aria-label={isApproved ? 'Ẩn sản phẩm' : 'Hiện sản phẩm'} onClick={() => updateShopProduct(shop.id, prod.id, {status: isApproved ? 'REJECTED' : 'APPROVED'})} className="p-1.5 rounded-lg text-surface-400 hover:text-warning-400 hover:bg-surface-700 transition-colors">{isApproved ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}</button>
                                  <button type="button" aria-label="Xóa sản phẩm" onClick={() => openDelete('product', prod, shop.id)} className="p-1.5 rounded-lg text-surface-400 hover:text-danger-400 hover:bg-surface-700 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* ──── Shop Modal ──── */}
      <Modal isOpen={shopModal} onClose={() => setShopModal(false)} title={editingShop ? 'Chỉnh sửa Shop' : 'Thêm Shop mới'} size="xl" footer={<><Button variant="ghost" onClick={() => setShopModal(false)}>Hủy</Button><Button onClick={saveShop}>{editingShop ? 'Cập nhật' : 'Thêm'}</Button></>}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input id="shop-name" label="Tên Shop *" value={shopForm.name} onChange={e => setShopField('name', e.target.value)} placeholder="Nike Store HCM" />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="shop-category" className="text-sm font-medium text-surface-300">Danh mục</label>
              <select id="shop-category" value={shopForm.category} onChange={e => setShopField('category', e.target.value)} className="w-full rounded-lg border border-surface-700 bg-surface-800/60 text-surface-100 text-sm py-2.5 px-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition">
                {shopCategories.flatMap(c => c === 'Tất cả' ? [] : [<option key={c} value={c}>{c}</option>])}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input id="shop-logo" label="Logo URL *" value={shopForm.logo} onChange={e => setShopField('logo', e.target.value)} placeholder="https://..." />
            <Input id="shop-cover" label="Cover Image URL" value={shopForm.coverImage} onChange={e => setShopField('coverImage', e.target.value)} placeholder="https://..." />
          </div>
          <div><label htmlFor="shop-desc" className="text-sm font-medium text-surface-300 block mb-1.5">Mô tả</label><textarea id="shop-desc" value={shopForm.description} onChange={e => setShopField('description', e.target.value)} rows={2} className="w-full rounded-lg border border-surface-700 bg-surface-800/60 text-surface-100 text-sm py-2.5 px-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition resize-none placeholder:text-surface-500" placeholder="Mô tả cửa hàng..." /></div>
          
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <Input id="shop-commission" label="% Markup (hoa hồng)" type="number" min="0" onKeyPress={(e) => { if (!/\d/.test(e.key)) e.preventDefault(); }} value={shopForm.commissionRate} onChange={e => { const val = Number(e.target.value); if (val >= 0) setShopField('commissionRate', e.target.value) }} placeholder="15" />
            <Input id="shop-code" label="Mã giảm giá" value={shopForm.discountCode} onChange={e => setShopField('discountCode', e.target.value)} placeholder="DEALWEAR10" />
            <Input id="shop-discount" label="% Giảm cho khách" type="number" min="0" onKeyPress={(e) => { if (!/\d/.test(e.key)) e.preventDefault(); }} value={shopForm.discountPercent} onChange={e => { const val = Number(e.target.value); if (val >= 0) setShopField('discountPercent', e.target.value) }} placeholder="5" />
            <Input id="shop-display-limit" label="Số SP hiển thị" type="number" value={shopForm.displayLimit} onChange={e => setShopField('displayLimit', e.target.value)} placeholder="8" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input id="shop-phone" label="Điện thoại" value={shopForm.contactPhone} onChange={e => setShopField('contactPhone', e.target.value)} placeholder="0969..." />
            <Input id="shop-web" label="Website *" value={shopForm.website} onChange={e => setShopField('website', e.target.value)} placeholder="https://..." />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input id="shop-zalo" label="Zalo" value={shopForm.contactZalo} onChange={e => setShopField('contactZalo', e.target.value)} placeholder="https://zalo.me/..." />
            <Input id="shop-msg" label="Messenger" value={shopForm.contactMessenger} onChange={e => setShopField('contactMessenger', e.target.value)} placeholder="https://m.me/..." />
          </div>
          <Input id="shop-address" label="Địa chỉ" value={shopForm.address} onChange={e => setShopField('address', e.target.value)} placeholder="123 Nguyễn Huệ, Q.1, TP.HCM" />
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={shopForm.featured} onChange={e => setShopField('featured', e.target.checked)} className="accent-brand-500" /><span className="text-sm text-surface-300">Shop nổi bật</span></label>
            <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={shopForm.status === 'active'} onChange={e => setShopField('status', e.target.checked ? 'active' : 'inactive')} className="accent-success-500" /><span className="text-sm text-surface-300">Đang hoạt động</span></label>
          </div>
        </div>
      </Modal>

      {/* ──── Product Modal ──── */}
      <Modal isOpen={productModal} onClose={() => setProductModal(false)} title={editingProduct ? 'Sửa sản phẩm' : 'Thêm sản phẩm'} size="lg" footer={<><Button variant="ghost" onClick={() => setProductModal(false)}>Hủy</Button><Button onClick={saveProduct}>{editingProduct ? 'Cập nhật' : 'Thêm'}</Button></>}>
        <div className="space-y-4">
          <Input id="prod-name" label="Tên sản phẩm *" value={prodForm.name} onChange={e => setProdField('name', e.target.value)} placeholder="Nike Air Max 90" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input id="prod-shop-price" label="Giá gốc tại Shop (₫) *" type="number" min="0" onKeyPress={(e) => { if (!/\d/.test(e.key)) e.preventDefault(); }} value={prodForm.shopPrice} onChange={e => { const val = Number(e.target.value); if (val >= 0) setProdField('shopPrice', e.target.value) }} placeholder="3200000" />
            <Input id="prod-dw-price" label="Giá trên DealWear (₫)" type="number" min="0" onKeyPress={(e) => { if (!/\d/.test(e.key)) e.preventDefault(); }} value={prodForm.dealwearPrice} onChange={e => { const val = Number(e.target.value); if (val >= 0) setProdField('dealwearPrice', e.target.value) }} placeholder="Tự tính từ markup" />
          </div>
          {prodForm.shopPrice && prodForm.dealwearPrice && Number(prodForm.dealwearPrice) > Number(prodForm.shopPrice) && (
            <div className="p-3 bg-brand-500/10 border border-brand-500/20 rounded-xl text-xs space-y-1">
              <p className="text-brand-300">💰 Lợi nhuận DealWear: <strong className="text-brand-400">{formatCurrency(Number(prodForm.dealwearPrice) - Number(prodForm.shopPrice))}</strong></p>
              {activeShopId && shops.find(s => s.id === activeShopId) && (
                (() => {
                  const shop = shops.find(s => s.id === activeShopId);
                  const disc = shop?.discountPercent || 0;
                  const discPrice = Math.round(Number(prodForm.dealwearPrice) * (1 - disc / 100));
                  return (
                    <p className="text-success-300">
                      🎫 Khách trả sau mã: <strong className="text-success-400">{formatCurrency(discPrice)}</strong> (giảm {disc}%)
                    </p>
                  );
                })()
              )}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5"><label htmlFor="prod-category" className="text-sm font-medium text-surface-300">Danh mục SP</label><select id="prod-category" value={prodForm.category} onChange={e => setProdField('category', e.target.value)} className="w-full rounded-lg border border-surface-700 bg-surface-800/60 text-surface-100 text-sm py-2.5 px-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition">{productCategories.flatMap(c => c === 'Tất cả' ? [] : [<option key={c} value={c}>{c}</option>])}</select></div>
            <Input id="prod-img" label="URL ảnh *" value={prodForm.imageUrl} onChange={e => setProdField('imageUrl', e.target.value)} placeholder="https://..." />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input id="prod-sizes" label="Sizes (phân cách bởi dấu phẩy)" value={prodForm.sizes} onChange={e => setProdField('sizes', e.target.value)} placeholder="S, M, L, XL" />
            <Input id="prod-colors" label="Màu sắc (phân cách bởi dấu phẩy)" value={prodForm.colors} onChange={e => setProdField('colors', e.target.value)} placeholder="Đen, Trắng, Xám" />
          </div>
          <div><label htmlFor="prod-desc" className="text-sm font-medium text-surface-300 block mb-1.5">Mô tả</label><textarea id="prod-desc" value={prodForm.description} onChange={e => setProdField('description', e.target.value)} rows={2} className="w-full rounded-lg border border-surface-700 bg-surface-800/60 text-surface-100 text-sm py-2.5 px-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition resize-none placeholder:text-surface-500" placeholder="Mô tả sản phẩm..." /></div>
        </div>
      </Modal>

      {/* ──── Delete Modal ──── */}
      <Modal isOpen={deleteModal} onClose={() => setDeleteModal(false)} title="Xác nhận xóa" size="sm" footer={<><Button variant="ghost" onClick={() => setDeleteModal(false)}>Hủy</Button><button type="button" onClick={confirmDelete} className="px-4 py-2 text-sm font-semibold bg-danger-500 hover:bg-danger-600 text-white rounded-lg transition-colors">Xóa vĩnh viễn</button></>}>
        <div className="text-center py-4">
          <div className="w-14 h-14 mx-auto mb-4 bg-danger-500/10 rounded-2xl flex items-center justify-center"><AlertTriangle className="w-7 h-7 text-danger-400" /></div>
          <p className="text-surface-200 font-medium">Bạn có chắc chắn muốn xóa {deletingItem?.type === 'shop' ? 'shop' : 'sản phẩm'} <strong>&quot;{deletingItem?.item?.name}&quot;</strong>?</p>
          <p className="text-xs text-surface-500 mt-2">Thao tác này không thể hoàn tác.</p>
        </div>
      </Modal>
    </div>
  );
}
