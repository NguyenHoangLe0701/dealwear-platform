/**
 * BrandsPage — Brand directory inspired by Kith.com
 * Features: filterable brand grid, featured brands hero, brand cards.
 * Respects admin theme (dark/light mode + brand color).
 */
import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import { ArrowRight, Search, ExternalLink } from 'lucide-react';
import { brands, brandCategories } from '../../constants/brands';
import AristideGallery from '../../components/public/AristideGallery';
import PageIntro from '../../components/public/PageIntro';
import { useTheme } from '../../store/ThemeContext';

/* ── Single Brand Card (Kith-style) ── */
function BrandCover({ brand, imgError, hovered, setImgError, isDark }) {
  const imgContainerBg = isDark ? '#1a1a1a' : '#F0EDE8';
  const errorTextColor = isDark ? '#444' : '#ccc';

  return (
    <div
      className="relative overflow-hidden"
      style={{ aspectRatio: '16/9', background: imgContainerBg }}
    >
      {imgError ? (
        <div
          className="w-full h-full flex items-center justify-center text-5xl font-black tracking-wider"
          style={{ color: errorTextColor }}
        >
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

      {/* Gradient overlay on hover */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{
          background: `linear-gradient(to top, ${brand.accentColor}CC 0%, transparent 60%)`,
          opacity: hovered ? 1 : 0,
        }}
      />

      {/* Featured badge */}
      {brand.featured && (
        <span
          className="absolute top-3 left-3 px-2.5 py-1 text-white text-[9px] font-black uppercase tracking-[0.15em] rounded-full"
          style={{ background: 'var(--color-brand-600)' }}
        >
          Featured
        </span>
      )}

      {/* Arrow icon on hover */}
      <div
        className="absolute bottom-4 right-4 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-300"
        style={{
          background: 'var(--color-brand-500)',
          opacity: hovered ? 1 : 0,
          transform: hovered ? 'scale(1)' : 'scale(0.7)',
        }}
      >
        <ArrowRight className="w-4 h-4 text-white" />
      </div>
    </div>
  );
}

BrandCover.propTypes = {
  brand: PropTypes.object.isRequired,
  imgError: PropTypes.bool.isRequired,
  hovered: PropTypes.bool.isRequired,
  setImgError: PropTypes.func.isRequired,
  isDark: PropTypes.bool.isRequired,
};

function BrandInfo({ brand, hovered, isDark, cardBorder }) {
  let titleColor = isDark ? '#fff' : '#111';
  if (hovered) {
    titleColor = 'var(--color-brand-400)';
  }

  const catColor = isDark ? '#666' : '#9ca3af';
  const originColor = isDark ? '#555' : '#9ca3af';
  const taglineColor = isDark ? '#555' : '#6b7280';

  return (
    <div
      className="px-5 py-4"
      style={{ borderTop: cardBorder }}
    >
      <p
        className="text-[9px] font-black uppercase tracking-[0.2em] mb-1"
        style={{ color: catColor }}
      >
        {brand.category}
      </p>
      <div className="flex items-center justify-between">
        <h3
          className="text-base font-black uppercase tracking-tight transition-colors"
          style={{ color: titleColor }}
        >
          {brand.name}
        </h3>
        <span
          className="text-[9px] font-bold uppercase tracking-wider"
          style={{ color: originColor }}
        >
          {brand.origin}
        </span>
      </div>
      <p
        className="text-[11px] mt-1.5 line-clamp-1 italic"
        style={{ color: taglineColor }}
      >
        &quot;{brand.tagline}&quot;
      </p>
    </div>
  );
}

BrandInfo.propTypes = {
  brand: PropTypes.object.isRequired,
  hovered: PropTypes.bool.isRequired,
  isDark: PropTypes.bool.isRequired,
  cardBorder: PropTypes.string.isRequired,
};

function BrandCard({ brand, index, isDark }) {
  const [imgError, setImgError] = useState(false);
  const [hovered, setHovered] = useState(false);

  const cardBg = isDark ? '#111' : '#fff';
  const cardBorder = `1px solid ${isDark ? '#2a2a2a' : '#f0f0f0'}`;
  
  let cardBoxShadow = 'none';
  if (hovered) {
    cardBoxShadow = isDark ? '0 20px 40px rgba(0,0,0,0.5)' : '0 20px 40px rgba(0,0,0,0.1)';
  }

  return (
    <Link
      to={`/brands/${brand.slug}`}
      className="group block overflow-hidden transition-all duration-500 hover:-translate-y-1"
      style={{
        animationDelay: `${index * 60}ms`,
        background: cardBg,
        border: cardBorder,
        boxShadow: cardBoxShadow,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <BrandCover brand={brand} imgError={imgError} hovered={hovered} setImgError={setImgError} isDark={isDark} />
      <BrandInfo brand={brand} hovered={hovered} isDark={isDark} cardBorder={cardBorder} />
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
  isDark: PropTypes.bool.isRequired,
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
        <p className="text-white/70 text-sm italic mb-6">&quot;{brand.tagline}&quot;</p>
        <div
          className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.15em] group-hover:gap-3 transition-all"
          style={{ color: 'var(--color-brand-300)' }}
        >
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
  const { themeMode, brandColor } = useTheme();
  const isDark = themeMode === 'dark';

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

  // Dynamic colors based on theme
  const bg = isDark ? '#0a0a0c' : '#ffffff';
  const bgSurface = isDark ? '#111113' : '#f9f9f9';
  const textPrimary = isDark ? '#fff' : '#111';
  const textMuted = isDark ? '#666' : '#9ca3af';
  const borderColor = isDark ? '#222' : '#f0f0f0';

  return (
    <div className="min-h-screen" style={{ background: bg }}>

      {/* ══ Page intro animation (Aristide style) ══ */}
      {introVisible && <PageIntro onComplete={() => setIntroVisible(false)} />}

      {/* ══ Interactive Brand Showcase (Aristide Style) ══ */}
      <div className="w-full h-screen flex flex-col pt-[80px]" style={{ background: '#0a0a0c' }}>
        <AristideGallery />
      </div>

      {/* ══ Header + Filter Bar ══ */}
      <div
        className="sticky top-[64px] z-20"
        style={{ background: bgSurface, borderBottom: `1px solid ${borderColor}` }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Title row */}
          <div className="flex items-end justify-between pt-8 pb-4">
            <div>
              <p
                className="text-[9px] font-black uppercase tracking-[0.25em] mb-1"
                style={{ color: textMuted }}
              >
                Thương hiệu đối tác
              </p>
              <h1
                className="text-3xl lg:text-4xl font-black uppercase tracking-tighter"
                style={{ color: textPrimary }}
              >
                Brands
              </h1>
            </div>

            {/* Search */}
            <div className="relative hidden sm:block">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5"
                style={{ color: textMuted }}
              />
              <input
                type="text"
                placeholder="Tìm thương hiệu..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2.5 text-[11px] font-semibold rounded-full transition-all w-56 outline-none"
                style={{
                  background: isDark ? '#1c1c1e' : '#fff',
                  border: `1px solid ${borderColor}`,
                  color: textPrimary,
                  boxShadow: `0 0 0 0px var(--color-brand-500)`,
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = 'var(--color-brand-500)';
                  e.target.style.boxShadow = `0 0 0 2px var(--color-brand-200)`;
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = borderColor;
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>
          </div>

          {/* Category filter */}
          <div className="flex items-center gap-1.5 pb-0 overflow-x-auto scrollbar-none">
            {brandCategories.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className="flex-shrink-0 px-4 py-2.5 text-[9px] font-black uppercase tracking-[0.15em] border-b-2 transition-all duration-200"
                  style={{
                    borderColor: isActive ? 'var(--color-brand-500)' : 'transparent',
                    color: isActive ? 'var(--color-brand-500)' : textMuted,
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ══ Grid ══ */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        {filtered.length === 0 ? (
          <div className="py-24 text-center">
            <p className="text-4xl mb-4">🔍</p>
            <p className="text-sm font-semibold uppercase tracking-wider" style={{ color: textMuted }}>
              Không tìm thấy thương hiệu
            </p>
          </div>
        ) : (
          <>
            {/* Count */}
            <p
              className="text-[10px] font-black uppercase tracking-[0.15em] mb-8"
              style={{ color: textMuted }}
            >
              {filtered.length} thương hiệu
            </p>

            {/* Brand grid */}
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-px"
              style={{ background: borderColor }}
            >
              {filtered.map((brand, i) => (
                <div key={brand.id} style={{ background: bg }}>
                  <BrandCard brand={brand} index={i} isDark={isDark} />
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* ══ Bottom CTA ══ */}
      <section
        className="py-20 px-4"
        style={{
          background: isDark
            ? `linear-gradient(135deg, #0a0a0c 0%, ${brandColor}22 100%)`
            : `linear-gradient(135deg, #f9f9f9 0%, ${brandColor}15 100%)`,
          borderTop: `1px solid ${borderColor}`,
        }}
      >
        <div className="max-w-2xl mx-auto text-center">
          <p
            className="text-[9px] font-black uppercase tracking-[0.25em] mb-4"
            style={{ color: 'var(--color-brand-400)' }}
          >
            Đối tác thương hiệu
          </p>
          <h2
            className="text-3xl lg:text-4xl font-black uppercase tracking-tighter mb-4"
            style={{ color: textPrimary }}
          >
            Muốn hợp tác với DealWear?
          </h2>
          <p
            className="text-sm leading-relaxed mb-8"
            style={{ color: textMuted }}
          >
            Chúng tôi đang tìm kiếm các thương hiệu chất lượng để mang đến những deal tốt nhất cho cộng đồng mua sắm thông minh.
          </p>
          <Link
            to="/contact"
            className="inline-flex items-center gap-3 px-8 py-4 text-[11px] font-black uppercase tracking-[0.2em] transition-all duration-300 hover:gap-4"
            style={{
              background: 'var(--color-brand-500)',
              color: '#fff',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-brand-600)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--color-brand-500)'; }}
          >
            Liên hệ hợp tác
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
