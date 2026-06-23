/**
 * ShopDetailPage — Individual partner shop page.
 * Uses Server-Side Pagination for handling thousands of products.
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import { ArrowLeft, Globe, MapPin, Phone, MessageSquare, Tag, Copy, CheckCheck, Search, Sparkles } from 'lucide-react';
import { partnerShopService } from '../../services/partnerShopService';
import { formatCurrency } from '../../utils/formatters';
import { productCategories } from '../../constants/partnerShops';

const PRODUCTS_PER_PAGE = 12;

function ProductCard({ product, shop }) {
  const [hovered, setHovered] = useState(false);
  const [imgErr, setImgErr] = useState(false);
  const [copied, setCopied] = useState(false);
  const discountedPrice = Math.round(product.dealwearPrice * (1 - (shop.discountPercent || 0) / 100));
  const savingsPercent = Math.round(((product.dealwearPrice - discountedPrice) / product.dealwearPrice) * 100);

  const copyCode = (e) => {
    e.preventDefault(); e.stopPropagation();
    navigator.clipboard.writeText(shop.discountCode);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  return (
    <article className="group bg-white dark:bg-surface-900 overflow-hidden transition-all duration-500 hover:-translate-y-1 hover:shadow-xl rounded-xl" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <div className="relative overflow-hidden bg-[#F0EDE8]" style={{ aspectRatio: '3/4' }}>
        {imgErr ? (
          <div className="w-full h-full flex items-center justify-center text-4xl font-black text-gray-200">{product.name[0]}</div>
        ) : (
          <img src={product.imageUrl} alt={product.name} loading="lazy" onError={() => setImgErr(true)} className="w-full h-full object-cover transition-transform duration-700" style={{ transform: hovered ? 'scale(1.06)' : 'scale(1)' }} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent transition-opacity" style={{ opacity: hovered ? 1 : 0 }} />
        {savingsPercent > 0 && <span className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-rose-500 text-white text-[9px] font-black tracking-wider rounded-full">-{savingsPercent}%</span>}
        {/* Contact CTA */}
        <div className="absolute bottom-0 left-0 right-0 transition-all duration-300" style={{ opacity: hovered ? 1 : 0, transform: hovered ? 'translateY(0)' : 'translateY(8px)' }}>
          <div className="flex">
            {shop.contactZalo && <a href={shop.contactZalo} target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-blue-600/90 backdrop-blur-sm text-white text-[9px] font-black uppercase tracking-[0.1em] hover:bg-blue-700 transition-colors" onClick={e => e.stopPropagation()}><MessageSquare className="w-3 h-3" />Zalo</a>}
            {shop.contactMessenger && <a href={shop.contactMessenger} target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-purple-600/90 backdrop-blur-sm text-white text-[9px] font-black uppercase tracking-[0.1em] hover:bg-purple-700 transition-colors" onClick={e => e.stopPropagation()}><MessageSquare className="w-3 h-3" />Messenger</a>}
          </div>
        </div>
      </div>
      <div className="p-4">
        <p className="text-[8px] font-black uppercase tracking-[0.15em] text-gray-400 mb-1">{product.category}</p>
        <h3 className="text-[11px] font-bold text-gray-900 dark:text-white uppercase tracking-wide leading-tight line-clamp-2 mb-2 group-hover:text-gray-600 transition-colors">{product.name}</h3>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="text-sm font-black text-gray-900 dark:text-white">{formatCurrency(discountedPrice)}</span>
            {discountedPrice < product.dealwearPrice && <span className="text-[10px] text-gray-400 line-through">{formatCurrency(product.dealwearPrice)}</span>}
          </div>
          {shop.discountCode && (
            <button onClick={copyCode} className="flex items-center gap-1.5 px-2 py-1 bg-emerald-50 border border-emerald-200 rounded-md text-[9px] font-bold text-emerald-700 hover:bg-emerald-100 transition-colors w-fit">
              {copied ? <><CheckCheck className="w-3 h-3" />Đã copy!</> : <><Tag className="w-3 h-3" />Mã: {shop.discountCode}<Copy className="w-2.5 h-2.5 ml-1 text-emerald-400" /></>}
            </button>
          )}
        </div>
        {product.sizes && typeof product.sizes === 'string' && product.sizes.length > 0 && (
          <div className="flex items-center gap-1 mt-2 flex-wrap">
            {JSON.parse(product.sizes).map(s => <span key={s} className="px-1.5 py-0.5 text-[8px] font-bold text-gray-500 dark:text-surface-400 bg-gray-100 dark:bg-surface-700 rounded">{s}</span>)}
          </div>
        )}
        
        {/* Fake AI Recommendation Badge based on metadata */}
        {product.seo_tags && (
          <div className="mt-3 flex items-center gap-1.5 text-[10px] text-brand-600 font-semibold bg-brand-50 px-2 py-1 rounded w-fit">
            <Sparkles className="w-3 h-3" />
            <span>AI Suggested</span>
          </div>
        )}
      </div>
    </article>
  );
}

