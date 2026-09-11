/**
 * PublicProductsPage — Product listing with cinematic category heroes.
 */
import { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { SlidersHorizontal, Search, ChevronDown, Package, X } from 'lucide-react';
import ProductCard from '../../components/public/ProductCard';
import AllbirdsSplitHero from '../../components/public/AllbirdsSplitHero';
import LoadingOverlay from '../../components/common/LoadingOverlay';
import api from '../../services/api';
import { getCategoryTree } from '../../services/categoryService';

// Custom hook for debounce
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    let active = true;
    const handler = setTimeout(() => {
      if (active) {
        setDebouncedValue(value);
      }
    }, delay);
    return () => {
      active = false;
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
}

const SORT_OPTIONS = [
  { value: 'popular',    label: 'Nổi bật' },
  { value: 'newest',     label: 'Mới nhất' },
  { value: 'price-asc',  label: 'Giá tăng dần' },
  { value: 'price-desc', label: 'Giá giảm dần' },
];

/* ── Category visual themes ── */
const CATEGORY_THEMES = {
  'Thời trang': {
    image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=2576&auto=format&fit=crop',
    accent: '#c084fc',
    tagline: 'WHERE STYLE SPEAKS',
  },
  'Giày dép': {
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=2564&auto=format&fit=crop',
    accent: '#60a5fa',
    tagline: 'STEP INTO THE FUTURE',
  },
  'Túi xách': {
    image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=2564&auto=format&fit=crop',
    accent: '#fbbf24',
    tagline: 'CARRY YOUR STORY',
  },
  'Điện tử': {
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=2564&auto=format&fit=crop',
    accent: '#34d399',
    tagline: 'INNOVATION REDEFINED',
  },
  'Mỹ phẩm': {
    image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=2564&auto=format&fit=crop',
    accent: '#fb7185',
    tagline: 'BEAUTY UNLEASHED',
  },
  'Secondhand': {
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2564&auto=format&fit=crop',
    accent: '#a3e635',
    tagline: 'PRE-LOVED TREASURES',
  },
};

const FALLBACK = {
  image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?q=80&w=2564&auto=format&fit=crop',
  accent: '#d4d4d8',
  tagline: 'CURATED FOR YOU',
};

/* ─────────────────────────────────────────── */

export default function PublicProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch]             = useState('');
  const debouncedSearch                 = useDebounce(search, 500);
  const [categorySlug, setCategorySlug] = useState(searchParams.get('category') || '');
  const [sort, setSort]                 = useState('popular');
  const [filterOpen, setFilterOpen]     = useState(false);
  const [isSortOpen, setIsSortOpen]     = useState(false);
  const sortDropdownRef                 = useRef(null);

  // Click outside to close sort dropdown
  useEffect(() => {
    function handleClickOutside(event) {
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(event.target)) {
        setIsSortOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const searchInputRef = useRef(null);
  useEffect(() => {
    if (filterOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [filterOpen]);

  // Server-side state
  const [serverProducts, setServerProducts]   = useState([]);
  const [isLoadingServer, setIsLoadingServer] = useState(false);
  const [categoryTree, setCategoryTree]       = useState([]);  // cây danh mục
  const [page, setPage]                       = useState(0);
  const [totalPages, setTotalPages]           = useState(0);

  // Tải cây danh mục
  useEffect(() => {
    getCategoryTree()
      .then(tree => setCategoryTree(Array.isArray(tree) ? tree : []))
      .catch(() => {});
  }, []);

  // Fetch sản phẩm từ API mới
  useEffect(() => {
    let active = true;
    const fetchProducts = async () => {
      setIsLoadingServer(true);
      try {
        const params = { page, size: 24, status: 'active' }; // 'active' is the correct status for affiliate products
        if (debouncedSearch) params.keyword = debouncedSearch;
        if (categorySlug) {
          const matchedCat = categoryTree.find(c => c.slug === categorySlug || c.name === categorySlug || String(c.id) === String(categorySlug));
          params.categoryId = matchedCat ? matchedCat.name : categorySlug;
        }
        if (sort === 'newest')     params.sort = 'createdAt,desc';
        else if (sort === 'price-asc')  params.sort = 'price,asc';
        else if (sort === 'price-desc') params.sort = 'price,desc';

        const response = await api.get('/affiliates/products/paged', { params });
        if (active && response.data) {
          const respData = response.data;
          // Support both Spring Page and raw array responses
          const content = respData.content || respData.data?.content || (Array.isArray(respData) ? respData : []);
          const total = respData.totalPages || respData.data?.totalPages || 0;

          // Map fields for general platform/Shopee products
          const mapped = content.map(p => ({
            ...p,
            price: Number(p.price || p.dealwearPrice || 0),
            originalPrice: Number(p.originalPrice || p.shopPrice || 0),
            imageUrl: p.imageUrl || p.image || '',
          }));

          // Sort cục bộ nếu cần
          if (sort === 'popular') {
            mapped.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
          }

          setServerProducts(prev => {
            if (page === 0) return mapped;
            const existingIds = new Set(prev.map(p => p.id));
            const newProducts = mapped.filter(p => !existingIds.has(p.id));
            return [...prev, ...newProducts];
          });
          setTotalPages(total);
        }
      } catch (err) {
        console.error('Failed to fetch public products', err);
      }
      if (active) setIsLoadingServer(false);
    };
    fetchProducts();
    return () => { active = false; };
  }, [debouncedSearch, categorySlug, sort, page, categoryTree]);

  const handleCategoryChange = (slug) => {
    setCategorySlug(slug);
    setPage(0);
    if (slug) searchParams.set('category', slug);
    else searchParams.delete('category');
    setSearchParams(searchParams, { replace: true });
    setFilterOpen(false);
  };

  // Tìm category hiện tại trong cây (flat)
  const flattenTree = (nodes) => {
    let result = [];
    nodes.forEach(n => {
      result.push(n);
      if (n.children) result = result.concat(flattenTree(n.children));
    });
    return result;
  };
  const allCategoryFlat = flattenTree(categoryTree);
  const currentCategory = allCategoryFlat.find(c => c.slug === categorySlug);
  const activeFilters   = (categorySlug ? 1 : 0) + (search ? 1 : 0);
  const theme           = CATEGORY_THEMES[currentCategory?.name] || FALLBACK;
  const hasCatHero      = !!categorySlug;

  return (
    <div className="min-h-dvh bg-[#F5F1EC] dark:bg-surface-900">

      {/* ══════════════════════════════════════════
          DEFAULT HERO (Tất cả)
      ══════════════════════════════════════════ */}
      {!hasCatHero && <AllbirdsSplitHero />}

      {/* ══════════════════════════════════════════
          CINEMATIC CATEGORY HERO
          Letterbox bars + centred image + giant text overlay
      ══════════════════════════════════════════ */}
      {hasCatHero && (
        <section
          className="relative w-full overflow-hidden select-none"
          style={{ background: '#080808', height: 'clamp(400px, 52vh, 580px)' }}
        >

          {/* ── Top letterbox bar ── */}
          <div
            className="absolute top-0 left-0 right-0 flex items-center justify-between px-8 lg:px-14"
            style={{ height: 56, zIndex: 20, background: '#080808' }}
          >
            <span
              className="text-[9px] font-black uppercase tracking-[0.6em]"
              style={{ color: theme.accent }}
            >
              DealWear®
            </span>

            <span className="text-[9px] font-bold uppercase tracking-[0.4em] text-white/25">
              {theme.tagline}
            </span>

            <span className="text-[9px] font-bold uppercase tracking-[0.4em] text-white/25">
              2026
            </span>
          </div>

          {/* ── Centred image (with padding from letterbox bars) ── */}
          <div
            className="absolute left-0 right-0"
            style={{ top: 56, bottom: 56, zIndex: 1 }}
          >
            <img loading="lazy"
              src={theme.image}
              alt={currentCategory?.name || 'Sản phẩm'}
              className="w-full h-full object-cover"
              style={{ filter: 'brightness(0.6) saturate(1.25)' }}
            />

            {/* Vignette overlay */}
            <div
              className="absolute inset-0"
              style={{
                background: 'radial-gradient(ellipse at center, transparent 30%, #080808 100%)',
              }}
            />
          </div>

          {/* ── Giant category name — crossing the full width ── */}
          <div
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
            style={{ zIndex: 10 }}
          >
            <h1
              className="font-black uppercase whitespace-nowrap text-center"
              style={{
                fontSize: 'clamp(4rem, 14vw, 12rem)',
                letterSpacing: '-0.04em',
                lineHeight: 0.9,
                color: '#fff',
                mixBlendMode: 'difference',
                textShadow: '0 0 120px rgba(0,0,0,0.4)',
              }}
            >
              {currentCategory?.name || 'Sản phẩm'}
            </h1>
          </div>

          {/* ── Accent line across centre ── */}
          <div
            className="absolute left-0 right-0 pointer-events-none"
            style={{
              top: '50%',
              height: 1,
              zIndex: 11,
              background: `linear-gradient(to right, transparent 5%, ${theme.accent}55 35%, ${theme.accent} 50%, ${theme.accent}55 65%, transparent 95%)`,
            }}
          />

          {/* ── Bottom letterbox bar ── */}
          <div
            className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-8 lg:px-14"
            style={{ height: 56, zIndex: 20, background: '#080808' }}
          >
            {/* Left: product count */}
            <div className="flex items-center gap-3">
              <span
                className="text-3xl font-black tabular-nums"
                style={{ color: theme.accent }}
              >
                {String(serverProducts.length).padStart(2, '0')}
              </span>
              <span className="text-[9px] font-black uppercase tracking-[0.3em] text-white/30">
                sản phẩm
              </span>
            </div>

            {/* Centre: decorative dots */}
            <div className="hidden md:flex items-center gap-1.5">
              {['d1','d2','d3','d-center','d5','d6','d7'].map((id) => (
                <div
                  key={id}
                  className="rounded-full"
                  style={{
                    width: id === 'd-center' ? 6 : 3,
                    height: id === 'd-center' ? 6 : 3,
                    background: id === 'd-center' ? theme.accent : 'rgba(255,255,255,0.15)',
                  }}
                />
              ))}
            </div>

            {/* Right: scroll cue */}
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-black uppercase tracking-[0.3em] text-white/30">
                scroll ↓
              </span>
            </div>
          </div>

          {/* ── Side accent strips ── */}
          <div
            className="absolute top-14 bottom-14 left-0 w-[3px]"
            style={{
              zIndex: 15,
              background: `linear-gradient(to bottom, transparent, ${theme.accent}60, transparent)`,
            }}
          />
          <div
            className="absolute top-14 bottom-14 right-0 w-[3px]"
            style={{
              zIndex: 15,
              background: `linear-gradient(to bottom, transparent, ${theme.accent}60, transparent)`,
            }}
          />
        </section>
      )}

      {/* ══ Breadcrumb Bar ══ */}
      <div
        className="relative border-b border-[#E0D8CE] dark:border-surface-800 overflow-hidden bg-linear-to-br from-[#F5F1EC] via-[#EDE7DF] to-[#E8E0D6] dark:from-surface-900 dark:via-surface-850 dark:to-surface-800"
      >
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage: 'repeating-linear-gradient(45deg, #5a4a3a 0, #5a4a3a 1px, transparent 0, transparent 50%)',
            backgroundSize: '12px 12px',
          }}
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-[#9C8E7E] dark:text-surface-400">
            <Link to="/" className="hover:text-gray-700 dark:hover:text-white transition-colors">Trang chủ</Link>
            <span className="text-[#C0B4A4] dark:text-surface-600">/</span>
            <span className="text-[#6B5E4E] dark:text-surface-300">Sản phẩm</span>
            {currentCategory && (
              <>
                <span className="text-[#C0B4A4] dark:text-surface-600">/</span>
                <span className="text-[#3D2E20] dark:text-white">{currentCategory.name}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ══ Filter / Sort Bar ══ */}
      <div
        className="sticky top-[64px] z-30 border-b border-[#D6C9B8] dark:border-surface-800 bg-[#ede7df]/95 dark:bg-surface-900/95 backdrop-blur-md"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4" style={{ height: 56 }}>

            {/* Filter toggle */}
            <button type="button"
              onClick={() => setFilterOpen(!filterOpen)}
              className={`flex items-center gap-2 shrink-0 transition-colors ${
                filterOpen || activeFilters > 0
                  ? 'text-[#1A1209] dark:text-white'
                  : 'text-[#6B5E4E] dark:text-surface-400 hover:text-[#1A1209] dark:hover:text-white'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="text-[11px] font-black uppercase tracking-[0.14em] whitespace-nowrap">
                Lọc ({serverProducts.length} sản phẩm)
              </span>
            </button>

            {/* Category pills — dùng slug */}
            <div className="flex-1 flex items-center gap-2 overflow-x-auto scrollbar-hide min-w-0 px-2">
              {/* Pill Tất cả */}
              <button type="button"
                onClick={() => handleCategoryChange('')}
                className={`px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.1em] whitespace-nowrap rounded-full border transition-all duration-200 flex-shrink-0 ${
                  categorySlug
                    ? 'bg-transparent text-[#6B5E4E] dark:text-surface-300 border-[#C8BFB4] dark:border-surface-700 hover:border-[#1A1209] dark:hover:border-white hover:text-[#1A1209] dark:hover:text-white'
                    : 'bg-[#1A1209] dark:bg-white text-white dark:text-surface-900 border-[#1A1209] dark:border-white'
                }`}
              >
                Tất cả
              </button>

              {/* Root categories */}
              {categoryTree.map((cat) => (
                <button type="button"
                  key={cat.id}
                  onClick={() => handleCategoryChange(cat.slug)}
                  className={`px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.1em] whitespace-nowrap rounded-full border transition-all duration-200 flex-shrink-0 ${
                    categorySlug === cat.slug
                      ? 'bg-[#1A1209] dark:bg-white text-white dark:text-surface-900 border-[#1A1209] dark:border-white'
                      : 'bg-transparent text-[#6B5E4E] dark:text-surface-300 border-[#C8BFB4] dark:border-surface-700 hover:border-[#1A1209] dark:hover:border-white hover:text-[#1A1209] dark:hover:text-white'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Custom Sort Dropdown */}
            <div className="relative shrink-0 hidden sm:block" ref={sortDropdownRef}>
              <button
                type="button"
                aria-haspopup="listbox"
                aria-expanded={isSortOpen}
                onClick={() => setIsSortOpen(!isSortOpen)}
                className={`flex items-center gap-2 pl-4 pr-3 py-1.5 text-[11px] font-black uppercase tracking-[0.1em] text-[#1A1209] dark:text-white bg-transparent border rounded-full cursor-pointer focus:outline-none transition-all duration-200 ${
                  isSortOpen ? 'border-[#1A1209] dark:border-white shadow-sm' : 'border-[#C8BFB4] dark:border-surface-700 hover:border-[#1A1209] dark:hover:border-white'
                }`}
              >
                <span>{SORT_OPTIONS.find(o => o.value === sort)?.label}</span>
                <ChevronDown className={`w-3 h-3 text-[#6B5E4E] dark:text-surface-400 transition-transform duration-200 ${isSortOpen ? 'rotate-180' : ''}`} />
              </button>

              {isSortOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-surface-800 border border-gray-100 dark:border-surface-700 rounded-[1.25rem] shadow-xl p-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    {SORT_OPTIONS.map((o) => (
                      <button
                        key={o.value}
                        type="button"
                        onClick={() => {
                          setSort(o.value);
                          setIsSortOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2.5 text-[11px] font-black uppercase tracking-[0.1em] rounded-xl transition-colors ${
                          sort === o.value
                            ? 'text-[#1A1209] bg-gray-100 dark:bg-surface-700 dark:text-white'
                            : 'text-[#6B5E4E] dark:text-surface-400 hover:bg-gray-50 dark:hover:bg-surface-700 hover:text-[#1A1209] dark:hover:text-white'
                        }`}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ══ Search Panel (expandable) ══ */}
      <div
        className="bg-[#F5F1EC] dark:bg-surface-900 border-b border-[#E8E2DA] dark:border-surface-800 overflow-hidden transition duration-300 ease-in-out"
        style={{ maxHeight: filterOpen ? 96 : 0 }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm kiếm..."
                aria-label="Tìm kiếm sản phẩm"
                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-surface-900 border border-[#D8D0C8] rounded-full text-sm text-gray-700 dark:text-surface-200 placeholder:text-gray-300 focus:outline-none focus:border-gray-400 transition-colors"
              />
              {search && (
                <button type="button"
                  aria-label="Xóa nội dung tìm kiếm"
                  onClick={() => setSearch('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-600 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            {activeFilters > 0 && (
              <button type="button"
              onClick={() => { setSearch(''); handleCategoryChange(''); }}
                className="text-[10px] font-black uppercase tracking-[0.12em] text-gray-400 hover:text-gray-900 dark:hover:text-white underline underline-offset-4 transition-colors whitespace-nowrap"
              >
                Xóa tất cả
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ══ Product Grid ══ */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        {(() => {
          if (isLoadingServer && page === 0) {
            return (
              <LoadingOverlay text="ĐANG TÌM KIẾM..." fullScreen={false} />
            );
          }
          if (serverProducts.length === 0) {
            return (
              <div className="flex flex-col items-center justify-center py-36 text-center">
                <div className="w-20 h-20 rounded-full bg-[#F0EDE8] dark:bg-surface-800 flex items-center justify-center mb-6">
                  <Package className="w-9 h-9 text-gray-300" />
                </div>
                <h3 className="text-lg font-black text-gray-900 dark:text-white uppercase tracking-wide mb-2">
                  Không tìm thấy sản phẩm
                </h3>
                <p className="text-gray-400 text-sm mb-8 max-w-xs leading-relaxed">
                  Không có sản phẩm nào phù hợp với bộ lọc hiện tại.
                </p>
                <button type="button"
                  onClick={() => { setSearch(''); handleCategoryChange(''); }}
                  className="px-8 py-3 bg-gray-900 text-white text-[10px] font-black uppercase tracking-[0.15em] rounded-full hover:bg-gray-700 transition-colors"
                >
                  Xóa bộ lọc
                </button>
              </div>
            );
          }
          return (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-12 lg:gap-x-7 lg:gap-y-16">
                {serverProducts.map((product, i) => (
                  <ProductCard key={product.id} product={product} index={i} />
                ))}
              </div>

              {page < totalPages - 1 && (
                <div className="flex justify-center mt-12">
                  <button
                    type="button"
                    onClick={() => {
                      if (!isLoadingServer) setPage(p => p + 1);
                    }}
                    className={`px-8 py-3 bg-white dark:bg-surface-800 border border-gray-200 dark:border-surface-700 text-gray-900 dark:text-white text-[11px] font-black uppercase tracking-[0.15em] rounded-full hover:bg-gray-50 dark:hover:bg-surface-700 transition-colors shadow-sm ${isLoadingServer ? 'opacity-50 cursor-wait' : ''}`}
                  >
                    {isLoadingServer ? 'Đang tải...' : 'Xem thêm sản phẩm'}
                  </button>
                </div>
              )}
            </>
          );
        })()}
      </div>
    </div>
  );
}
