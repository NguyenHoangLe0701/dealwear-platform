/**
 * PublicProductsPage — Allbirds-inspired product listing.
 */
import { useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { SlidersHorizontal, Search, ChevronDown, Package, X } from 'lucide-react';
import ProductCard from '../../components/public/ProductCard';
import AllbirdsSplitHero from '../../components/public/AllbirdsSplitHero';
import { useProducts } from '../../store/ProductContext';

const SORT_OPTIONS = [
  { value: 'popular',    label: 'Nổi bật' },
  { value: 'newest',     label: 'Mới nhất' },
  { value: 'price-asc',  label: 'Giá tăng dần' },
  { value: 'price-desc', label: 'Giá giảm dần' },
];

export default function PublicProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { getFilteredProducts, getCategories } = useProducts();

  const [search, setSearch]       = useState('');
  const [category, setCategory]   = useState(searchParams.get('category') || 'Tất cả');
  const [sort, setSort]           = useState('popular');
  const [filterOpen, setFilterOpen] = useState(false);

  const currentUrlCat = searchParams.get('category') || 'Tất cả';
  if (category !== currentUrlCat && !search) {
     setCategory(currentUrlCat);
  }

  const categories  = useMemo(() => getCategories(), [getCategories]);
  const products    = useMemo(
    () => getFilteredProducts({ category, search, sort }),
    [getFilteredProducts, category, search, sort],
  );

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    if (cat === 'Tất cả') searchParams.delete('category');
    else searchParams.set('category', cat);
    setSearchParams(searchParams, { replace: true });
    setFilterOpen(false);
  };

  const allCategories    = ['Tất cả', ...categories.map((c) => c.name)];
  const activeFilters    = (category === 'Tất cả' ? 0 : 1) + (search ? 1 : 0);

  return (
    <div className="min-h-screen bg-[#F5F1EC] pt-[128px]">

      {/* ══ Allbirds Split Hero ══ */}
      <AllbirdsSplitHero />

      {/* ══ Page Header ══ */}
      <div
        className="relative border-b border-[#E0D8CE] overflow-hidden"
        style={{
          background:
            'linear-gradient(135deg, #F5F1EC 0%, #EDE7DF 50%, #E8E0D6 100%)',
        }}
      >
        {/* Diagonal stripe texture */}
        <div
          className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, #5a4a3a 0, #5a4a3a 1px, transparent 0, transparent 50%)',
            backgroundSize: '12px 12px',
          }}
        />

        {/* Decorative circle */}
        <div className="absolute -right-20 -top-20 w-64 h-64 rounded-full bg-[#D6C9B8]/30 pointer-events-none" />
        <div className="absolute right-40 bottom-0 w-32 h-32 rounded-full bg-[#C8BAA8]/20 pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.18em] text-[#9C8E7E]">
            <Link to="/" className="hover:text-gray-700 transition-colors">Trang chủ</Link>
            <span className="text-[#C0B4A4]">/</span>
            <span className="text-[#6B5E4E]">Sản phẩm</span>
            {category !== 'Tất cả' && (
              <>
                <span className="text-[#C0B4A4]">/</span>
                <span className="text-[#3D2E20]">{category}</span>
              </>
            )}
          </div>


        </div>
      </div>

      {/* ══ Filter / Sort Bar — Allbirds style ══ */}
      <div
        className="sticky top-[64px] z-30 border-b border-[#D6C9B8]"
        style={{ background: 'rgba(237,231,223,0.95)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4" style={{ height: '56px' }}>

            {/* ── Left: Filter + count ── */}
            <button
              onClick={() => setFilterOpen(!filterOpen)}
              className={`flex items-center gap-2 flex-shrink-0 transition-colors ${
                filterOpen || activeFilters > 0 ? 'text-[#1A1209]' : 'text-[#6B5E4E] hover:text-[#1A1209]'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="text-[11px] font-black uppercase tracking-[0.14em] whitespace-nowrap">
                Lọc ({products.length} sản phẩm)
              </span>
            </button>

            {/* ── Center: Category pills ── */}
            <div className="flex-1 flex items-center gap-2 overflow-x-auto scrollbar-hide min-w-0 px-2">
              {allCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => handleCategoryChange(cat)}
                  className={`px-4 py-1.5 text-[11px] font-black uppercase tracking-[0.1em] whitespace-nowrap rounded-full border transition-all duration-200 flex-shrink-0 ${
                    category === cat
                      ? 'bg-[#1A1209] text-white border-[#1A1209]'
                      : 'bg-transparent text-[#6B5E4E] border-[#C8BFB4] hover:border-[#1A1209] hover:text-[#1A1209]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* ── Right: Sort pill (hidden xs, visible sm+) ── */}
            <div className="relative flex-shrink-0 hidden sm:block">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="appearance-none pl-4 pr-8 py-1.5 text-[11px] font-black uppercase tracking-[0.1em] text-[#1A1209] bg-transparent border border-[#C8BFB4] rounded-full cursor-pointer focus:outline-none hover:border-[#1A1209] transition-colors"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-[#6B5E4E] pointer-events-none" />
            </div>

          </div>
        </div>
      </div>

      {/* ══ Expandable Search Panel ══ */}
      <div
        className="bg-[#F5F1EC] border-b border-[#E8E2DA] overflow-hidden transition-all duration-300 ease-in-out"
        style={{ maxHeight: filterOpen ? '96px' : '0px' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm kiếm..."
                autoFocus={filterOpen}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#D8D0C8] rounded-full text-sm text-gray-700 placeholder:text-gray-300 focus:outline-none focus:border-gray-400 transition-colors"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-600 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            {activeFilters > 0 && (
              <button
                onClick={() => { setSearch(''); handleCategoryChange('Tất cả'); }}
                className="text-[10px] font-black uppercase tracking-[0.12em] text-gray-400 hover:text-gray-900 underline underline-offset-4 transition-colors whitespace-nowrap"
              >
                Xóa tất cả
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ══ Product Grid ══ */}
      <div
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14"
        style={{ background: 'transparent' }}
      >
        {products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-36 text-center">
            <div className="w-20 h-20 rounded-full bg-[#F0EDE8] flex items-center justify-center mb-6">
              <Package className="w-9 h-9 text-gray-300" />
            </div>
            <h3 className="text-lg font-black text-gray-900 uppercase tracking-wide mb-2">
              Không tìm thấy sản phẩm
            </h3>
            <p className="text-gray-400 text-sm mb-8 max-w-xs leading-relaxed">
              Không có sản phẩm nào phù hợp với bộ lọc hiện tại.
            </p>
            <button
              onClick={() => { setSearch(''); handleCategoryChange('Tất cả'); }}
              className="px-8 py-3 bg-gray-900 text-white text-[10px] font-black uppercase tracking-[0.15em] rounded-full hover:bg-gray-700 transition-colors"
            >
              Xóa bộ lọc
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-12 lg:gap-x-7 lg:gap-y-16">
            {products.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
