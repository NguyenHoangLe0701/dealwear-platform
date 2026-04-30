/**
 * BrandDetailPage — Individual brand page inspired by Kith.com brand pages.
 * Features: editorial hero, brand story, product grid.
 */
import { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, ChevronRight, Globe, Calendar, MapPin } from 'lucide-react';
import { brands } from '../../constants/brands';
import { useProducts } from '../../store/ProductContext';
import ProductCard from '../../components/public/ProductCard';

export default function BrandDetailPage() {
  const { slug } = useParams();
  const { products } = useProducts();
  const [imgError, setImgError] = useState(false);

  const brand = useMemo(() => brands.find((b) => b.slug === slug), [slug]);

  const brandProducts = useMemo(() => {
    if (!brand) return [];
    // Match by productIds (parse to number for safe comparison)
    const linked = (brand.productIds || [])
      .map((pid) => products.find((p) => Number(p.id) === Number(pid)))
      .filter(Boolean);
    // Fill with category-matching products if we have less than 4
    if (linked.length < 4) {
      const extra = products
        .filter(
          (p) =>
            !linked.find((l) => l.id === p.id) &&
            brand.categories.some((cat) => p.category === cat)
        )
        .slice(0, 4 - linked.length);
      const combined = [...linked, ...extra];
      // If still less than 4, fill with any products
      if (combined.length < 4) {
        const remaining = products
          .filter((p) => !combined.find((c) => c.id === p.id))
          .slice(0, 4 - combined.length);
        return [...combined, ...remaining];
      }
      return combined;
    }
    return linked;
  }, [brand, products]);

  /* ── 404 ── */
  if (!brand) {
    return (
      <div className="min-h-screen bg-white pt-[72px] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight mb-2">
            Thương hiệu không tồn tại
          </h2>
          <Link
            to="/brands"
            className="inline-flex items-center gap-2 mt-6 px-6 py-3 bg-gray-900 text-white text-[10px] font-black uppercase tracking-[0.15em] hover:bg-gray-700 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Về danh sách brand
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">

      {/* ══ Hero — Full bleed ══ */}
      <div className="relative w-full" style={{ height: '70vh', minHeight: 480 }}>
        {!imgError ? (
          <img
            src={brand.coverImage}
            alt={brand.name}
            className="absolute inset-0 w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="absolute inset-0" style={{ backgroundColor: brand.accentColor }} />
        )}

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/20" />

        {/* Top nav: back button */}
        <div className="absolute top-0 left-0 right-0 pt-[88px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <Link
              to="/brands"
              className="inline-flex items-center gap-2 text-white/70 hover:text-white text-[10px] font-black uppercase tracking-[0.15em] transition-colors group"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" />
              Brands
            </Link>
          </div>
        </div>

        {/* Brand identity at bottom */}
        <div className="absolute bottom-0 left-0 right-0 px-4 sm:px-6 lg:px-8 pb-12 lg:pb-16">
          <div className="max-w-7xl mx-auto">
            {/* Category pill */}
            <span
              className="inline-block px-3 py-1 text-[9px] font-black uppercase tracking-[0.2em] rounded-full mb-5 text-white"
              style={{ backgroundColor: brand.accentColor + '99', backdropFilter: 'blur(8px)' }}
            >
              {brand.category}
            </span>

            {/* Brand name — massive Kith-style */}
            <h1 className="text-6xl sm:text-7xl lg:text-[8rem] font-black text-white uppercase tracking-tighter leading-none mb-4">
              {brand.name}
            </h1>

            <p className="text-white/60 text-base italic">&ldquo;{brand.tagline}&rdquo;</p>
          </div>
        </div>
      </div>

      {/* ══ Brand Meta Bar ══ */}
      <div className="border-b border-gray-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <div className="flex flex-wrap items-center gap-8">
            <div className="flex items-center gap-2 text-gray-500">
              <MapPin className="w-3.5 h-3.5" />
              <span className="text-[10px] font-black uppercase tracking-[0.15em]">{brand.origin}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-500">
              <Calendar className="w-3.5 h-3.5" />
              <span className="text-[10px] font-black uppercase tracking-[0.15em]">Est. {brand.founded}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-500">
              <Globe className="w-3.5 h-3.5" />
              <span className="text-[10px] font-black uppercase tracking-[0.15em]">
                {brand.categories.join(' · ')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ══ Brand Story ══ */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-16 lg:gap-24 items-start">

          {/* Left: label */}
          <div className="lg:sticky lg:top-[140px]">
            <p className="text-[9px] font-black uppercase tracking-[0.25em] text-gray-400 mb-3">
              Giới thiệu
            </p>
            <div
              className="w-12 h-1 rounded-full mb-6"
              style={{ backgroundColor: brand.accentColor }}
            />
            <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tight leading-tight">
              Câu chuyện thương hiệu
            </h2>
          </div>

          {/* Right: description */}
          <div>
            <p className="text-lg text-gray-600 leading-relaxed mb-8">
              {brand.description}
            </p>
            <div className="grid grid-cols-3 gap-6 pt-8 border-t border-gray-100">
              {[
                { label: 'Thành lập', value: brand.founded },
                { label: 'Xuất xứ', value: brand.origin },
                { label: 'Danh mục', value: brand.categories.length.toString() + '+' },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="text-2xl lg:text-3xl font-black text-gray-900">{stat.value}</p>
                  <p className="text-[9px] font-black uppercase tracking-[0.15em] text-gray-400 mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ══ Products ══ */}
      {brandProducts.length > 0 && (
        <section className="border-t border-gray-100 bg-[#F5F1EC] py-16 lg:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

            {/* Section header */}
            <div className="flex items-end justify-between mb-12 lg:mb-16">
              <div>
                <p className="text-[9px] font-black uppercase tracking-[0.25em] text-gray-400 mb-2">
                  {brand.name} × DealWear
                </p>
                <h2 className="text-2xl lg:text-3xl font-black text-gray-900 uppercase tracking-tighter">
                  Deal nổi bật
                </h2>
              </div>
              <Link
                to={`/products?brand=${encodeURIComponent(brand.name)}`}
                className="hidden sm:flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.15em] text-gray-400 hover:text-gray-900 transition-colors group"
              >
                Xem tất cả
                <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-12 lg:gap-x-7 lg:gap-y-14">
              {brandProducts.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ══ More Brands ══ */}
      <section className="py-16 lg:py-20 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-[9px] font-black uppercase tracking-[0.25em] text-gray-400 mb-2">Khám phá thêm</p>
              <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tighter">Other Brands</h2>
            </div>
            <Link
              to="/brands"
              className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.15em] text-gray-400 hover:text-gray-900 transition-colors group"
            >
              Tất cả brands
              <ArrowLeft className="w-3 h-3 rotate-180 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-px bg-gray-100">
            {brands
              .filter((b) => b.slug !== slug)
              .slice(0, 5)
              .map((b) => (
                <Link
                  key={b.id}
                  to={`/brands/${b.slug}`}
                  className="group bg-white overflow-hidden"
                >
                  <div className="relative overflow-hidden bg-gray-100" style={{ aspectRatio: '4/3' }}>
                    <img
                      src={b.coverImage}
                      alt={b.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
                  </div>
                  <div className="p-4">
                    <p className="text-[10px] font-black uppercase tracking-[0.12em] text-gray-700 group-hover:text-gray-900 transition-colors">
                      {b.name}
                    </p>
                    <p className="text-[8px] text-gray-400 mt-0.5 uppercase tracking-wide">{b.origin}</p>
                  </div>
                </Link>
              ))}
          </div>
        </div>
      </section>

    </div>
  );
}
