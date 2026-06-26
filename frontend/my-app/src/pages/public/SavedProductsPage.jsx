import { useState, useMemo, useEffect, useContext } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Heart, PackageSearch, Trash2, ChevronRight, Home, ShoppingBag, Share2, Sparkles } from 'lucide-react';
import { m, AnimatePresence } from 'framer-motion';
import { useSavedProducts } from '../../store/SavedProductsContext';
import { AuthContext } from '../../store/AuthContext';
import ProductCard from '../../components/public/ProductCard';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';

const MotionDiv = m.div;

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 100
    }
  }
};

export default function SavedProductsPage() {
  const location = useLocation();
  const { savedProducts, toggleSaveProduct, clearSavedProducts } = useSavedProducts();
  const [showClearModal, setShowClearModal] = useState(false);
  const [productToRemove, setProductToRemove] = useState(null);
  const [copySuccess, setCopySuccess] = useState(false);
  const searchStr = location.search;

  // Derived state from URL and savedProducts
  const { isViewingShared, displayProducts } = useMemo(() => {
    const params = new URLSearchParams(searchStr);
    const sharedIds = params.get('shared');
    
    if (sharedIds) {
      const idSet = new Set(sharedIds.split(','));
      return { 
        isViewingShared: true, 
        displayProducts: savedProducts.filter(p => idSet.has(p.id.toString())) 
      };
    }
    
    return { 
      isViewingShared: false, 
      displayProducts: savedProducts 
    };
  }, [searchStr, savedProducts]);

  const handleShare = () => {
    const ids = savedProducts.map(p => p.id).join(',');
    const shareUrl = `${globalThis.location.origin}${globalThis.location.pathname}?shared=${ids}`;
    navigator.clipboard.writeText(shareUrl);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  // Fetch suggestions from Backend
  const [suggestions, setSuggestions] = useState([]);
  const { user } = useContext(AuthContext); // Cần import AuthContext từ trên

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!user) return; // Chỉ có suggestions cho user đã đăng nhập (do API cần X-User-Id)
      try {
        const { default: api } = await import('../../services/api');
        const res = await api.get('/favorites/suggestions?limit=4');
        if (res.data.code === 1000) {
          setSuggestions(res.data.data || []);
        }
      } catch (e) {
        console.error('Failed to fetch suggestions', e);
      }
    };
    fetchSuggestions();
  }, [user, savedProducts.length]); // Refresh khi savedProducts thay đổi (optional)

  return (
    <div className="min-h-screen bg-[#FDFDFD] dark:bg-surface-900 pt-[140px] pb-20">
      {/* Breadcrumbs & Simple Banner */}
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
                <span className="text-lg font-medium text-gray-400 tracking-normal">({displayProducts.length})</span>
              </h1>
              <p className="text-sm text-gray-500 dark:text-surface-400 font-medium max-w-lg">
                {isViewingShared 
                  ? 'Bạn đang xem những Deal hot nhất được bạn bè chia sẻ. Hãy chọn cho mình món đồ ưng ý nhé!' 
                  : 'Nơi lưu giữ những sản phẩm bạn yêu thích nhất. Đừng bỏ lỡ cơ hội sở hữu chúng trước khi hết hàng!'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button type="button"
                onClick={handleShare}
                className="relative flex items-center gap-2 px-5 py-3 text-xs font-black uppercase tracking-widest text-gray-600 dark:text-surface-300 bg-white dark:bg-surface-900 border border-gray-200 dark:border-surface-700 rounded-xl hover:border-brand-500 hover:text-brand-600 transition-all"
              >
                <Share2 className="w-4 h-4" />
                {copySuccess ? 'Đã sao chép!' : 'Chia sẻ'}
              </button>

              {savedProducts.length > 0 && (
                <button type="button"
                  onClick={() => setShowClearModal(true)}
                  className="flex items-center gap-2 px-6 py-3 text-xs font-black uppercase tracking-widest text-rose-500 hover:text-white border border-rose-200 hover:bg-rose-500 hover:border-rose-500 rounded-xl transition-all duration-300"
                >
                  <Trash2 className="w-4 h-4" />
                  Xóa tất cả
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <AnimatePresence mode="popLayout">
          {displayProducts.length === 0 ? (
            <MotionDiv 
              key="empty"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="bg-white dark:bg-surface-900 rounded-[2.5rem] border border-gray-100 dark:border-surface-800 p-16 lg:p-24 text-center shadow-sm"
            >
              <div className="relative inline-block mb-8">
                <div className="w-32 h-32 bg-gray-50 dark:bg-surface-800 rounded-full flex items-center justify-center mx-auto">
                  <PackageSearch className="w-14 h-14 text-gray-300" />
                </div>
                <div className="absolute -top-2 -right-2 w-10 h-10 bg-white dark:bg-surface-900 rounded-full shadow-lg flex items-center justify-center">
                  <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
                </div>
              </div>
              
              <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-4 tracking-tight">
                {isViewingShared ? 'Danh sách không tìm thấy' : 'Danh sách đang trống'}
              </h2>
              <p className="text-gray-500 dark:text-surface-400 mb-10 max-w-sm mx-auto font-medium leading-relaxed">
                {isViewingShared 
                  ? 'Có vẻ như các sản phẩm trong link chia sẻ này không còn khả dụng hoặc ID không chính xác.' 
                  : 'Bạn chưa lưu sản phẩm nào. Hãy khám phá kho hàng DealWear và chọn cho mình những món đồ ưng ý nhất.'}
              </p>
              
              <Link
                to="/products"
                className="inline-flex items-center gap-3 px-10 py-5 bg-gray-900 text-white text-sm font-black uppercase tracking-widest rounded-2xl hover:bg-brand-600 transition-all shadow-2xl shadow-gray-900/20 active:scale-95"
              >
                <ShoppingBag className="w-5 h-5" />
                Khám phá ngay
              </Link>
            </MotionDiv>
          ) : (
            <MotionDiv 
              key="grid"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 lg:gap-10"
            >
              {displayProducts.map((product, i) => (
                <MotionDiv 
                  key={product.id} 
                  variants={itemVariants}
                  layout
                  exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.2 } }}
                >
                  <ProductCard 
                    product={product} 
                    index={i} 
                    isSavedPage={true} 
                    onRemoveClick={(p) => setProductToRemove(p)}
                  />
                </MotionDiv>
              ))}
            </MotionDiv>
          )}
        </AnimatePresence>

        {/* Suggested Section */}
        {user && suggestions.length > 0 && (
          <div className="mt-24 pt-24 border-t border-gray-100 dark:border-surface-800">
            <div className="flex items-center justify-between mb-10">
              <div className="space-y-1">
                <h3 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight flex items-center gap-3">
                  <Sparkles className="w-6 h-6 text-brand-500" />
                  Gợi ý cho bạn
                </h3>
                <p className="text-sm text-gray-500 dark:text-surface-400 font-medium">Dựa trên những sản phẩm bạn đã lưu gần đây.</p>
              </div>
              <Link to="/products" className="text-sm font-bold text-brand-600 hover:underline flex items-center gap-1">
                Xem tất cả <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 lg:gap-8">
              {suggestions.map((product, i) => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  index={i} 
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Custom Clear Confirmation Modal */}
      <Modal
        isOpen={showClearModal}
        onClose={() => setShowClearModal(false)}
        title="Xác nhận xóa"
      >
        <div className="space-y-6">
          <div className="w-16 h-16 bg-rose-50 dark:bg-rose-900/20 rounded-2xl flex items-center justify-center mx-auto">
            <Trash2 className="w-8 h-8 text-rose-500" />
          </div>
          <div className="text-center">
            <p className="text-gray-900 dark:text-white font-bold">Bạn có chắc muốn xóa tất cả?</p>
            <p className="text-sm text-gray-500 dark:text-surface-400 mt-1">Hành động này không thể hoàn tác. Danh sách yêu thích của bạn sẽ bị làm trống.</p>
          </div>
          <div className="flex gap-3 pt-2">
            <Button 
              variant="outline" 
              className="flex-1 font-bold" 
              onClick={() => setShowClearModal(false)}
            >
              Hủy bỏ
            </Button>
            <Button 
              className="flex-1 bg-rose-500 hover:bg-rose-600 text-white font-bold" 
              onClick={() => {
                clearSavedProducts();
                setShowClearModal(false);
              }}
            >
              Đồng ý xóa
            </Button>
          </div>
        </div>
      </Modal>

      {/* Single Item Removal Modal */}
      <Modal
        isOpen={!!productToRemove}
        onClose={() => setProductToRemove(null)}
        title="Bỏ yêu thích sản phẩm"
      >
        <div className="space-y-6">
          <div className="flex gap-4 p-4 bg-gray-50 dark:bg-surface-800 rounded-2xl border border-gray-100 dark:border-surface-800">
            <img src={productToRemove?.imageUrl} alt="" className="w-16 h-20 object-cover rounded-lg shadow-sm" />
            <div className="space-y-1">
              <p className="text-xs font-black text-brand-600 uppercase tracking-widest">{productToRemove?.category}</p>
              <p className="text-sm font-bold text-gray-900 dark:text-white line-clamp-2 leading-tight">{productToRemove?.name}</p>
              <p className="text-sm font-black text-gray-900 dark:text-white mt-2">{productToRemove?.price?.toLocaleString()} đ</p>
            </div>
          </div>
          <div className="text-center">
            <p className="text-gray-900 dark:text-white font-bold">Xác nhận bỏ lưu sản phẩm này?</p>
            <p className="text-xs text-gray-500 dark:text-surface-400 mt-1">Bạn có thể tìm lại sản phẩm này trong danh mục {productToRemove?.category}.</p>
          </div>
          <div className="flex gap-3">
            <Button 
              variant="outline" 
              className="flex-1 font-bold" 
              onClick={() => setProductToRemove(null)}
            >
              Giữ lại
            </Button>
            <Button 
              className="flex-1 bg-rose-500 hover:bg-rose-600 text-white font-bold" 
              onClick={() => {
                toggleSaveProduct(productToRemove);
                setProductToRemove(null);
              }}
            >
              Xác nhận xóa
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
