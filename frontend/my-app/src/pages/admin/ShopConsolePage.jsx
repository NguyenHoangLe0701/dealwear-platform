import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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
  Package
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import { useShops } from '../../store/ShopContext';
import { crawlerService } from '../../services/crawlerService';
import { toast } from 'react-hot-toast';
import { formatCurrency } from '../../utils/formatters';

export default function ShopConsolePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { shops, loading, updateShopProduct, deleteShopProduct, refreshShops } = useShops();
  
  const [activeTab, setActiveTab] = useState('pending'); // pending, active, rejected
  const [search, setSearch] = useState('');
  const [isCrawling, setIsCrawling] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // grid, list

  const [editingProduct, setEditingProduct] = useState(null);
  const [editFormData, setEditFormData] = useState({});

  const shop = shops.find(s => s.id.toString() === id);

  // Sync data on load
  useEffect(() => {
    if (!shop && !loading) {
      refreshShops();
    }
  }, [shop, loading, refreshShops]);

  const filteredProducts = (() => {
    if (!shop) return [];
    return shop.products.filter(p => {
      const matchStatus = p.status.toLowerCase() === activeTab.toLowerCase();
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || 
                          p.description?.toLowerCase().includes(search.toLowerCase());
      return matchStatus && matchSearch;
    });
  })();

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

  const handleApprove = async (prod, updatedData = {}) => {
    try {
      const payload = {
        name: prod.name,
        description: prod.description,
        imageUrl: prod.imageUrl,
        gallery: prod.gallery || [],
        shopPrice: prod.shopPrice,
        dealwearPrice: prod.dealwearPrice,
        category: prod.category,
        sizes: typeof prod.sizes === 'string' ? JSON.parse(prod.sizes || '[]') : (prod.sizes || []),
        colors: typeof prod.colors === 'string' ? JSON.parse(prod.colors || '[]') : (prod.colors || []),
        ...updatedData,
        status: 'ACTIVE'
      };

      toast.promise(
        updateShopProduct(shop.id, prod.id, payload),
        {
          loading: 'Đang phê duyệt...',
          success: 'Đã đưa sản phẩm lên kệ!',
          error: 'Có lỗi xảy ra'
        }
      );
      setEditingProduct(null);
    } catch (err) {
      console.error('Approve Error:', err);
    }
  };

  const handleReject = async (prod) => {
    try {
      const payload = {
        name: prod.name,
        description: prod.description,
        imageUrl: prod.imageUrl,
        gallery: prod.gallery || [],
        shopPrice: prod.shopPrice,
        dealwearPrice: prod.dealwearPrice,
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

  const handleEditClick = (prod) => {
    setEditingProduct(prod);
    setEditFormData({
      name: prod.name,
      description: prod.description || '',
      shopPrice: prod.shopPrice || 0,
      dealwearPrice: prod.dealwearPrice || 0,
      category: prod.category || 'INSTAGRAM_CRAWLED',
      imageUrl: prod.imageUrl,
      gallery: prod.gallery || []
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
                {shop.logo ? (
                  <img loading="lazy" src={shop.logo} alt={shop.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-surface-800">
                    <Camera className="w-8 h-8 text-surface-600" />
                  </div>
                )}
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
                <button type="button" onClick={() => setViewMode('grid')} className={`p-1.5 rounded-md transition ${viewMode === 'grid' ? 'bg-brand-600 text-white shadow-lg' : 'text-surface-500 hover:text-surface-300'}`}><LayoutGrid className="w-4 h-4" /></button>
                <button type="button" onClick={() => setViewMode('list')} className={`p-1.5 rounded-md transition ${viewMode === 'list' ? 'bg-brand-600 text-white shadow-lg' : 'text-surface-500 hover:text-surface-300'}`}><List className="w-4 h-4" /></button>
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
      <div className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center p-1 bg-surface-900/60 border border-surface-700/50 rounded-2xl">
            {[
              { id: 'pending', label: 'Chờ duyệt', icon: RefreshCcw, color: 'text-warning-500' },
              { id: 'active', label: 'Đang bán', icon: CheckCircle2, color: 'text-success-500' },
              { id: 'rejected', label: 'Từ chối', icon: XCircle, color: 'text-danger-500' },
            ].map(tab => (
              <button type="button"
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition duration-300 ${
                  activeTab === tab.id 
                    ? 'bg-surface-800 text-white shadow-xl ring-1 ring-surface-700' 
                    : 'text-surface-500 hover:text-surface-300'
                }`}
              >
                <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? tab.color : ''}`} />
                {tab.label}
                <span className={`ml-1 text-[10px] px-1.5 py-0.5 rounded-full ${activeTab === tab.id ? 'bg-surface-700' : 'bg-surface-800'}`}>
                  {shop.products.filter(p => p.status.toLowerCase() === tab.id).length}
                </span>
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500 group-focus-within:text-brand-500 transition-colors" />
            <input 
              type="text" 
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Tìm sản phẩm..." 
              className="w-full bg-surface-900/60 border border-surface-700/50 rounded-xl py-2.5 pl-10 pr-4 text-sm text-surface-200 focus:outline-none focus:ring-2 focus:ring-brand-500/30 transition"
            />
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
          <div className={viewMode === 'grid' ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" : "space-y-3"}>
            {filteredProducts.map(prod => (
              viewMode === 'grid' ? (
                <Card key={prod.id} className="group overflow-hidden border-surface-700/50 bg-surface-900/40 hover:border-brand-500/50 transition duration-500 flex flex-col h-full hover:shadow-2xl hover:shadow-brand-500/5">
                  <div className="aspect-[4/5] relative overflow-hidden bg-surface-800">
                    {prod.imageUrl ? (
                      <img loading="lazy" src={prod.imageUrl} alt={prod.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Camera className="w-10 h-10 text-surface-700" />
                      </div>
                    )}
                    
                    {/* Removed hover overlay buttons */}
                    
                    <div className="absolute top-2 right-2">
                      <button type="button" className="w-8 h-8 rounded-lg bg-surface-950/60 backdrop-blur-md flex items-center justify-center text-surface-400 hover:text-white transition-colors">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[10px] uppercase tracking-widest text-surface-500 font-bold">{prod.category}</p>
                      <span className="text-[10px] text-surface-400 font-mono">#{prod.id.toString().slice(-4)}</span>
                    </div>
                    <h4 className="font-semibold text-surface-200 line-clamp-1 group-hover:text-brand-400 transition-colors">{prod.name}</h4>
                    <p className="text-xs text-surface-500 line-clamp-2 min-h-[32px]">{prod.description || 'Không có mô tả.'}</p>
                    
                    <div className="pt-2 mt-auto border-t border-surface-800/50 flex items-center justify-between mb-3">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-surface-500 line-through">{formatCurrency(prod.shopPrice)}</span>
                        <span className="text-sm font-bold text-white">{formatCurrency(prod.dealwearPrice)}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-surface-500 block">Lợi nhuận</span>
                        <span className="text-xs font-bold text-success-400">+{formatCurrency(prod.dealwearPrice - prod.shopPrice)}</span>
                      </div>
                    </div>
                    
                    {/* Action Buttons (Always Visible) */}
                    <div className="flex gap-2">
                      {prod.status?.toLowerCase() === 'pending' && (
                        <>
                          <Button size="sm" variant="brand" icon={CheckCircle2} className="flex-1 shadow-lg shadow-brand-500/20" onClick={(e) => { e.stopPropagation(); handleApprove(prod); }}>Duyệt</Button>
                          <Button size="sm" variant="outline" icon={Edit} className="bg-surface-800 border-surface-700" onClick={(e) => { e.stopPropagation(); handleEditClick(prod); }}>Sửa</Button>
                          <button type="button" onClick={(e) => { e.stopPropagation(); handleReject(prod); }} className="px-3 rounded-lg text-surface-400 hover:bg-danger-500/10 hover:text-danger-400 transition-colors border border-surface-700 hover:border-danger-500/30">
                            <XCircle className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      {prod.status?.toLowerCase() === 'active' && (
                        <Button size="sm" variant="outline" icon={XCircle} fullWidth onClick={(e) => { e.stopPropagation(); handleReject(prod); }}>Hạ kệ</Button>
                      )}
                      {prod.status?.toLowerCase() === 'rejected' && (
                        <Button size="sm" variant="brand" fullWidth onClick={(e) => { e.stopPropagation(); handleEditClick(prod); }}>Duyệt lại</Button>
                      )}
                    </div>
                  </div>
                </Card>
              ) : (
                <div key={prod.id} className="p-3 bg-surface-900/40 border border-surface-700/50 rounded-xl hover:bg-surface-800/40 transition-colors flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg overflow-hidden bg-surface-800 shrink-0">
                    <img loading="lazy" src={prod.imageUrl} alt="" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium text-surface-200 truncate">{prod.name}</h4>
                    <p className="text-xs text-surface-500 truncate">{prod.description}</p>
                  </div>
                  <div className="text-right px-4 hidden sm:block">
                    <p className="text-xs font-bold text-white">{formatCurrency(prod.dealwearPrice)}</p>
                    <p className="text-[10px] text-success-400">Profit: +{formatCurrency(prod.dealwearPrice - prod.shopPrice)}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    {prod.status?.toLowerCase() === 'pending' && (
                      <button type="button" onClick={() => handleApprove(prod)} className="p-2 rounded-lg text-surface-400 hover:text-success-400 hover:bg-success-500/10" title="Duyệt nhanh"><CheckCircle2 className="w-4 h-4" /></button>
                    )}
                    <button type="button" onClick={() => handleEditClick(prod)} className="p-2 rounded-lg text-surface-400 hover:text-brand-400 hover:bg-brand-500/10" title="Chỉnh sửa"><Edit className="w-4 h-4" /></button>
                    <button type="button" onClick={() => deleteShopProduct(shop.id, prod.id)} className="p-2 rounded-lg text-surface-400 hover:text-danger-400 hover:bg-danger-500/10" title="Xóa"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </div>
              )
            ))}
          </div>
        )}
      </div>
      {/* Edit Modal */}
      {editingProduct && (
        <Modal
          isOpen={!!editingProduct}
          onClose={() => setEditingProduct(null)}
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
                    label="Giá thu của Shop" 
                    type="number"
                    min="0"
                    onKeyPress={(e) => { if (!/[0-9]/.test(e.key)) e.preventDefault(); }}
                    value={editFormData.shopPrice}
                    onChange={(e) => { const val = Number(e.target.value); if (val >= 0) setEditFormData({...editFormData, shopPrice: e.target.value}); }}
                  />
                  <Input 
                    label="Giá bán trên DealWear" 
                    type="number"
                    min="0"
                    onKeyPress={(e) => { if (!/[0-9]/.test(e.key)) e.preventDefault(); }}
                    value={editFormData.dealwearPrice}
                    onChange={(e) => { const val = Number(e.target.value); if (val >= 0) setEditFormData({...editFormData, dealwearPrice: e.target.value}); }}
                    className="border-brand-500/30 focus:border-brand-500"
                  />
                </div>
                
                <div className="pt-2">
                  <p className="text-sm text-surface-400 mb-1">Lợi nhuận dự kiến:</p>
                  <p className="text-xl font-bold text-success-400">
                    {formatCurrency(Math.max(0, editFormData.dealwearPrice - editFormData.shopPrice))}
                  </p>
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

            <div className="flex gap-3 justify-end pt-4 border-t border-surface-800">
              <Button variant="ghost" onClick={() => setEditingProduct(null)}>Hủy bỏ</Button>
              <Button variant="brand" icon={CheckCircle2} onClick={() => handleApprove(editingProduct, editFormData)}>
                Lưu & Xuất bản lên kệ
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
