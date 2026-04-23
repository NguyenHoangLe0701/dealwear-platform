/**
 * PublicProductsPage — Product listing with grid, filters, search, sort.
 * Reads product data from shared ProductContext (managed by Admin).
 */
import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { SlidersHorizontal, Grid3X3, LayoutGrid, ArrowUpDown, Package, ChevronRight } from 'lucide-react';
import ProductCard from '../../components/public/ProductCard';
import SearchBar from '../../components/public/SearchBar';
import { useProducts } from '../../store/ProductContext';

const SORT_OPTIONS = [
  { value: 'popular', label: 'Phổ biến nhất' },
  { value: 'newest', label: 'Mới nhất' },
  { value: 'price-asc', label: 'Giá: Thấp → Cao' },
  { value: 'price-desc', label: 'Giá: Cao → Thấp' },
];

export default function PublicProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryFromUrl = searchParams.get('category') || 'Tất cả';

  const { getFilteredProducts, getCategories } = useProducts();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(categoryFromUrl);
  const [sort, setSort] = useState('popular');
  const [gridCols, setGridCols] = useState(4);

  // Sync category from URL
  useEffect(() => {
    const cat = searchParams.get('category') || 'Tất cả';
    setCategory(cat);
  }, [searchParams]);

  // Get data from shared context (synchronous — no loading state needed)
  const categories = useMemo(() => getCategories(), [getCategories]);
  const products = useMemo(
    () => getFilteredProducts({ category, search, sort }),
    [getFilteredProducts, category, search, sort]
  );

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    if (cat === 'Tất cả') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', cat);
    }
    setSearchParams(searchParams, { replace: true });
  };

  const allCategories = ['Tất cả', ...categories.map((c) => c.name)];

  return (
    <div className="min-h-screen bg-gray-50 pt-[72px]">
      {/* Page Header */}
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-20 -right-20 w-[400px] h-[400px] bg-brand-500/15 rounded-full blur-3xl" />
          <div className="absolute -bottom-10 -left-20 w-[300px] h-[300px] bg-purple-500/10 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-gray-400 mb-4">
            <Link to="/" className="hover:text-white transition-colors">Trang chủ</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-white">Sản phẩm</span>
            {category !== 'Tất cả' && (
              <>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-brand-400">{category}</span>
              </>
            )}
          </div>
          <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2">
            {category !== 'Tất cả' ? category : 'Tất cả sản phẩm'}
          </h1>
          <p className="text-gray-400">
            {products.length} sản phẩm
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters Bar */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 lg:p-5 mb-8">
          <div className="flex flex-col lg:flex-row gap-4 lg:items-center">
            {/* Search */}
            <div className="flex-1">
              <SearchBar
                value={search}
                onChange={setSearch}
                placeholder="Tìm kiếm sản phẩm..."
              />
            </div>

            {/* Sort */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="appearance-none pl-10 pr-10 py-3 text-sm rounded-xl border-2 border-gray-200 bg-white text-gray-700 font-medium focus:border-brand-500 focus:ring-0 focus:outline-none transition-all cursor-pointer"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Grid Toggle (desktop) */}
              <div className="hidden lg:flex items-center bg-gray-100 rounded-xl p-1">
                <button
                  onClick={() => setGridCols(3)}
                  className={`p-2 rounded-lg transition-all ${gridCols === 3 ? 'bg-white shadow-sm text-brand-600' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  <Grid3X3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setGridCols(4)}
                  className={`p-2 rounded-lg transition-all ${gridCols === 4 ? 'bg-white shadow-sm text-brand-600' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Category Chips */}
          <div className="flex items-center gap-2 mt-4 overflow-x-auto pb-1 scrollbar-hide">
            <SlidersHorizontal className="w-4 h-4 text-gray-400 flex-shrink-0" />
            {allCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`px-4 py-2 text-sm font-medium rounded-xl whitespace-nowrap transition-all duration-300 ${
                  category === cat
                    ? 'bg-gradient-to-r from-brand-500 to-brand-600 text-white shadow-md shadow-brand-500/20'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:text-gray-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        {products.length === 0 ? (
          <div className="text-center py-20">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">Không tìm thấy sản phẩm</h3>
            <p className="text-gray-400 mb-6">Thử tìm kiếm với từ khóa khác hoặc thay đổi bộ lọc</p>
            <button
              onClick={() => { setSearch(''); handleCategoryChange('Tất cả'); }}
              className="px-6 py-3 bg-brand-500 text-white font-semibold rounded-xl hover:bg-brand-600 transition-all"
            >
              Xóa bộ lọc
            </button>
          </div>
        ) : (
          <div className={`grid grid-cols-2 ${gridCols === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'} md:grid-cols-3 gap-4 lg:gap-6`}>
            {products.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
