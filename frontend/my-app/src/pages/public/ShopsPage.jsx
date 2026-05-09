/**
 * ShopsPage — Public partner shops directory.
 * Uses REST API for server-side search and filtering.
 */
import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import { ArrowRight, Search, ExternalLink, Tag } from 'lucide-react';
import { shopCategories } from '../../constants/partnerShops';
import AristideGallery from '../../components/public/AristideGallery';
import PageIntro from '../../components/public/PageIntro';
import { useTheme } from '../../store/ThemeContext';
import { partnerShopService } from '../../services/partnerShopService';

/* ── Shop Card ── */
function ShopCard({ shop, isDark }) {
  const [imgError, setImgError] = useState(false);
  const [hovered, setHovered] = useState(false);
  
  // Group theme variables to eliminate multiple inline ternary operators
  const theme = isDark ? {
    cardBg: '#111',
    cardBorder: '1px solid #2a2a2a',
    titleColor: '#fff',
    catColor: '#666',
    hoverShadow: '0 20px 40px rgba(0,0,0,0.5)',
    coverBg: '#1a1a1a',
    fallbackColor: '#444',
    descColor: '#555'
  } : {
    cardBg: '#fff',
    cardBorder: '1px solid #f0f0f0',
    titleColor: '#111',
    catColor: '#9ca3af',
    hoverShadow: '0 20px 40px rgba(0,0,0,0.1)',
    coverBg: '#F0EDE8',
    fallbackColor: '#ccc',
    descColor: '#6b7280'
  };

  if (hovered) {
    theme.titleColor = 'var(--color-brand-400)';
  }

  // Group hover state variables
  const currentBoxShadow = hovered ? theme.hoverShadow : 'none';
  const imgScale = hovered ? 'scale(1.06)' : 'scale(1)';
  const overlayOpacity = hovered ? 1 : 0.3;
  const arrowOpacity = hovered ? 1 : 0;
  const arrowScale = hovered ? 'scale(1)' : 'scale(0.7)';

  return (
    <Link
      to={`/shops/${shop.slug}`}
      className="group block overflow-hidden transition-all duration-500 hover:-translate-y-1"
      style={{ background: theme.cardBg, border: theme.cardBorder, boxShadow: currentBoxShadow }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Cover */}
      <div className="relative overflow-hidden" style={{ aspectRatio: '16/9', background: theme.coverBg }}>
        {imgError ? (
          <div className="w-full h-full flex items-center justify-center text-5xl font-black tracking-wider" style={{ color: theme.fallbackColor }}>{shop.name[0]}</div>
        ) : (
          <img src={shop.coverImage || shop.logo} alt={shop.name} loading="lazy" onError={() => setImgError(true)} className="w-full h-full object-cover transition-transform duration-700 ease-out" style={{ transform: imgScale }} />
        )}
        <div className="absolute inset-0 transition-opacity duration-500 bg-gradient-to-t from-black/60 to-transparent" style={{ opacity: overlayOpacity }} />
        {shop.featured && (
          <span className="absolute top-3 left-3 px-2.5 py-1 text-white text-[9px] font-black uppercase tracking-[0.15em] rounded-full" style={{ background: 'var(--color-brand-600)' }}>Featured</span>
        )}
        {shop.discountCode && (
          <span className="absolute top-3 right-3 px-2.5 py-1 bg-emerald-500 text-white text-[9px] font-black uppercase tracking-[0.1em] rounded-full flex items-center gap-1">
            <Tag className="w-2.5 h-2.5" />Mã -{shop.discountPercent}%
          </span>
        )}
        <div className="absolute bottom-4 right-4 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300" style={{ background: 'var(--color-brand-500)', opacity: arrowOpacity, transform: arrowScale }}>
          <ArrowRight className="w-4 h-4 text-white" />
        </div>
      </div>
      {/* Info */}
      <div className="px-5 py-4" style={{ borderTop: theme.cardBorder }}>
        <p className="text-[9px] font-black uppercase tracking-[0.2em] mb-1" style={{ color: theme.catColor }}>{shop.category}</p>
        <div className="flex items-center justify-between">
          <h3 className="text-base font-black uppercase tracking-tight transition-colors" style={{ color: theme.titleColor }}>{shop.name}</h3>
          <span className="text-[9px] font-bold uppercase tracking-wider" style={{ color: theme.catColor }}>{shop.productCount || 0} SP</span>
        </div>
        <p className="text-[11px] mt-1.5 line-clamp-1 italic" style={{ color: theme.descColor }}>{shop.description}</p>
      </div>
    </Link>
  );
}

