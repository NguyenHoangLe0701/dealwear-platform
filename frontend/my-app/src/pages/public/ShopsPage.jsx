/**
 * ShopsPage — Public partner shops directory.
 * Uses REST API for server-side search and filtering.
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { Search, ArrowUpRight, MessageSquare, Tag, Copy, CheckCheck, ArrowRight, Store } from 'lucide-react';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';

function getSecondaryProductImage(product, primaryImage) {
  if (!product.gallery) return null;
  try {
    const galleryArr = typeof product.gallery === 'string'
      ? JSON.parse(product.gallery)
      : product.gallery;
    if (Array.isArray(galleryArr) && galleryArr.length > 0) {
      return galleryArr.find(img => img && img !== primaryImage) || galleryArr[1] || null;
    }
  } catch {
    return null;
  }
  return null;
}


import AristideGallery from '../../components/public/AristideGallery';
import ShopsHero from '../../components/public/ShopsHero';
import PageIntro from '../../components/public/PageIntro';
import { useTheme } from '../../store/ThemeContext';
import { partnerShopService } from '../../services/partnerShopService';
import { formatCurrency } from '../../utils/formatters';
import auagptImg from '../../image/auagpt.jpg';


function parseGalleryImages(product) {
  if (!product) return [];
  let galleryArr = [];
  try {
    if (typeof product.gallery === 'string') {
      galleryArr = JSON.parse(product.gallery || '[]');
    } else if (Array.isArray(product.gallery)) {
      galleryArr = product.gallery;
    }
  } catch { galleryArr = []; }
  return [product.imageUrl, ...galleryArr].filter(Boolean);
}

function VlogCardImage({ product, displayImg, hovered, isDark, shopName }) {
  const fallbackBg = isDark ? '#1a1a1f' : '#f0ede8';
  const fallbackColor = isDark ? '#444' : '#ccc';
  const imgScale = hovered ? 'scale(1.06)' : 'scale(1)';
  const overlayOpacity = hovered ? 1 : 0;
  const initialChar = product.name ? product.name[0] : 'V';

  return (
    <div className="relative overflow-hidden" style={{ aspectRatio: '4/5', borderRadius: '4px' }}>
      {displayImg ? (
        <img
          src={displayImg}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700"
          style={{ transform: imgScale }}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center" style={{ background: fallbackBg }}>
          <span className="text-4xl font-black" style={{ color: fallbackColor }}>{initialChar}</span>
        </div>
      )}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.55) 0%, transparent 60%)', opacity: overlayOpacity }}
      />
      {Boolean(shopName) && (
        <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-1 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-300">
          <span className="text-[9px] font-black uppercase tracking-[0.25em] text-white/80">@{shopName.toLowerCase().replace(/\s+/g, '_')}</span>
        </div>
      )}
    </div>
  );
}

VlogCardImage.propTypes = {
  product: PropTypes.object.isRequired,
  displayImg: PropTypes.string,
  hovered: PropTypes.bool.isRequired,
  isDark: PropTypes.bool.isRequired,
  shopName: PropTypes.string,
};

/* ── Vlog Card for Social Partner Section ── */
function VlogCard({ product, isDark }) {
  const [hovered, setHovered] = useState(false);
  const shopName = product._shopName || '';
  const images = parseGalleryImages(product);
  const displayImg = (hovered && images[1]) ? images[1] : images[0];

  const titleColor = isDark ? '#e5e5e5' : '#1a1a1f';
  const descColor = isDark ? '#666' : '#999';
  const titleOpacity = hovered ? 1 : 0.75;

  return (
    <Link
      to={`/jdm-prints/${product.id}`}
      className="group flex flex-col gap-3 cursor-pointer"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <VlogCardImage product={product} displayImg={displayImg} hovered={hovered} isDark={isDark} shopName={shopName} />

      <div>
        <p
          className="text-[13px] font-semibold line-clamp-2 leading-snug transition-opacity duration-300"
          style={{ color: titleColor, opacity: titleOpacity }}
        >
          {product.name}
        </p>
        {product.description && (
          <p className="text-[11px] mt-0.5 line-clamp-1" style={{ color: descColor }}>
            {product.description}
          </p>
        )}
      </div>
    </Link>
  );
}