ProductCard.propTypes = {
  product: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string.isRequired,
    imageUrl: PropTypes.string,
    dealwearPrice: PropTypes.number.isRequired,
    category: PropTypes.string,
    sizes: PropTypes.string,
    seo_tags: PropTypes.oneOfType([PropTypes.string, PropTypes.array]),
  }).isRequired,
  shop: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string,
    discountPercent: PropTypes.number,
    discountCode: PropTypes.string,
    contactZalo: PropTypes.string,
    contactMessenger: PropTypes.string,
  }).isRequired,
};

export default function ShopDetailPage() {
  const { slug } = useParams();
  
  const [shop, setShop] = useState(null);
  const [loadingShop, setLoadingShop] = useState(true);
  const [shopError, setShopError] = useState(false);
  
  const [products, setProducts] = useState([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(false);

  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Tất cả');
  
  const [imgError, setImgError] = useState(false);
  const [copied, setCopied] = useState(false);

  // Infinite Scroll Observer ref
  const loaderRef = useRef(null);

  // Debounce search string
  const [debouncedSearch, setDebouncedSearch] = useState('');
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(search), 500);
    return () => clearTimeout(handler);
  }, [search]);

  // Load Shop Profile
  useEffect(() => {
    const loadShop = async () => {
      setLoadingShop(true);
      try {
        const data = await partnerShopService.getShopBySlug(slug);
        setShop(data);
        setShopError(false);
      } catch {
        setShopError(true);
      }
        setLoadingShop(false);
      
    };
    loadShop();
  }, [slug]);

  // Load Products (Paginated)
  const fetchProducts = useCallback(async (isReset = false) => {
    if (!shop) return;
    setLoadingProducts(true);
    try {
      const currentPage = isReset ? 0 : page;
      const params = {
        size: PRODUCTS_PER_PAGE,
        page: currentPage,
        status: 'active'
      };
      if (debouncedSearch) params.keyword = debouncedSearch;
      if (activeCategory !== 'Tất cả') params.category = activeCategory;

      const res = await partnerShopService.searchShopProducts(shop.id, params);
      
      setProducts(prev => isReset ? res.content : [...prev, ...res.content]);
      setTotalProducts(res.totalElements);
      setHasMore(!res.last);
      
      if (isReset) setPage(1);
      else setPage(prev => prev + 1);
    } catch (err) {
      console.error('Lỗi khi tải sản phẩm:', err);
    }
      setLoadingProducts(false);
    
  }, [shop, page, debouncedSearch, activeCategory]);

  // Initial products load and filter changes
  useEffect(() => {
    let timer;
    if (shop) {
      timer = setTimeout(() => fetchProducts(true), 0);
    }
    return () => timer && clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shop, debouncedSearch, activeCategory]); // Trigger reset when filters change

  // Intersection Observer for Infinite Scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingProducts) {
          fetchProducts(false);
        }
      },
      { threshold: 0.1 }
    );
    if (loaderRef.current) {
      observer.observe(loaderRef.current);
    }
    return () => observer.disconnect();
  }, [hasMore, loadingProducts, fetchProducts]);

  const copyCode = () => {
    if (!shop?.discountCode) return;
    navigator.clipboard.writeText(shop.discountCode);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  if (loadingShop) {
    return (
      <div className="min-h-screen bg-white dark:bg-surface-900 pt-[72px] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-gray-200 dark:border-surface-700 border-t-gray-900 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (shopError || !shop) {
    return (
      <div className="min-h-screen bg-white dark:bg-surface-900 pt-[72px] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight mb-2">Cửa hàng không tồn tại</h2>
          <Link to="/shops" className="inline-flex items-center gap-2 mt-6 px-6 py-3 bg-gray-900 text-white text-[10px] font-black uppercase tracking-[0.15em] hover:bg-gray-700 transition-colors"><ArrowLeft className="w-3.5 h-3.5" />Về danh sách shop</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-surface-900">
      {/* Hero */}
      <div className="relative w-full" style={{ height: '60vh', minHeight: 400 }}>
        {imgError ? <div className="absolute inset-0 bg-gray-900" /> : (
          <img src={shop.coverImage || shop.logo} alt={shop.name} className="absolute inset-0 w-full h-full object-cover" onError={() => setImgError(true)} />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/20" />
        <div className="absolute top-0 left-0 right-0 pt-[88px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <Link to="/shops" className="inline-flex items-center gap-2 text-white/70 hover:text-white text-[10px] font-black uppercase tracking-[0.15em] transition-colors group">
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />Shops
            </Link>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 px-4 sm:px-6 lg:px-8 pb-10 lg:pb-14">
          <div className="max-w-7xl mx-auto">
            <span className="inline-block px-3 py-1 text-[9px] font-black uppercase tracking-[0.2em] rounded-full mb-4 text-white bg-white/20 backdrop-blur-sm">{shop.category}</span>
            <h1 className="text-5xl sm:text-6xl lg:text-[7rem] font-black text-white uppercase tracking-tighter leading-none mb-3">{shop.name}</h1>
            <p className="text-white/60 text-sm italic max-w-2xl mb-3">{shop.description}</p>
            {shop.discountCode && (
              <button onClick={copyCode} className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/20 backdrop-blur-sm border border-emerald-400/30 rounded-full text-emerald-300 text-xs font-bold hover:bg-emerald-500/30 transition-all">
                <Tag className="w-3.5 h-3.5" />{copied ? 'Đã copy mã!' : `Mã giảm giá: ${shop.discountCode} (-${shop.discountPercent}%)`}{!copied && <Copy className="w-3 h-3" />}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Meta Bar */}
      <div className="border-b border-gray-100 dark:border-surface-800 bg-white dark:bg-surface-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-wrap items-center gap-5 text-[10px]">
            {shop.address && <div className="flex items-center gap-1.5 text-gray-500 dark:text-surface-400"><MapPin className="w-3.5 h-3.5" /><span className="font-black uppercase tracking-[0.15em]">{shop.address}</span></div>}
            {shop.website && <a href={shop.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-gray-500 dark:text-surface-400 hover:text-brand-600 transition-colors"><Globe className="w-3.5 h-3.5" /><span className="font-black uppercase tracking-[0.15em]">Website</span></a>}
            {shop.contactPhone && <a href={`tel:${shop.contactPhone}`} className="flex items-center gap-1.5 text-gray-500 dark:text-surface-400 hover:text-brand-600 transition-colors"><Phone className="w-3.5 h-3.5" /><span className="font-black uppercase tracking-[0.15em]">{shop.contactPhone}</span></a>}
            {shop.contactZalo && <a href={shop.contactZalo} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-blue-500 hover:text-blue-600 transition-colors"><MessageSquare className="w-3.5 h-3.5" /><span className="font-black uppercase tracking-[0.15em]">Zalo</span></a>}
            {shop.contactMessenger && <a href={shop.contactMessenger} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-purple-500 hover:text-purple-600 transition-colors"><MessageSquare className="w-3.5 h-3.5" /><span className="font-black uppercase tracking-[0.15em]">Messenger</span></a>}
          </div>
        </div>
      </div>

      {/* Products Section */}
      <section className="bg-[#F5F1EC] py-12 lg:py-16 min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.25em] text-gray-400 mb-1">{shop.name} × DealWear</p>
              <h2 className="text-2xl lg:text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">Sản phẩm</h2>
            </div>
            {shop.discountCode && (
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-full flex-shrink-0">
                <Tag className="w-3 h-3 text-emerald-600" />
                <span className="text-[10px] font-bold text-emerald-700">Dùng mã <strong>{shop.discountCode}</strong> giảm {shop.discountPercent}%</span>
              </div>
            )}
          </div>

          {/* Search + Category Filter — sticky toolbar */}
          <div className="sticky top-[64px] z-10 bg-[#F5F1EC] pb-4 pt-2 -mt-2 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Tìm kiếm sản phẩm..." className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl bg-white dark:bg-surface-900 border border-gray-200 dark:border-surface-700 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-all" />
              </div>
            </div>
            {/* Category pills */}
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
              {productCategories.map(cat => (
                <button key={cat} onClick={() => setActiveCategory(cat)} className={`flex-shrink-0 px-4 py-2 text-[10px] font-black uppercase tracking-[0.1em] rounded-full transition-all duration-200 ${activeCategory === cat ? 'bg-gray-900 text-white shadow-lg' : 'bg-white dark:bg-surface-900 text-gray-500 dark:text-surface-400 border border-gray-200 dark:border-surface-700 hover:border-gray-300 hover:text-gray-700'}`}>
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Results count */}
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-6">
            Có {totalProducts} sản phẩm
          </p>

          {/* Product Grid */}
          {products.length === 0 && !loadingProducts ? (
            <div className="py-16 text-center">
              <p className="text-4xl mb-3">🔍</p>
              <p className="text-sm font-semibold text-gray-500 dark:text-surface-400">Không tìm thấy sản phẩm phù hợp</p>
              <button onClick={() => { setSearch(''); setActiveCategory('Tất cả'); }} className="mt-4 text-xs font-bold text-brand-600 hover:text-brand-700 underline">Xóa bộ lọc</button>
            </div>
          ) : (
            <>
              {/* CSS Masonry Layout */}
              <div className="columns-2 sm:columns-3 lg:columns-4 gap-4 lg:gap-6 space-y-4 lg:space-y-6">
                {products.map(product => (
                  <div key={product.id} className="break-inside-avoid">
                    <ProductCard product={product} shop={shop} />
                  </div>
                ))}
              </div>

              {/* Infinite Scroll Loader */}
              <div ref={loaderRef} className="mt-10 text-center py-4">
                {hasMore && (
                  <div className="inline-flex items-center gap-2 px-8 py-3.5 bg-gray-900 text-white text-[10px] font-black uppercase tracking-[0.15em] rounded-full opacity-80">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Đang tải thêm...
                  </div>
                )}
              </div>
              
              {loadingProducts && products.length === 0 && (
                <div className="py-20 flex justify-center">
                  <div className="w-8 h-8 border-2 border-gray-400 border-t-gray-900 rounded-full animate-spin"></div>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