ShopCard.propTypes = {
  shop: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string.isRequired,
    slug: PropTypes.string.isRequired,
    logo: PropTypes.string,
    coverImage: PropTypes.string,
    category: PropTypes.string,
    description: PropTypes.string,
    featured: PropTypes.bool,
    discountCode: PropTypes.string,
    discountPercent: PropTypes.number,
    productCount: PropTypes.number,
  }).isRequired,
  isDark: PropTypes.bool.isRequired,
};

/* ── Shop Grid ── */
function ShopGrid({ shops, loading, hasMore, loadMore, totalElements, textMuted, borderColor, bg, isDark }) {
  if (shops.length === 0 && !loading) {
    return (
      <div className="py-24 text-center">
        <p className="text-4xl mb-4">🔍</p>
        <p className="text-sm font-semibold uppercase tracking-wider" style={{ color: textMuted }}>Không tìm thấy cửa hàng</p>
      </div>
    );
  }

  return (
    <>
      <p className="text-[10px] font-black uppercase tracking-[0.15em] mb-8" style={{ color: textMuted }}>{totalElements} cửa hàng</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-px" style={{ background: borderColor }}>
        {shops.map((shop) => (
          <div key={shop.id} style={{ background: bg }}>
            <ShopCard shop={shop} isDark={isDark} />
          </div>
        ))}
      </div>
      
      {hasMore && (
        <div className="mt-12 text-center">
          <button onClick={loadMore} disabled={loading} className="inline-flex items-center justify-center px-8 py-3 bg-surface-900 dark:bg-white text-white dark:text-black text-[10px] font-black uppercase tracking-[0.2em] rounded-full hover:scale-105 transition-transform disabled:opacity-50">
            {loading ? 'Đang tải...' : 'Xem thêm shop'}
          </button>
        </div>
      )}
      
      {loading && shops.length === 0 && (
        <div className="py-20 flex justify-center">
          <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}
    </>
  );
}

ShopGrid.propTypes = {
  shops: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      name: PropTypes.string.isRequired,
      slug: PropTypes.string.isRequired,
    })
  ).isRequired,
  loading: PropTypes.bool.isRequired,
  hasMore: PropTypes.bool.isRequired,
  loadMore: PropTypes.func.isRequired,
  totalElements: PropTypes.number.isRequired,
  textMuted: PropTypes.string.isRequired,
  borderColor: PropTypes.string.isRequired,
  bg: PropTypes.string.isRequired,
  isDark: PropTypes.bool.isRequired,
};