VlogCard.propTypes = {
  product: PropTypes.object.isRequired,
  isDark: PropTypes.bool.isRequired,
};

/* ── Trending Prints Section ── */
function TrendingPrints({ isDark, textPrimary, vlogs = [], featuredShopName = '@dealwear_partners' }) {
  if (!vlogs || vlogs.length === 0) return null;

  return (
    <section className="py-20 bg-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div className="max-w-xl">
            <p className="text-[10px] font-black uppercase tracking-[0.4em] mb-4" style={{ color: 'var(--color-brand-400)' }}>Social Partner</p>
            <h2 className="text-4xl lg:text-6xl font-black uppercase tracking-tighter leading-none" style={{ color: textPrimary }}>
              {featuredShopName}
            </h2>
          </div>
          <Link to="/shops" className="text-[10px] font-black uppercase tracking-[0.2em] pb-2 border-b-2 border-current transition-opacity hover:opacity-50" style={{ color: textPrimary }}>
            View All Collection
          </Link>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10 lg:gap-x-10 lg:gap-y-14">
          {vlogs.map((vlog) => (
            <VlogCard key={vlog.id} product={vlog} isDark={isDark} />
          ))}
        </div>
      </div>
    </section>
  );
}

TrendingPrints.propTypes = {
  isDark: PropTypes.bool.isRequired,
  textPrimary: PropTypes.string.isRequired,
  vlogs: PropTypes.arrayOf(PropTypes.object),
  featuredShopName: PropTypes.string,
};

