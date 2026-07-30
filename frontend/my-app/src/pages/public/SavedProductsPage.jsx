import { useState, useMemo, useEffect, useContext } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { Heart, PackageSearch, Trash2, ChevronRight, Home, ShoppingBag, Share2, Sparkles, SlidersHorizontal, Search, X, CheckSquare, Square, ChevronDown } from 'lucide-react';
import { m, AnimatePresence } from 'framer-motion';
import { useSavedProducts } from '../../store/SavedProductsContext';
import { AuthContext } from '../../store/AuthContext';
import ProductCard from '../../components/public/ProductCard';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import api from '../../services/api';
import { toast } from 'react-hot-toast';

const MotionDiv = m.div;

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { type: 'spring', stiffness: 100 }
  }
};

const SORT_OPTIONS = [
  { value: 'newest', label: 'Mới lưu nhất' },
  { value: 'price-asc', label: 'Giá tăng dần' },
  { value: 'price-desc', label: 'Giá giảm dần' },
];

const ITEMS_PER_PAGE = 24;

export default function SavedProductsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  // We export setSavedProducts in the context if we want to mock it.
  // Wait, useSavedProducts only exposes savedProducts and refreshFavorites. 
  // Let's grab context to inject mock.
  const { savedProducts, toggleSaveProduct, clearSavedProducts } = useSavedProducts();
  const { user } = useContext(AuthContext);

  const [showClearModal, setShowClearModal] = useState(false);
  const [productToRemove, setProductToRemove] = useState(null);
  const [copySuccess, setCopySuccess] = useState(false);
  
  // Shared link states
  const [sharedProducts, setSharedProducts] = useState([]);
  const [isFetchingShared, setIsFetchingShared] = useState(false);
  
  // Toolbar states
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sort, setSort] = useState('newest');
  
  // Select mode states
  const [isSelectMode, setIsSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());
  
  // Pagination state
  const [page, setPage] = useState(1);
  const searchStr = location.search;

  // Determine if viewing shared link
  const sharedIdsFromUrl = useMemo(() => {
    const params = new URLSearchParams(searchStr);
    return params.get('shared');
  }, [searchStr]);
  const isViewingShared = !!sharedIdsFromUrl;

  useEffect(() => {
    if (isViewingShared) {
      const fetchShared = async () => {
        setIsFetchingShared(true);
        try {
          const res = await api.get(`/products/public/bulk?ids=${sharedIdsFromUrl}`);
          setSharedProducts(res.data || []);
        } catch (e) {
          console.error('Lỗi khi tải sản phẩm được chia sẻ', e);
          toast.error('Không thể tải danh sách chia sẻ.');
        } finally {
          setIsFetchingShared(false);
        }
      };
      fetchShared();
    }
  }, [isViewingShared, sharedIdsFromUrl]);

  // Base list to display
  const baseProducts = isViewingShared ? sharedProducts : savedProducts;

  // Available categories for filter dropdown
  const availableCategories = useMemo(() => {
    const cats = new Set(baseProducts.map(p => p.category).filter(Boolean));
    return Array.from(cats);
  }, [baseProducts]);

  // Derived filtered & sorted
  const processedProducts = useMemo(() => {
    let result = [...baseProducts];

    // Filter by search
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(p => p.name?.toLowerCase().includes(q) || p.brand?.toLowerCase().includes(q));
    }

    // Filter by category
    if (categoryFilter) {
      result = result.filter(p => p.category === categoryFilter);
    }

    // Sort
    if (sort === 'price-asc') {
      result.sort((a, b) => (a.price || 0) - (b.price || 0));
    } else if (sort === 'price-desc') {
      result.sort((a, b) => (b.price || 0) - (a.price || 0));
    } else if (sort === 'newest') {
      // In this app, newest items are usually at the beginning of the savedProducts array.
      // We'll leave it in original order.
    }
    
    return result;
  }, [baseProducts, search, categoryFilter, sort]);

  // Paginated data
  const displayProducts = useMemo(() => {
    return processedProducts.slice(0, page * ITEMS_PER_PAGE);
  }, [processedProducts, page]);

  const hasMore = displayProducts.length < processedProducts.length;

  // Bulk actions
  const handleToggleSelect = (id) => {
    setSelectedIds(prev => {
      const newSet = new Set(prev);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      return newSet;
    });
  };

  const handleShare = () => {
    if (baseProducts.length === 0) return;
    let idsToShare = [];
    if (isSelectMode && selectedIds.size > 0) {
      idsToShare = Array.from(selectedIds);
    } else {
      idsToShare = baseProducts.map(p => p.id);
    }
    
    const shareUrl = `${globalThis.location.origin}${globalThis.location.pathname}?shared=${idsToShare.join(',')}`;
    navigator.clipboard.writeText(shareUrl);
    setCopySuccess(true);
    toast.success('Đã sao chép link chia sẻ!');
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleBulkRemove = () => {
    if (selectedIds.size === 0) return;
    if (confirm(`Bạn có chắc muốn bỏ lưu ${selectedIds.size} sản phẩm đã chọn?`)) {
      const productsToRemove = savedProducts.filter(p => selectedIds.has(p.id));
      productsToRemove.forEach(p => toggleSaveProduct(p));
      setSelectedIds(new Set());
      setIsSelectMode(false);
      toast.success(`Đã xóa ${productsToRemove.length} sản phẩm khỏi danh sách yêu thích.`);
    }
  };

  // Fetch suggestions
  const [suggestions, setSuggestions] = useState([]);
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!user) return;
      try {
        const res = await api.get('/favorites/suggestions?limit=4');
        if (res.data?.code === 1000) {
          setSuggestions(res.data.data || []);
        }
      } catch (error) {
        console.error(error);
      }
    };
    fetchSuggestions();
  }, [user, savedProducts.length]);

  return (
    <div className="min-h-dvh bg-[#FDFDFD] dark:bg-surface-900 pt-[140px] pb-20">
      <div className="bg-gray-50/50 dark:bg-surface-800/50 border-b border-gray-100 dark:border-surface-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <nav className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">
            <Link to="/" className="hover:text-brand-600 transition-colors flex items-center gap-1">
              <Home className="w-3 h-3" /> Trang chủ
            </Link>
            <ChevronRight className="w-3 h-3" />
            <span className="text-gray-900 dark:text-white">Danh sách yêu thích</span>
          </nav>
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2">
              <h1 className="text-2xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tighter flex items-center gap-4">
                {isViewingShared ? 'Danh sách được chia sẻ' : 'Sản phẩm đã lưu'}
                <span className="text-lg font-medium text-gray-400 tracking-normal">({processedProducts.length})</span>
              </h1>
              <p className="text-sm text-gray-500 dark:text-surface-400 font-medium max-w-lg">
                {isViewingShared 
                  ? 'Bạn đang xem những Deal hot nhất được bạn bè chia sẻ. Hãy chọn cho mình món đồ ưng ý nhé!' 
                  : 'Nơi lưu giữ những sản phẩm bạn yêu thích nhất. Đừng bỏ lỡ cơ hội sở hữu chúng trước khi hết hàng!'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {isViewingShared && (
                <Button variant="outline" size="sm" onClick={() => navigate('/saved')} className="font-bold">
                  Xem danh sách của tôi
                </Button>
              )}
              
              {!isViewingShared && baseProducts.length > 0 && (
                <>
                  <button type="button"
                    onClick={() => {
                      setIsSelectMode(!isSelectMode);
                      if (isSelectMode) setSelectedIds(new Set());
                    }}
                    className={`px-4 py-2 text-xs font-black uppercase tracking-widest rounded-xl border transition ${isSelectMode ? 'bg-brand-50 text-brand-600 border-brand-200' : 'bg-white dark:bg-surface-900 border-gray-200 text-gray-600 hover:border-gray-300'}`}
                  >
                    {isSelectMode ? 'Hủy chọn' : 'Chọn nhiều'}
                  </button>
                  
                  {isSelectMode && selectedIds.size > 0 && (
                    <button type="button" onClick={handleBulkRemove} className="px-4 py-2 text-xs font-black uppercase tracking-widest text-rose-500 bg-rose-50 border border-rose-200 rounded-xl hover:bg-rose-500 hover:text-white transition">
                      Xóa ({selectedIds.size})
                    </button>
                  )}
                  
                  <button type="button"
                    onClick={handleShare}
                    className="flex items-center gap-2 px-5 py-2 text-xs font-black uppercase tracking-widest text-gray-600 bg-white border border-gray-200 rounded-xl hover:border-brand-500 hover:text-brand-600 transition"
                  >
                    <Share2 className="w-4 h-4" />
                    {copySuccess ? 'Đã sao chép!' : (isSelectMode && selectedIds.size > 0 ? `Chia sẻ (${selectedIds.size})` : 'Chia sẻ tất cả')}
                  </button>

                  {!isSelectMode && (
                    <button type="button"
                      onClick={() => setShowClearModal(true)}
                      className="flex items-center gap-2 px-5 py-2 text-xs font-black uppercase tracking-widest text-rose-500 hover:text-white border border-rose-200 hover:bg-rose-500 rounded-xl transition"
                    >
                      <Trash2 className="w-4 h-4" />
                      Xóa tất cả
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      {baseProducts.length > 0 && (
        <div className="border-b border-gray-100 dark:border-surface-800 bg-white/80 dark:bg-surface-900/80 backdrop-blur-md sticky top-[64px] z-30 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
            <div className="relative max-w-xs w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Tìm tên, thương hiệu..." 
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-surface-800 border border-transparent focus:border-brand-500 rounded-xl text-sm transition-all outline-none"
              />
              {search && <button type="button" onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="w-4 h-4 text-gray-400" /></button>}
            </div>
            
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <select 
                  value={categoryFilter} 
                  onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}
                  className="pl-3 pr-8 py-2 bg-gray-50 dark:bg-surface-800 rounded-xl text-sm font-bold border-none outline-none appearance-none cursor-pointer"
                >
                  <option value="">Tất cả danh mục</option>
                  {availableCategories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <ChevronDown className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              
              <div className="relative">
                <select 
                  value={sort} 
                  onChange={(e) => { setSort(e.target.value); setPage(1); }}
                  className="pl-3 pr-8 py-2 bg-gray-50 dark:bg-surface-800 rounded-xl text-sm font-bold border-none outline-none appearance-none cursor-pointer"
                >
                  {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <ChevronDown className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <AnimatePresence mode="popLayout">
          {isFetchingShared ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 lg:gap-10">
              {[1,2,3,4,5,6,7,8].map(i => (
                <div key={i} className="animate-pulse bg-gray-100 dark:bg-surface-800 rounded-[2rem] aspect-[3/4]" />
              ))}
            </div>
          ) : baseProducts.length === 0 ? (
            <MotionDiv 
              key="empty"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="bg-white dark:bg-surface-900 rounded-[2.5rem] border border-gray-100 dark:border-surface-800 p-16 text-center shadow-sm"
            >
              <PackageSearch className="w-14 h-14 text-gray-300 mx-auto mb-6" />
              <h2 className="text-3xl font-black mb-4">{isViewingShared ? 'Danh sách trống' : 'Chưa có sản phẩm nào'}</h2>
              <p className="text-gray-500 mb-8 max-w-sm mx-auto font-medium">Khám phá DealWear và lưu lại những món đồ bạn yêu thích nhé.</p>
              <Link to="/products" className="inline-flex items-center gap-3 px-8 py-4 bg-gray-900 text-white font-black uppercase rounded-2xl hover:bg-brand-600 transition">
                Khám phá ngay
              </Link>
            </MotionDiv>
          ) : processedProducts.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-lg font-bold text-gray-500">Không tìm thấy sản phẩm phù hợp với bộ lọc.</p>
              <button onClick={() => { setSearch(''); setCategoryFilter(''); }} className="mt-4 text-brand-600 font-bold hover:underline">Xóa bộ lọc</button>
            </div>
          ) : (
            <>
              <MotionDiv 
                key="grid"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 lg:gap-10"
              >
                {displayProducts.map((product, i) => (
                  <MotionDiv key={product.id} variants={itemVariants} layout className="relative group">
                    {isSelectMode && (
                      <div 
                        className="absolute inset-0 z-20 cursor-pointer rounded-[2rem] border-[3px] transition-colors bg-black/5"
                        style={{ borderColor: selectedIds.has(product.id) ? '#3b82f6' : 'transparent' }}
                        onClick={() => handleToggleSelect(product.id)}
                      >
                        <div className="absolute top-4 left-4">
                          {selectedIds.has(product.id) ? (
                            <CheckSquare className="w-8 h-8 text-blue-500 fill-white" />
                          ) : (
                            <Square className="w-8 h-8 text-gray-400 bg-white/80 rounded-lg backdrop-blur-sm" />
                          )}
                        </div>
                      </div>
                    )}
                    
                    <div className={isSelectMode ? 'pointer-events-none opacity-90 scale-[0.98] transition-transform' : 'transition-transform'}>
                      <ProductCard 
                        product={product} 
                        index={i} 
                        isSavedPage={!isViewingShared} 
                        onRemoveClick={!isViewingShared ? (p) => setProductToRemove(p) : undefined}
                      />
                    </div>
                  </MotionDiv>
                ))}
              </MotionDiv>

              {hasMore && (
                <div className="mt-16 flex justify-center">
                  <Button variant="outline" size="lg" onClick={() => setPage(p => p + 1)} className="rounded-full px-12 font-black uppercase tracking-widest border-2 hover:bg-gray-50">
                    Tải thêm sản phẩm ({processedProducts.length - displayProducts.length})
                  </Button>
                </div>
              )}
            </>
          )}
        </AnimatePresence>

        {user && suggestions.length > 0 && !isViewingShared && (
          <div className="mt-24 pt-24 border-t border-gray-100">
            <h3 className="text-2xl font-black mb-10 flex items-center gap-3"><Sparkles className="text-brand-500" /> Gợi ý cho bạn</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {suggestions.map((product, i) => <ProductCard key={product.id} product={product} index={i} />)}
            </div>
          </div>
        )}
      </div>

      <Modal isOpen={showClearModal} onClose={() => setShowClearModal(false)} title="Xác nhận xóa">
        <div className="space-y-6 text-center">
          <Trash2 className="w-12 h-12 text-rose-500 mx-auto" />
          <p className="font-bold">Bạn có chắc muốn xóa tất cả?</p>
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => setShowClearModal(false)}>Hủy</Button>
            <Button className="flex-1 bg-rose-500 text-white hover:bg-rose-600 border-none" onClick={() => { clearSavedProducts(); setShowClearModal(false); }}>Xóa tất cả</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!productToRemove} onClose={() => setProductToRemove(null)} title="Bỏ yêu thích">
        <div className="space-y-6 text-center">
          <p className="font-bold">Xác nhận bỏ lưu sản phẩm này?</p>
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => setProductToRemove(null)}>Giữ lại</Button>
            <Button className="flex-1 bg-rose-500 text-white hover:bg-rose-600 border-none" onClick={() => { toggleSaveProduct(productToRemove); setProductToRemove(null); }}>Đồng ý xóa</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