/* ── Shop Filters ── */
function ShopFilters({ search, setSearch, activeCategory, setActiveCategory, isDark, textPrimary, textMuted, borderColor, bgSurface }) {
  return (
    <div className="sticky top-[64px] z-20" style={{ background: bgSurface, borderBottom: `1px solid ${borderColor}` }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between pt-8 pb-4">
          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.25em] mb-1" style={{ color: textMuted }}>Cửa hàng đối tác</p>
            <h1 className="text-3xl lg:text-4xl font-black uppercase tracking-tighter" style={{ color: textPrimary }}>Shops</h1>
          </div>
          <div className="relative hidden sm:block">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: textMuted }} />
            <input type="text" placeholder="Tìm cửa hàng..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 pr-4 py-2.5 text-[11px] font-semibold rounded-full transition-all w-56 outline-none" style={{ background: isDark ? '#1c1c1e' : '#fff', border: `1px solid ${borderColor}`, color: textPrimary }} />
          </div>
        </div>
        <div className="flex items-center gap-1.5 pb-0 overflow-x-auto scrollbar-none">
          {shopCategories.map(cat => {
            const isActive = activeCategory === cat;
            return (
              <button key={cat} onClick={() => setActiveCategory(cat)} className="flex-shrink-0 px-4 py-2.5 text-[9px] font-black uppercase tracking-[0.15em] border-b-2 transition-all duration-200" style={{ borderColor: isActive ? 'var(--color-brand-500)' : 'transparent', color: isActive ? 'var(--color-brand-500)' : textMuted }}>
                {cat}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

ShopFilters.propTypes = {
  search: PropTypes.string.isRequired,
  setSearch: PropTypes.func.isRequired,
  activeCategory: PropTypes.string.isRequired,
  setActiveCategory: PropTypes.func.isRequired,
  isDark: PropTypes.bool.isRequired,
  textPrimary: PropTypes.string.isRequired,
  textMuted: PropTypes.string.isRequired,
  borderColor: PropTypes.string.isRequired,
  bgSurface: PropTypes.string.isRequired,
};

/* ── Bottom CTA ── */
function BottomCTA({ isDark, brandColor, borderColor, textPrimary, textMuted }) {
  const bgCta = isDark ? `linear-gradient(135deg, #0a0a0c 0%, ${brandColor}22 100%)` : `linear-gradient(135deg, #f9f9f9 0%, ${brandColor}15 100%)`;
  return (
    <section className="py-20 px-4" style={{ background: bgCta, borderTop: `1px solid ${borderColor}` }}>
      <div className="max-w-2xl mx-auto text-center">
        <p className="text-[9px] font-black uppercase tracking-[0.25em] mb-4" style={{ color: 'var(--color-brand-400)' }}>Đối tác cửa hàng</p>
        <h2 className="text-3xl lg:text-4xl font-black uppercase tracking-tighter mb-4" style={{ color: textPrimary }}>Muốn hợp tác với DealWear?</h2>
        <p className="text-sm leading-relaxed mb-8" style={{ color: textMuted }}>Chúng tôi đang tìm kiếm các cửa hàng chất lượng để mang đến những deal tốt nhất cho cộng đồng mua sắm thông minh.</p>
        <Link to="/contact" className="inline-flex items-center gap-3 px-8 py-4 text-[11px] font-black uppercase tracking-[0.2em] transition-all duration-300 hover:gap-4" style={{ background: 'var(--color-brand-500)', color: '#fff' }}>
          Liên hệ hợp tác <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>
    </section>
  );
}

BottomCTA.propTypes = {
  isDark: PropTypes.bool.isRequired,
  brandColor: PropTypes.string.isRequired,
  borderColor: PropTypes.string.isRequired,
  textPrimary: PropTypes.string.isRequired,
  textMuted: PropTypes.string.isRequired,
};

/* ── Main Page ── */
export default function ShopsPage() {
  const { themeMode, brandColor } = useTheme();
  const isDark = themeMode === 'dark';

  const [shops, setShops] = useState([]);
  const [totalElements, setTotalElements] = useState(0);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Tất cả');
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
      const currentPage = isReset ? 0 : page;
      const params = {
        size: 12,
        page: currentPage,
        status: 'active'
      };
      if (debouncedSearch) params.keyword = debouncedSearch;
      if (activeCategory !== 'Tất cả') params.category = activeCategory;

      const res = await partnerShopService.searchShops(params);
      
      setShops(prev => isReset ? res.content : [...prev, ...res.content]);
      setTotalElements(res.totalElements);
      setHasMore(!res.last);
      if (isReset) setPage(1);
      else setPage(prev => prev + 1);
    } catch (err) {
      console.error('Lỗi khi tải danh sách cửa hàng:', err);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, activeCategory]);

  // Initial load and filter changes
  useEffect(() => {
    fetchShops(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, activeCategory]); // Trigger reset when filters change

  const loadMore = () => {
    if (!loading && hasMore) {
      fetchShops(false);
    }
  };

  const bg = isDark ? '#0a0a0c' : '#ffffff';
  const bgSurface = isDark ? '#111113' : '#f9f9f9';
  const textPrimary = isDark ? '#fff' : '#111';
  const textMuted = isDark ? '#666' : '#9ca3af';
  const borderColor = isDark ? '#222' : '#f0f0f0';

  return (
    <div className="min-h-screen" style={{ background: bg }}>
      {introVisible && <PageIntro onComplete={() => setIntroVisible(false)} />}

      <div className="w-full h-screen flex flex-col pt-[80px]" style={{ background: '#0a0a0c' }}>
        <AristideGallery />
      </div>

      {/* Header + Filters */}
      <ShopFilters 
        search={search}
        setSearch={setSearch}
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
        isDark={isDark}
        textPrimary={textPrimary}
        textMuted={textMuted}
        borderColor={borderColor}
        bgSurface={bgSurface}
      />

      {/* Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <ShopGrid 
          shops={shops} 
          loading={loading} 
          hasMore={hasMore} 
          loadMore={loadMore} 
          totalElements={totalElements} 
          textMuted={textMuted} 
          borderColor={borderColor} 
          bg={bg} 
          isDark={isDark} 
        />
      </div>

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