/* ── Product Card ── */
function ProductCard({ product, shop }) {
  const [hovered, setHovered] = useState(false);
  const [imgErr, setImgErr] = useState(false);
  const [copied, setCopied] = useState(false);
  const discountedPrice = Math.round(product.dealwearPrice * (1 - (shop.discountPercent || 0) / 100));
  const savingsPercent = Math.round(((product.dealwearPrice - discountedPrice) / product.dealwearPrice) * 100);

  const primaryImage = product.imageUrl || product.image || 'https://placehold.co/400x600?text=No+Image';
  const secondaryImage = getSecondaryProductImage(product, primaryImage);

  const copyCode = (e) => {
    e.preventDefault(); e.stopPropagation();
    navigator.clipboard.writeText(shop.discountCode);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  let primaryImgClass = 'scale-100 opacity-100';
  if (hovered) {
    primaryImgClass = secondaryImage ? 'scale-105 opacity-0' : 'scale-108 opacity-100';
  }

  const parsedSizes = (() => {
    if (!product.sizes) return [];
    try {
      const parsed = typeof product.sizes === 'string' ? JSON.parse(product.sizes) : product.sizes;
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  })();

  return (
    <Link to={`/jdm-prints/${product.id}`} className="block group h-full">
      <article className="bg-white dark:bg-surface-900 overflow-hidden transition duration-500 hover:shadow-xl border border-gray-100 dark:border-surface-800/60 rounded-xl flex flex-col h-full" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
        <div className="relative overflow-hidden bg-[#F0EDE8] shrink-0" style={{ aspectRatio: '1/1' }}>
          {imgErr ? (
            <div className="w-full h-full flex items-center justify-center text-4xl font-black text-gray-200">{product.name?.[0] || 'P'}</div>
          ) : (
            <>
              <img 
                src={primaryImage} 
                alt={product.name} 
                loading="lazy" 
                onError={() => setImgErr(true)} 
                className={`w-full h-full object-cover transition-all duration-700 ease-out ${primaryImgClass}`} 
              />
              {secondaryImage && (
                <img 
                  src={secondaryImage} 
                  alt={`${product.name} góc 2`} 
                  loading="lazy" 
                  className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
                    hovered ? 'scale-108 opacity-100' : 'scale-100 opacity-0'
                  }`} 
                />
              )}
            </>
          )}
          <div className="absolute inset-0 bg-linear-to-t from-black/30 via-transparent to-transparent transition-opacity" style={{ opacity: hovered ? 1 : 0 }} />
          {savingsPercent > 0 && <span className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-rose-500 text-white text-[9px] font-black tracking-wider rounded-full">-{savingsPercent}%</span>}
          {/* Contact CTA */}
          <div className="absolute bottom-0 left-0 right-0 transition duration-300" style={{ opacity: hovered ? 1 : 0, transform: hovered ? 'translateY(0)' : 'translateY(8px)' }}>
            <div className="flex">
              {shop.contactZalo && <a href={shop.contactZalo} target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-blue-600/90 backdrop-blur-sm text-white text-[9px] font-black uppercase tracking-[0.15em] hover:bg-blue-700 transition-colors" onClick={e => e.stopPropagation()}><MessageSquare className="w-3 h-3" />Zalo</a>}
              {shop.contactMessenger && <a href={shop.contactMessenger} target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-purple-600/90 backdrop-blur-sm text-white text-[9px] font-black uppercase tracking-[0.15em] hover:bg-purple-700 transition-colors" onClick={e => e.stopPropagation()}><MessageSquare className="w-3 h-3" />Messenger</a>}
            </div>
          </div>
        </div>
        <div className="p-3.5 flex-1 flex flex-col justify-between">
          <div>
            <p className="text-[8px] font-black uppercase tracking-[0.15em] text-gray-400 mb-1">{product.category}</p>
            <h3 className="text-[11px] font-bold text-gray-900 dark:text-white uppercase tracking-wide leading-tight line-clamp-2 mb-2 min-h-[2rem] flex items-center group-hover:text-brand-500 transition-colors">{product.name}</h3>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-black text-gray-900 dark:text-white">{formatCurrency(discountedPrice)}</span>
                {discountedPrice < product.dealwearPrice && <span className="text-[9.5px] text-gray-400 line-through">{formatCurrency(product.dealwearPrice)}</span>}
              </div>
              {shop.discountCode && (
                <button type="button" onClick={copyCode} className="flex items-center gap-1 px-2 py-1 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/30 rounded-md text-[8.5px] font-bold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 transition-colors w-fit">
                  {copied ? <><CheckCheck className="w-2.5 h-2.5" />Đã copy!</> : <><Tag className="w-2.5 h-2.5" />Mã: {shop.discountCode}<Copy className="w-2 h-2 ml-1 text-emerald-400" /></>}
                </button>
              )}
            </div>
          </div>
          {parsedSizes.length > 0 ? (
            <div className="flex items-center gap-1 mt-2.5 pt-2 border-t border-gray-100 dark:border-surface-800/60 flex-wrap min-h-[22px]">
              {parsedSizes.map(s => (
                <span key={s} className="px-1.5 py-0.5 text-[8px] font-bold text-gray-500 dark:text-surface-400 bg-gray-100 dark:bg-surface-700 rounded">{s}</span>
              ))}
            </div>
          ) : (
            <div className="min-h-[22px]" />
          )}
        </div>
      </article>
    </Link>
  );
}

ProductCard.propTypes = {
  product: PropTypes.object.isRequired,
  shop: PropTypes.object.isRequired,
};

/* ── Shop Row ── */
function ShopRow({ shop }) {
  const [logoErr, setLogoErr] = useState(false);

  // Filter approved/active products and limit to displayLimit (default 8)
  const approvedProducts = (shop.products || [])
    .filter(p => p.status && (p.status.toUpperCase() === 'APPROVED' || p.status.toUpperCase() === 'ACTIVE'))
    .slice(0, shop.displayLimit || 8);

  let resolvedLogo = shop.logo || shop.coverImage;
  if (shop.logo?.includes('auagpt') || shop.logo?.startsWith('/src/image/') || shop.slug === 'aphiau-garments') {
    resolvedLogo = auagptImg;
  }

  return (
    <div className="mb-20 pb-12 border-b border-gray-100 dark:border-surface-800/60 last:border-b-0 last:pb-0">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-xl overflow-hidden bg-gray-100 dark:bg-surface-800 flex items-center justify-center shrink-0 border border-gray-200/50 dark:border-surface-700/50">
            {logoErr || !resolvedLogo ? (
              <Store className="w-6 h-6 text-gray-400" />
            ) : (
              <img 
                loading="lazy" 
                src={resolvedLogo} 
                alt={shop.name} 
                className="w-full h-full object-cover" 
                onError={() => setLogoErr(true)} 
              />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-gray-900 dark:text-white leading-none">
                {shop.name}
              </h3>
              {shop.featured && (
                <span className="px-2 py-0.5 bg-brand-500 text-white text-[8px] font-black uppercase tracking-wider rounded">
                  Featured
                </span>
              )}
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-500 mt-1.5">{shop.category}</p>
          </div>
        </div>

        <Link 
          to={`/shops/${shop.slug}`} 
          className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-gray-900 dark:text-white hover:text-brand-500 dark:hover:text-brand-400 transition-colors border border-gray-200 dark:border-surface-700 hover:border-brand-500 dark:hover:border-brand-500 rounded-full px-5 py-2.5 w-fit"
        >
          Xem tất cả <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Product Grid */}
      {approvedProducts.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {approvedProducts.map(product => (
            <ProductCard key={product.id} product={product} shop={shop} />
          ))}
        </div>
      ) : (
        <div className="py-8 text-center bg-gray-50/50 dark:bg-surface-800/20 rounded-2xl border border-dashed border-gray-200 dark:border-surface-800">
          <p className="text-xs text-gray-400 italic">Cửa hàng chưa có sản phẩm nào được hiển thị công khai.</p>
        </div>
      )}
    </div>
  );
}


ShopRow.propTypes = {
  shop: PropTypes.object.isRequired,
};

/* ── Shop Grid (Redesigned) ── */
function ShopGrid({ shops = [], loading, hasMore, loadMore, totalElements, textMuted, textPrimary }) {
  if ((!shops || shops.length === 0) && !loading) {
    return (
      <div className="py-24 text-center">
        <p className="text-4xl mb-4">🔍</p>
        <p className="text-sm font-semibold uppercase tracking-wider" style={{ color: textMuted }}>Không tìm thấy cửa hàng</p>
      </div>
    );
  }

  return (
    <>
      <div className="mb-16">
        <div className="flex items-center gap-4 mb-4">
          <div className="h-px flex-1 opacity-10" style={{ background: textPrimary }} />
          <p className="text-[10px] font-black uppercase tracking-[0.4em]" style={{ color: 'var(--color-brand-400)' }}>Social Partner</p>
          <div className="h-px flex-1 opacity-10" style={{ background: textPrimary }} />
        </div>
        <h2 className="text-5xl lg:text-7xl font-black uppercase tracking-tighter text-center mb-12" style={{ color: textPrimary }}>
          Our Social Partners
        </h2>
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-black uppercase tracking-[0.3em]" style={{ color: textMuted }}>{totalElements} PARTNER SHOPS</p>
          <p className="text-[10px] font-black uppercase tracking-[0.3em]" style={{ color: textMuted }}>CURATED SELECTION</p>
        </div>
      </div>
      
      <div className="space-y-20">
        {shops?.map((shop) => (
          <ShopRow key={shop.id} shop={shop} />
        ))}
      </div>
      
      {hasMore && (
        <div className="mt-24 text-center">
          <button type="button" onClick={loadMore} disabled={loading} className="px-12 py-4 bg-black text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-full hover:scale-105 transition-transform disabled:opacity-50">
            {loading ? 'LOADING...' : 'EXPLORE MORE SHOPS'}
          </button>
        </div>
      )}
    </>
  );
}

ShopGrid.propTypes = {
  shops: PropTypes.array.isRequired,
  loading: PropTypes.bool.isRequired,
  hasMore: PropTypes.bool.isRequired,
  loadMore: PropTypes.func.isRequired,
  totalElements: PropTypes.number.isRequired,
  textMuted: PropTypes.string.isRequired,
  textPrimary: PropTypes.string.isRequired,
};

/* ── Shop Filters ── */
function ShopFilters({ search, setSearch, isDark, textPrimary, textMuted, borderColor, bgSurface }) {
  return (
    <div className="sticky top-[64px] z-20 transition-all duration-300 shadow-sm" style={{ background: bgSurface, borderBottom: `1px solid ${borderColor}` }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 py-5">
          <div className="flex items-center gap-3">
            <span className="w-1.5 h-6 bg-brand-500 rounded-full inline-block"></span>
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.25em] leading-none mb-1" style={{ color: textMuted }}>Cửa hàng & Đối tác</p>
              <h1 className="text-2xl lg:text-3xl font-black uppercase tracking-tight leading-none" style={{ color: textPrimary }}>Thương Hiệu</h1>
            </div>
          </div>
          <div className="relative flex-1 sm:flex-initial sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors" style={{ color: textMuted }} />
            <input 
              type="text" 
              aria-label="Tìm cửa hàng hoặc thương hiệu" 
              placeholder="Tìm thương hiệu, cửa hàng..." 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              className="w-full pl-10 pr-4 py-2 text-[11px] font-semibold rounded-full transition outline-none shadow-inner focus:ring-1 focus:ring-brand-500" 
              style={{ background: isDark ? '#1a1a1d' : '#fff', border: `1px solid ${borderColor}`, color: textPrimary }} 
            />
          </div>
        </div>
      </div>
    </div>
  );
}

ShopFilters.propTypes = {
  search: PropTypes.string.isRequired,
  setSearch: PropTypes.func.isRequired,
  isDark: PropTypes.bool.isRequired,
  textPrimary: PropTypes.string.isRequired,
  textMuted: PropTypes.string.isRequired,
  borderColor: PropTypes.string.isRequired,
  bgSurface: PropTypes.string.isRequired,
};

/* ── Bottom CTA ── */
function BottomCTA() {
  const [isTransitioning, setIsTransitioning] = useState(false);
  const navigate = useNavigate();

  const handleContactClick = (e) => {
    e.preventDefault();
    setIsTransitioning(true);
    setTimeout(() => {
      navigate('/contact');
    }, 2500);
  };

  return (
    <>
      {/* Lottie Transition Overlay */}
      {isTransitioning && (
        <div className="fixed inset-0 z-[99999] bg-white/95 dark:bg-surface-950/95 backdrop-blur-md flex flex-col items-center justify-center animate-fade-in select-none">
          <div className="w-72 h-72 sm:w-96 sm:h-96">
            <DotLottieReact
              src="https://lottie.host/e855f614-bb23-4d79-8f98-f255809a6a31/l0cdKBqcBX.lottie"
              loop
              autoplay
            />
          </div>
          <p className="mt-3 text-base sm:text-lg font-black uppercase tracking-tight text-gray-900 dark:text-white">
            Chúng ta có thể hợp tác với nhau không?
          </p>
          <p className="mt-1.5 text-xs font-bold uppercase tracking-[0.2em] text-brand-600 dark:text-brand-400">
            Đang mở trang liên hệ & kết nối đối tác...
          </p>
        </div>
      )}

      <section className="py-16 lg:py-20 px-4 border-t border-gray-200 dark:border-surface-800 bg-white dark:bg-surface-950">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-brand-500 dark:text-brand-400 mb-4">
            Đối tác cửa hàng
          </p>
          <h2 className="text-3xl lg:text-4xl font-black uppercase tracking-tighter mb-4 text-gray-900 dark:text-white">
            Muốn hợp tác với DealWear?
          </h2>
          <p className="text-sm leading-relaxed mb-8 max-w-md mx-auto text-gray-500 dark:text-surface-400">
            Chúng tôi tìm kiếm các cửa hàng chất lượng để mang đến những deal tốt nhất cho cộng đồng mua sắm.
          </p>
          <button
            type="button"
            onClick={handleContactClick}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gray-900 hover:bg-gray-800 dark:bg-brand-500 dark:hover:bg-brand-600 text-white font-bold text-xs uppercase tracking-widest transition-all duration-200 group cursor-pointer"
          >
            Liên hệ hợp tác
            <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </div>
      </section>
    </>
  );
}

/* ── Main Page ── */
export default function ShopsPage() {
  const { themeMode, brandColor } = useTheme();
  const isDark = themeMode === 'dark';

  const [shops, setShops] = useState([]);
  const [totalElements, setTotalElements] = useState(0);
  const pageRef = useRef(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [search, setSearch] = useState('');
  const [introVisible, setIntroVisible] = useState(true);

  // Debounce search string
  const [debouncedSearch, setDebouncedSearch] = useState('');
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(search), 500);
    return () => clearTimeout(handler);
  }, [search]);

  // Fetch shops from API
  const fetchShops = useCallback(async (isReset = false) => {
    setLoading(true);
    try {
      const currentPage = isReset ? 0 : pageRef.current;
      const params = {
        size: 12,
        page: currentPage,
        status: 'ACTIVE' // Backend enforces this for public — kept for cache key clarity
      };
      if (debouncedSearch) params.keyword = debouncedSearch;

      const res = await partnerShopService.searchShops(params);
      
      setShops(prev => isReset ? res.content : [...prev, ...res.content]);
      setTotalElements(res.totalElements);
      setHasMore(!res.last);
      if (isReset) pageRef.current = 1;
      else pageRef.current += 1;
    } catch (err) {
      console.error('Lỗi khi tải danh sách cửa hàng:', err);
    }
      setLoading(false);
    
  }, [debouncedSearch]);

  // Initial load and filter changes
  useEffect(() => {
    const timer = setTimeout(() => fetchShops(true), 0);
    return () => clearTimeout(timer);
  }, [fetchShops]); // Trigger reset when filters change

  const loadMore = () => {
    if (!loading && hasMore) {
      fetchShops(false);
    }
  };

  const bg = isDark ? '#0a0a0c' : '#f5f5f3';
  const heroBg = isDark ? '#0a0a0c' : 'linear-gradient(160deg, #efefed 0%, #f8f8f6 40%, #f0eeec 100%)';
  const bgSurface = isDark ? '#111113' : '#f0f0ee';
  const textPrimary = isDark ? '#fff' : '#0d0d0d';
  const textMuted = isDark ? '#666' : '#6b7280';
  const borderColor = isDark ? '#222' : '#e2e0dd';

  return (
    <div className="min-h-dvh" style={{ background: bg }}>
      {introVisible && <PageIntro onComplete={() => setIntroVisible(false)} />}

      <div 
        className="w-full flex flex-col pt-[50px] transition-colors duration-300" 
        style={{ 
          background: heroBg,
          color: textPrimary,
          '--hero-bg': isDark ? '#0a0a0c' : '#f5f5f3',
          '--hero-color': textPrimary,
          '--hero-mono': isDark ? 'rgba(255, 255, 255, 0.85)' : 'rgba(13, 13, 13, 0.9)',
          '--hero-muted': isDark ? 'rgba(255, 255, 255, 0.45)' : 'rgba(13, 13, 13, 0.5)',
          '--hero-svg': isDark ? '#e4e4e4' : '#0d0d0d',
          '--hero-logo-filter': isDark ? 'none' : 'drop-shadow(0 4px 24px rgba(0,0,0,0.18))'
        }}
      >
        <ShopsHero />
      </div>


      <div 
        className="w-full h-[70vh] flex flex-col transition-colors duration-300" 
        style={{ background: isDark ? '#0a0a0c' : '#ededeb' }}
      >
        <AristideGallery />
      </div>

      {/* Header + Filters */}
      <ShopFilters 
        search={search}
        setSearch={setSearch}
        isDark={isDark}
        textPrimary={textPrimary}
        textMuted={textMuted}
        borderColor={borderColor}
        bgSurface={bgSurface}
      />

      {/* Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        <ShopGrid 
          shops={shops} 
          loading={loading} 
          hasMore={hasMore} 
          loadMore={loadMore} 
          totalElements={totalElements} 
          textMuted={textMuted} 
          isDark={isDark} 
          textPrimary={textPrimary}
        />
      </div>

      <TrendingPrints 
        isDark={isDark} 
        textPrimary={textPrimary} 
        vlogs={(() => {
          // Collect all VLOG-category products from all shops, tag with shop name
          const allVlogs = [];
          if (Array.isArray(shops)) {
            for (const shop of shops) {
              if (Array.isArray(shop.products)) {
                for (const p of shop.products) {
                  if ((p.category || '').toUpperCase() === 'VLOG') {
                    allVlogs.push({ ...p, _shopName: shop.name });
                  }
                }
              }
            }
          }
          return allVlogs.slice(0, 8);
        })()}
        featuredShopName={(() => {
          // Show the first shop that has vlog content
          if (!Array.isArray(shops)) return '@dealwear_partners';
          const shopWithVlog = shops.find(s =>
            Array.isArray(s.products) && s.products.some(p => (p.category || '').toUpperCase() === 'VLOG')
          );
          return shopWithVlog
            ? `@${shopWithVlog.name.toUpperCase().replace(/\s+/g, '_')}`
            : '@dealwear_partners';
        })()}
      />

      {/* Bottom CTA */}
      <BottomCTA 
        isDark={isDark}
        brandColor={brandColor}
        borderColor={borderColor}
        textPrimary={textPrimary}
        textMuted={textMuted}
      />
    </div>
  );
}
