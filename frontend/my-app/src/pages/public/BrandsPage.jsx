/**
 * BrandsPage — Brand directory inspired by Kith.com
 * Features: filterable brand grid, featured brands hero, brand cards.
 */
import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import { ArrowRight, Search, ExternalLink } from 'lucide-react';
import { brands, brandCategories } from '../../constants/brands';
import AristideGallery from '../../components/public/AristideGallery';
import PageIntro from '../../components/public/PageIntro';

/* ── Single Brand Card (Kith-style) ── */
function BrandCard({ brand, index }) {
  const [imgError, setImgError] = useState(false);
  const [hovered, setHovered] = useState(false);

  return (
    <Link
      to={`/brands/${brand.slug}`}
      className="group block overflow-hidden bg-white border border-gray-100 hover:border-gray-200 hover:shadow-xl transition-all duration-500 hover:-translate-y-1"
      style={{ animationDelay: `${index * 60}ms` }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Cover image */}
      <div className="relative overflow-hidden bg-[#F0EDE8]" style={{ aspectRatio: '16/9' }}>
        {imgError ? (
          <div className="w-full h-full flex items-center justify-center text-gray-300 text-5xl font-black tracking-wider">
            {brand.name[0]}
          </div>
        ) : (
          <img
            src={brand.coverImage}
            alt={brand.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-700 ease-out"
            style={{ transform: hovered ? 'scale(1.06)' : 'scale(1)' }}
          />
        )}

        {/* Overlay on hover */}
        <div
          className="absolute inset-0 transition-opacity duration-500"
          style={{
            background: `linear-gradient(to top, ${brand.accentColor}CC 0%, transparent 60%)`,
            opacity: hovered ? 1 : 0,
          }}
        />

        {/* Featured badge */}
        {brand.featured && (
          <span className="absolute top-3 left-3 px-2.5 py-1 bg-gray-900 text-white text-[9px] font-black uppercase tracking-[0.15em] rounded-full">
            Featured
          </span>
        )}

        {/* Arrow icon on hover */}
        <div
          className="absolute bottom-4 right-4 w-9 h-9 bg-white rounded-full flex items-center justify-center transition-all duration-300"
          style={{ opacity: hovered ? 1 : 0, transform: hovered ? 'scale(1)' : 'scale(0.7)' }}
        >
          <ArrowRight className="w-4 h-4 text-gray-900" />
        </div>
      </div>

      {/* Info */}
      <div className="px-5 py-4 border-t border-gray-100">
        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-400 mb-1">
          {brand.category}
        </p>
        <div className="flex items-center justify-between">
          <h3 className="text-base font-black text-gray-900 uppercase tracking-tight group-hover:text-gray-600 transition-colors">
            {brand.name}
          </h3>
          <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">
            {brand.origin}
          </span>
        </div>
        <p className="text-[11px] text-gray-500 mt-1.5 line-clamp-1 italic">
          "{brand.tagline}"
        </p>
      </div>
    </Link>
  );
}

BrandCard.propTypes = {
  brand: PropTypes.shape({
    slug: PropTypes.string.isRequired,
    coverImage: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    accentColor: PropTypes.string.isRequired,
    featured: PropTypes.bool,
    category: PropTypes.string.isRequired,
    origin: PropTypes.string.isRequired,
    tagline: PropTypes.string.isRequired,
  }).isRequired,
  index: PropTypes.number.isRequired,
};

/* ── Featured Brand Hero ── */
function FeaturedBrandHero({ brand }) {
  const [imgError, setImgError] = useState(false);
  return (
    <Link to={`/brands/${brand.slug}`} className="group relative block overflow-hidden rounded-none" style={{ height: 480 }}>
      {imgError ? (
        <div className="absolute inset-0 bg-gray-900" />
      ) : (
        <img
          src={brand.coverImage}
          alt={brand.name}
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          onError={() => setImgError(true)}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 p-10 lg:p-14">
        <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-[9px] font-black uppercase tracking-[0.2em] rounded-full mb-5">
          Brand Spotlight
        </span>
        <h2 className="text-5xl lg:text-7xl font-black text-white uppercase tracking-tighter leading-none mb-3">
          {brand.name}
        </h2>
        <p className="text-white/70 text-sm italic mb-6">"{brand.tagline}"</p>
        <div className="inline-flex items-center gap-2 text-white text-[10px] font-black uppercase tracking-[0.15em] group-hover:gap-3 transition-all">
          Khám phá ngay
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </div>
      </div>
    </Link>
  );
}

FeaturedBrandHero.propTypes = {
  brand: PropTypes.shape({
    slug: PropTypes.string.isRequired,
    coverImage: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    tagline: PropTypes.string.isRequired,
  }).isRequired,
};

/* ── Main Page ── */
export default function BrandsPage() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Tất cả');
  const [introVisible, setIntroVisible] = useState(true);

  const filtered = useMemo(() => {
    return brands.filter((b) => {
      const matchCat = activeCategory === 'Tất cả' || b.category === activeCategory;
      const matchSearch = b.name.toLowerCase().includes(search.toLowerCase())
        || b.tagline.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [search, activeCategory]);

  return (
    <div className="min-h-screen bg-white">

      {/* ══ Page intro animation (Aristide style) ══ */}
      {introVisible && <PageIntro onComplete={() => setIntroVisible(false)} />}

      {/* ══ Interactive Brand Showcase (Aristide Style) ══ */}
      <div className="w-full bg-[#0a0a0c] h-screen flex flex-col pt-[80px]">
        <AristideGallery />
      </div>

      {/* ══ Header + Filter Bar ══ */}
      <div className="border-b border-gray-100 bg-white sticky top-[64px] z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Title row */}
          <div className="flex items-end justify-between pt-8 pb-4">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.25em] text-gray-400 mb-1">
                Thương hiệu đối tác
              </p>
              <h1 className="text-3xl lg:text-4xl font-black text-gray-900 uppercase tracking-tighter">
                Brands
              </h1>
            </div>
            {/* Search */}
            <div className="relative hidden sm:block">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
              <input
                type="text"
                placeholder="Tìm thương hiệu..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2.5 text-[11px] font-semibold bg-gray-50 border border-gray-200 rounded-full text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900/10 focus:border-gray-400 transition-all w-56"
              />
            </div>
          </div>

          {/* Category filter */}
          <div className="flex items-center gap-1.5 pb-0 overflow-x-auto scrollbar-none">
            {brandCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`flex-shrink-0 px-4 py-2.5 text-[9px] font-black uppercase tracking-[0.15em] border-b-2 transition-all duration-200 ${
                  activeCategory === cat
                    ? 'border-gray-900 text-gray-900'
                    : 'border-transparent text-gray-400 hover:text-gray-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ══ Grid ══ */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        {filtered.length === 0 ? (
          <div className="py-24 text-center">
            <p className="text-4xl mb-4">🔍</p>
            <p className="text-gray-400 text-sm font-semibold uppercase tracking-wider">
              Không tìm thấy thương hiệu
            </p>
          </div>
        ) : (
          <>
            {/* Count */}
            <p className="text-[10px] font-black uppercase tracking-[0.15em] text-gray-400 mb-8">
              {filtered.length} thương hiệu
            </p>

            {/* Brand grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-px bg-gray-100">
              {filtered.map((brand, i) => (
                <div key={brand.id} className="bg-white">
                  <BrandCard brand={brand} index={i} />
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* ══ Bottom CTA ══ */}
      <section className="bg-gray-900 py-20 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-[9px] font-black uppercase tracking-[0.25em] text-gray-500 mb-4">
            Đối tác thương hiệu
          </p>
          <h2 className="text-3xl lg:text-4xl font-black text-white uppercase tracking-tighter mb-4">
            Muốn hợp tác với DealWear?
          </h2>
          <p className="text-gray-400 text-sm leading-relaxed mb-8">
            Chúng tôi đang tìm kiếm các thương hiệu chất lượng để mang đến những deal tốt nhất cho cộng đồng mua sắm thông minh.
          </p>
          <Link
            to="/contact"
            className="inline-flex items-center gap-3 px-8 py-4 bg-white text-gray-900 text-[11px] font-black uppercase tracking-[0.2em] hover:bg-gray-100 transition-colors"
          >
            Liên hệ hợp tác
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
