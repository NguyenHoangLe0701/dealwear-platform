/**
 * ShopsPage — Public partner shops directory.
 * Uses REST API for server-side search and filtering.
 */
import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import { Search, ExternalLink } from 'lucide-react';
import JdmProductCard from '../../components/public/JdmProductCard';
import { shopCategories } from '../../constants/partnerShops';
import AristideGallery from '../../components/public/AristideGallery';
import ShopsHero from '../../components/public/ShopsHero';
import PageIntro from '../../components/public/PageIntro';
import { useTheme } from '../../store/ThemeContext';
import { partnerShopService } from '../../services/partnerShopService';

/* ── Trending Prints Section ── */
function TrendingPrints({ isDark, textPrimary, products = [], featuredShopName = '@dealwear_partners' }) {
  if (!products || products.length === 0) return null;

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
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-12 lg:gap-x-10 lg:gap-y-16">
          {products.map((product) => (
            <JdmProductCard key={product.id} product={product} isDark={isDark} />
          ))}
        </div>
      </div>
    </section>
  );
}

TrendingPrints.propTypes = {
  isDark: PropTypes.bool.isRequired,
  textPrimary: PropTypes.string.isRequired,
  products: PropTypes.arrayOf(PropTypes.object),
  featuredShopName: PropTypes.string,
};

/* ── Shop Card (Redesigned) ── */
function ShopCard({ shop, isDark }) {
  const [imgError, setImgError] = useState(false);
  const [hovered, setHovered] = useState(false);
  
  const theme = isDark ? {
    cardBg: '#111',
    cardBorder: '1px solid #222',
    titleColor: '#fff',
    catColor: '#888',
    imageContainerBg: '#1a1a1c',
    borderRadius: '1.5rem'
  } : {
    cardBg: '#fff',
    cardBorder: '1px solid #f0f0f0',
    titleColor: '#111',
    catColor: '#9ca3af',
    imageContainerBg: '#f8f8f8', // Meyers Manx style
    borderRadius: '1.5rem'
  };

  return (
    <Link
      to={`/shops/${shop.slug}`}
      className="group block transition-all duration-500"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div 
        className="relative overflow-hidden mb-4 p-4 transition-all duration-500"
        style={{ 
          background: theme.imageContainerBg, 
          borderRadius: theme.borderRadius,
          transform: hovered ? 'translateY(-10px)' : 'none',
          boxShadow: hovered ? '0 30px 60px rgba(0,0,0,0.15)' : 'none'
        }}
      >
        <div className="overflow-hidden rounded-2xl" style={{ aspectRatio: '1/1' }}>
          {imgError ? (
            <div className="w-full h-full flex items-center justify-center text-4xl font-black" style={{ background: '#eee', color: '#ccc' }}>
              {shop.name[0]}
            </div>
          ) : (
            <img 
              src={shop.coverImage || shop.logo} 
              alt={shop.name} 
              className="w-full h-full object-cover transition-transform duration-700" 
              style={{ transform: hovered ? 'scale(1.1)' : 'scale(1)' }}
              onError={() => setImgError(true)} 
            />
          )}
        </div>
        
        {shop.featured && (
          <span className="absolute top-8 left-8 px-3 py-1 text-white text-[8px] font-black uppercase tracking-[0.2em] rounded-full" style={{ background: '#000' }}>
            Featured
          </span>
        )}
      </div>

      <div className="px-2">
        <p className="text-[9px] font-black uppercase tracking-[0.3em] mb-1" style={{ color: theme.catColor }}>
          {shop.category}
        </p>
        <h3 className="text-xl font-black uppercase tracking-tighter leading-none mb-1" style={{ color: theme.titleColor }}>
          {shop.name}
        </h3>
        <p className="text-[11px] opacity-50 line-clamp-1 italic" style={{ color: theme.titleColor }}>
          {shop.description}
        </p>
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

/* ── Shop Grid (Redesigned) ── */
function ShopGrid({ shops = [], loading, hasMore, loadMore, totalElements, textMuted, isDark, textPrimary }) {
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
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-16">
        {shops?.map((shop) => (
          <ShopCard key={shop.id} shop={shop} isDark={isDark} />
        ))}
      </div>
      
      {hasMore && (
        <div className="mt-24 text-center">
          <button onClick={loadMore} disabled={loading} className="px-12 py-4 bg-black text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-full hover:scale-105 transition-transform disabled:opacity-50">
            {loading ? 'LOADING...' : 'EXPLORE MORE SHOPS'}
          </button>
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
  isDark: PropTypes.bool.isRequired,
  textPrimary: PropTypes.string.isRequired,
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
    <section className="py-6 px-4" style={{ background: bgCta, borderTop: `1px solid ${borderColor}` }}>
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
    }
      setLoading(false);
    
  }, [page, debouncedSearch, activeCategory]);

  // Initial load and filter changes
  useEffect(() => {
    const timer = setTimeout(() => fetchShops(true), 0);
    return () => clearTimeout(timer);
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

      <div className="w-full flex flex-col pt-[80px]" style={{ background: '#0a0a0c' }}>
        <ShopsHero />
      </div>

      <div className="w-full h-[70vh] flex flex-col" style={{ background: '#0a0a0c' }}>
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
        products={shops?.find?.(s => s.featured)?.products?.slice(0, 4) || shops?.[0]?.products?.slice(0, 4)}
        featuredShopName={shops?.find?.(s => s.featured)?.name 
          ? `@${shops.find(s => s.featured).name.toLowerCase().replace(/\s+/g, '_')}` 
          : '@dealwear_partners'}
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
