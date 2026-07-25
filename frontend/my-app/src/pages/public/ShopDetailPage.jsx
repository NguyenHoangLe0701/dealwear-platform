/**
 * ShopDetailPage — Individual partner shop page.
 * Redesigned with premium aesthetics consistent with DealWear brand.
 * Server-Side Pagination for handling thousands of products.
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import {
  ArrowLeft, Globe, MapPin, Phone, MessageSquare, Tag, Copy,
  CheckCheck, Search, Sparkles, ShoppingBag, Star,
  ChevronRight
} from 'lucide-react';

// Instagram SVG icon (lucide-react older versions may not include it)
function InstagramIcon({ className }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
      <circle cx="12" cy="12" r="4"/>
      <circle cx="17.5" cy="6.5" r="1.5" fill="currentColor" stroke="none"/>
    </svg>
  );
}

InstagramIcon.propTypes = {
  className: PropTypes.string,
};

import { partnerShopService } from '../../services/partnerShopService';
import { formatCurrency } from '../../utils/formatters';
import { productCategories } from '../../constants/partnerShops';

const PRODUCTS_PER_PAGE = 12;

// Internal category labels for display — hide raw system values
const HIDDEN_CATEGORIES = new Set(['INSTAGRAM_CRAWLED', 'instagram_crawled', 'UNKNOWN', 'unknown']);

function getCategoryDisplay(category) {
  if (!category || HIDDEN_CATEGORIES.has(category)) return null;
  return category;
}

// Strip emoji characters from display strings (emojis in DB should not show in hero)
function stripEmoji(str) {
  if (!str) return str;
  return str.replace(/\p{Extended_Pictographic}/gu, '').trim();
}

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

function parseProductSizes(sizesProp) {
  if (!sizesProp || typeof sizesProp !== 'string') return [];
  try {
    return JSON.parse(sizesProp);
  } catch {
    return [];
  }
}

function calculateShopPricing(product, shop) {
  const originalPrice = product.dealwearPrice || 0;
  const discountedPrice = originalPrice > 0
    ? Math.round(originalPrice * (1 - (shop?.discountPercent || 0) / 100))
    : 0;
  const savingsPercent = originalPrice > 0 && discountedPrice < originalPrice
    ? Math.round(((originalPrice - discountedPrice) / originalPrice) * 100)
    : 0;
  return { originalPrice, discountedPrice, savingsPercent };
}

const SKELETON_KEYS = [1, 2, 3, 4, 5, 6, 7, 8];

function ProductCard({ product, shop }) {
  const [hovered, setHovered] = useState(false);
  const [imgErr, setImgErr] = useState(false);
  const [copied, setCopied] = useState(false);

  const { originalPrice, discountedPrice, savingsPercent } = calculateShopPricing(product, shop);

  const displayCategory = getCategoryDisplay(product.category);
  const primaryImage = product.imageUrl || product.image || 'https://placehold.co/400x600?text=No+Image';
  const secondaryImage = getSecondaryProductImage(product, primaryImage);

  const copyCode = (e) => {
    e.preventDefault(); e.stopPropagation();
    navigator.clipboard.writeText(shop.discountCode);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  const sizes = parseProductSizes(product.sizes);

  let primaryImgClass = 'scale-100 opacity-100';
  if (hovered) {
    primaryImgClass = secondaryImage ? 'scale-105 opacity-0' : 'scale-108 opacity-100';
  }

  return (
    <Link to={`/jdm-prints/${product.id}`} className="block group h-full">
      <article
        className="group relative bg-white dark:bg-surface-800 rounded-2xl overflow-hidden transition-all duration-500 hover:shadow-2xl hover:shadow-black/20 border border-gray-100 dark:border-surface-700/50 flex flex-col h-full"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* Image */}
        <div className="relative overflow-hidden bg-[#F0EDE8] dark:bg-surface-700 shrink-0" style={{ aspectRatio: '1/1' }}>
          {imgErr ? (
            <div className="w-full h-full flex items-center justify-center">
              <ShoppingBag className="w-10 h-10 text-gray-300 dark:text-surface-500" />
            </div>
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

          {/* Dark overlay on hover */}
          <div
            className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent transition-opacity duration-300"
            style={{ opacity: hovered ? 1 : 0 }}
          />

          {/* Discount badge */}
          {savingsPercent > 0 && (
            <span className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-rose-500 text-white text-[9px] font-black tracking-wider rounded-full shadow-lg">
              -{savingsPercent}%
            </span>
          )}

          {/* Category badge — only if it's a meaningful value */}
          {displayCategory && (
            <span className="absolute top-2.5 right-2.5 px-2 py-0.5 bg-black/60 backdrop-blur-sm text-white/90 text-[8px] font-bold uppercase tracking-wider rounded-lg">
              {displayCategory}
            </span>
          )}

          {/* Hover CTA bar */}
          <div
            className="absolute bottom-0 left-0 right-0 transition-all duration-300"
            style={{ opacity: hovered ? 1 : 0, transform: hovered ? 'translateY(0)' : 'translateY(12px)' }}
          >
            <div className="flex">
              {shop.contactZalo && (
                <a
                  href={shop.contactZalo}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={e => e.stopPropagation()}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-[#0068FF]/90 backdrop-blur-sm text-white text-[9px] font-black uppercase tracking-[0.1em] hover:bg-[#0068FF] transition-colors"
                >
                  <MessageSquare className="w-3 h-3" />Zalo
                </a>
              )}
              {shop.contactMessenger && (
                <a
                  href={shop.contactMessenger}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={e => e.stopPropagation()}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-purple-600/90 backdrop-blur-sm text-white text-[9px] font-black uppercase tracking-[0.1em] hover:bg-purple-700 transition-colors"
                >
                  <MessageSquare className="w-3 h-3" />Messenger
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Info container - Compact & Equalized */}
        <div className="p-3.5 flex-1 flex flex-col justify-between">
          <div>
            <h3 className="text-[11px] font-bold text-gray-900 dark:text-white uppercase tracking-wide leading-tight line-clamp-2 mb-2 min-h-[2rem] flex items-center group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
              {product.name}
            </h3>

            <div className="space-y-1">
              <div className="flex items-end gap-2">
                {originalPrice > 0 ? (
                  <>
                    <span className="text-sm font-black text-gray-900 dark:text-white">
                      {formatCurrency(discountedPrice > 0 ? discountedPrice : originalPrice)}
                    </span>
                    {discountedPrice < originalPrice && discountedPrice > 0 && (
                      <span className="text-[9.5px] text-gray-400 line-through pb-0.5">
                        {formatCurrency(originalPrice)}
                      </span>
                    )}
                  </>
                ) : (
                  <span className="text-[10px] font-bold text-gray-400 dark:text-surface-400 italic">Liên hệ giá</span>
                )}
              </div>

              {shop.discountCode && (
                <button
                  type="button"
                  onClick={copyCode}
                  className="flex items-center gap-1 px-2 py-1 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 rounded-md text-[8.5px] font-bold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-colors w-fit"
                >
                  {copied ? (
                    <>
                      <CheckCheck className="w-2.5 h-2.5 text-emerald-500" />
                      <span>Đã copy!</span>
                    </>
                  ) : (
                    <>
                      <Tag className="w-2.5 h-2.5" />
                      <span>Mã: <strong className="font-extrabold">{shop.discountCode}</strong> (-{shop.discountPercent}%)</span>
                      <Copy className="w-2 h-2 opacity-60 ml-0.5" />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Bottom tags aligned evenly */}
          <div className="mt-2.5 pt-2 border-t border-gray-100 dark:border-surface-700/40 flex items-center justify-between min-h-[22px]">
            {sizes.length > 0 ? (
              <div className="flex items-center gap-1 flex-wrap">
                {sizes.slice(0, 5).map(s => (
                  <span key={s} className="px-1.5 py-0.5 text-[8px] font-bold text-gray-500 dark:text-surface-400 bg-gray-100 dark:bg-surface-700 rounded-md">
                    {s}
                  </span>
                ))}
                {sizes.length > 5 && (
                  <span className="px-1.5 py-0.5 text-[8px] font-bold text-gray-400 dark:text-surface-500">
                    +{sizes.length - 5}
                  </span>
                )}
              </div>
            ) : (
              <span />
            )}

            {product.seo_tags && (
              <div className="flex items-center gap-1 text-[8.5px] text-brand-600 dark:text-brand-400 font-semibold bg-brand-50 dark:bg-brand-500/10 px-1.5 py-0.5 rounded-md">
                <Sparkles className="w-2.5 h-2.5" />
                <span>AI</span>
              </div>
            )}
          </div>
        </div>
      </article>
    </Link>
  );
}

ProductCard.propTypes = {
  product: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string.isRequired,
    image: PropTypes.string,
    imageUrl: PropTypes.string,
    dealwearPrice: PropTypes.number,
    category: PropTypes.string,
    gallery: PropTypes.oneOfType([PropTypes.string, PropTypes.array]),
    sizes: PropTypes.oneOfType([PropTypes.string, PropTypes.array]),
    createdAt: PropTypes.string,
    seo_tags: PropTypes.oneOfType([PropTypes.string, PropTypes.array]),
  }).isRequired,
  shop: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    name: PropTypes.string,
    discountPercent: PropTypes.number,
    discountCode: PropTypes.string,
    contactZalo: PropTypes.string,
    contactMessenger: PropTypes.string,
  }).isRequired,
};

function ProductSkeleton() {
  return (
    <div className="rounded-2xl overflow-hidden bg-white dark:bg-surface-800 border border-gray-100 dark:border-surface-700/50 animate-pulse">
      <div className="bg-gray-200 dark:bg-surface-700" style={{ aspectRatio: '3/4' }} />
      <div className="p-4 space-y-2">
        <div className="h-3 bg-gray-200 dark:bg-surface-700 rounded w-full" />
        <div className="h-3 bg-gray-200 dark:bg-surface-700 rounded w-2/3" />
        <div className="h-4 bg-gray-100 dark:bg-surface-700/50 rounded w-1/3 mt-3" />
      </div>
    </div>
  );
}

export default function ShopDetailPage() {
  const { slug } = useParams();

  const [shop, setShop] = useState(null);
  const [loadingShop, setLoadingShop] = useState(true);
  const [shopError, setShopError] = useState(false);

  const [products, setProducts] = useState([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const pageRef = useRef(0);
  const [hasMore, setHasMore] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(false);

  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Tất cả');
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'oldest' | 'price-desc' | 'price-asc'

  const [copied, setCopied] = useState(false);

  const loaderRef = useRef(null);

  const [debouncedSearch, setDebouncedSearch] = useState('');
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(search), 500);
    return () => clearTimeout(handler);
  }, [search]);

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

  const fetchProducts = useCallback(async (isReset = false) => {
    if (!shop) return;
    setLoadingProducts(true);
    try {
      const currentPage = isReset ? 0 : pageRef.current;
      const params = { size: PRODUCTS_PER_PAGE, page: currentPage, status: 'APPROVED' };
      if (debouncedSearch) params.keyword = debouncedSearch;
      if (activeCategory !== 'Tất cả') params.category = activeCategory;

      const res = await partnerShopService.searchShopProducts(shop.id, params);
      setProducts(prev => isReset ? res.content : [...prev, ...res.content]);
      setTotalProducts(res.totalElements);
      setHasMore(!res.last);
      if (isReset) pageRef.current = 1;
      else pageRef.current += 1;
    } catch (err) {
      console.error('Lỗi khi tải sản phẩm:', err);
    }
    setLoadingProducts(false);
  }, [shop, debouncedSearch, activeCategory]);

  useEffect(() => {
    let timer;
    if (shop) timer = setTimeout(() => fetchProducts(true), 0);
    return () => timer && clearTimeout(timer);
  }, [shop, fetchProducts]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingProducts) fetchProducts(false);
      },
      { threshold: 0.1 }
    );
    if (loaderRef.current) observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [hasMore, loadingProducts, fetchProducts]);

  const copyCode = () => {
    if (!shop?.discountCode) return;
    navigator.clipboard.writeText(shop.discountCode);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  if (loadingShop) {
    return (
      <div className="min-h-dvh bg-white dark:bg-surface-900 pt-[72px] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-[3px] border-gray-200 dark:border-surface-700 border-t-brand-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">Đang tải...</p>
        </div>
      </div>
    );
  }

  if (shopError || !shop) {
    return (
      <div className="min-h-dvh bg-white dark:bg-surface-900 pt-[72px] flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <div className="w-20 h-20 bg-gray-100 dark:bg-surface-800 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag className="w-8 h-8 text-gray-400" />
          </div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight mb-2">
            Cửa hàng không tồn tại
          </h2>
          <p className="text-sm text-gray-500 dark:text-surface-400 mb-8">
            Shop này có thể đã đóng hoặc đường dẫn không chính xác.
          </p>
          <Link
            to="/shops"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-[10px] font-black uppercase tracking-[0.15em] rounded-full hover:opacity-90 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />Về danh sách shop
          </Link>
        </div>
      </div>
    );
  }

  // Detect if it's an Instagram shop
  const isInstagram = shop?.website?.includes('instagram.com');

  return (
    <div className="min-h-dvh bg-white dark:bg-surface-900">

      {/* Inline styles for custom Marquee and Mesh Glow animations */}
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        @keyframes pulseGlow {
          0%, 100% { opacity: 0.4; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.1); }
        }
        .animate-marquee-slow {
          display: flex;
          width: 200%;
          animation: marquee 25s linear infinite;
        }
        .animate-mesh-1 {
          animation: pulseGlow 8s ease-in-out infinite alternate;
        }
        .animate-mesh-2 {
          animation: pulseGlow 12s ease-in-out infinite alternate-reverse;
        }
      `}</style>

      {/* ===== HERO: DYNAMIC MESH GRADIENT + KINETIC MARQUEE ===== */}
      <div className="relative w-full overflow-hidden bg-[#0A0D14] min-h-[460px] lg:min-h-[500px] flex flex-col justify-between pt-24 pb-8">
        
        {/* Animated Mesh Gradient Glowing Orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          <div className="animate-mesh-1 absolute -top-24 -left-20 w-[450px] h-[450px] rounded-full bg-gradient-to-r from-violet-600/30 via-fuchsia-600/25 to-pink-500/20 blur-[100px]" />
          <div className="animate-mesh-2 absolute top-1/2 -right-20 w-[500px] h-[500px] rounded-full bg-gradient-to-l from-emerald-500/25 via-teal-600/20 to-cyan-500/15 blur-[120px]" />
          <div className="animate-mesh-1 absolute -bottom-32 left-1/3 w-[400px] h-[400px] rounded-full bg-gradient-to-t from-indigo-600/20 via-purple-600/20 to-transparent blur-[90px]" />
          
          {/* Subtle Grid Lines Overlay */}
          <div 
            className="absolute inset-0 opacity-[0.07]" 
            style={{
              backgroundImage: `linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)`,
              backgroundSize: '4rem 4rem'
            }} 
          />
          {/* Vignette Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A0D14]/60 via-transparent to-[#0A0D14]" />
        </div>

        {/* Kinetic Running Text Marquee Background Layer */}
        <div className="absolute top-28 left-0 right-0 overflow-hidden pointer-events-none select-none opacity-[0.06] z-0">
          <div className="animate-marquee-slow whitespace-nowrap text-[8rem] sm:text-[10rem] lg:text-[12rem] font-black uppercase tracking-tighter text-white leading-none">
            <span>{stripEmoji(shop.name)} • DEALWEAR PARTNER • HIGH-END STREETWEAR • SPECIAL DISCOUNTS • &nbsp;</span>
            <span>{stripEmoji(shop.name)} • DEALWEAR PARTNER • HIGH-END STREETWEAR • SPECIAL DISCOUNTS • &nbsp;</span>
          </div>
        </div>

        {/* Top Nav Row: Breadcrumb */}
        <div className="relative z-10 w-full mb-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Link
              to="/shops"
              className="inline-flex items-center gap-2 text-white/50 hover:text-white text-[10px] font-black uppercase tracking-[0.2em] transition-all group py-1.5 px-3 rounded-full bg-white/5 backdrop-blur-md border border-white/10"
            >
              <ArrowLeft className="w-3 h-3 transition-transform group-hover:-translate-x-1" />
              <span>Shops</span>
              <ChevronRight className="w-3 h-3 text-white/20" />
              <span className="text-white/80">{stripEmoji(shop.name)}</span>
            </Link>
          </div>
        </div>

        {/* Main Hero Header Content */}
        <div className="relative z-10 w-full">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            {/* Badges row */}
            <div className="flex flex-wrap items-center gap-2.5 mb-4">
              {shop.category && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 text-[9px] font-black uppercase tracking-[0.2em] rounded-full text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 backdrop-blur-md">
                  <Star className="w-3 h-3 fill-emerald-400/40 text-emerald-400" />
                  {shop.category}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 px-3 py-1 text-[9px] font-black uppercase tracking-[0.2em] rounded-full text-white/80 bg-white/10 border border-white/15 backdrop-blur-md">
                <Sparkles className="w-3 h-3 text-amber-400" />
                Đối tác chính thức
              </span>
            </div>

            {/* Shop Name */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl xl:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-white/95 to-white/70 uppercase tracking-tighter leading-[0.92] mb-5">
              {stripEmoji(shop.name)}
            </h1>

            {/* Shop Description */}
            {shop.description && (
              <p className="text-white/60 text-sm sm:text-base max-w-2xl mb-6 leading-relaxed font-normal">
                {shop.description}
              </p>
            )}

            {/* Actions & Promo buttons */}
            <div className="flex flex-wrap items-center gap-3">
              {shop.discountCode && (
                <button
                  type="button"
                  onClick={copyCode}
                  className="group relative inline-flex items-center gap-2.5 px-5 py-3 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 hover:from-emerald-500/30 hover:to-teal-500/30 backdrop-blur-md border border-emerald-400/40 rounded-full text-emerald-300 text-xs font-bold transition-all duration-300 hover:scale-[1.03] shadow-lg shadow-emerald-500/10"
                >
                  <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                  <Tag className="w-4 h-4 text-emerald-400" />
                  {copied ? '✓ Đã copy mã!' : `Mã giảm giá: ${shop.discountCode} (−${shop.discountPercent}%)`}
                  {!copied && <Copy className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />}
                </button>
              )}

              {shop.website && (
                <a
                  href={shop.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/20 rounded-full text-white text-xs font-bold transition-all hover:scale-[1.03]"
                >
                  {isInstagram ? <InstagramIcon className="w-4 h-4 text-pink-400" /> : <Globe className="w-4 h-4 text-cyan-400" />}
                  {isInstagram ? 'Ghé thăm Instagram' : 'Website Cửa Hàng'}
                </a>
              )}
            </div>

          </div>
        </div>
      </div>

      {/* ===== META BAR ===== */}
      <div className="border-b border-gray-100 dark:border-surface-800 bg-white dark:bg-surface-900/95 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex flex-wrap items-center gap-5 text-[10px]">
            {shop.address && (
              <div className="flex items-center gap-1.5 text-gray-500 dark:text-surface-400">
                <MapPin className="w-3.5 h-3.5" />
                <span className="font-bold uppercase tracking-wider">{shop.address}</span>
              </div>
            )}
            {shop.website && (
              <a href={shop.website} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-gray-500 dark:text-surface-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors group">
                {isInstagram ? <InstagramIcon className="w-3.5 h-3.5 group-hover:text-pink-500" /> : <Globe className="w-3.5 h-3.5" />}
                <span className="font-bold uppercase tracking-wider">{isInstagram ? 'Instagram' : 'Website'}</span>
              </a>
            )}
            {shop.contactPhone && (
              <a href={`tel:${shop.contactPhone}`}
                className="flex items-center gap-1.5 text-gray-500 dark:text-surface-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                <Phone className="w-3.5 h-3.5" />
                <span className="font-bold uppercase tracking-wider">{shop.contactPhone}</span>
              </a>
            )}
            {shop.contactZalo && (
              <a href={shop.contactZalo} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-[#0068FF] hover:opacity-80 transition-colors">
                <MessageSquare className="w-3.5 h-3.5" />
                <span className="font-bold uppercase tracking-wider">Zalo</span>
              </a>
            )}
            {shop.contactMessenger && (
              <a href={shop.contactMessenger} target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-purple-500 hover:text-purple-600 transition-colors">
                <MessageSquare className="w-3.5 h-3.5" />
                <span className="font-bold uppercase tracking-wider">Messenger</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* ===== PRODUCTS SECTION ===== */}
      <section className="bg-[#F5F1EC] dark:bg-surface-950 pt-6 pb-12 lg:pt-8 lg:pb-16 min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.25em] text-brand-600 dark:text-brand-400 mb-3 flex items-center gap-1.5">
                <span>{stripEmoji(shop.name)}</span>
                <span className="text-gray-400 dark:text-surface-600">×</span>
                <span>DEALWEAR</span>
              </p>
              <h2 className="text-3xl lg:text-4xl font-black text-gray-900 dark:text-white uppercase tracking-tighter">
                Sản phẩm
              </h2>
            </div>
            {shop.discountCode && (
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 rounded-full shrink-0 shadow-sm">
                <Tag className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  Dùng mã <strong className="font-extrabold text-emerald-800 dark:text-emerald-300">{shop.discountCode}</strong> giảm {shop.discountPercent}%
                </span>
              </div>
            )}
          </div>

          {/* Sticky Search + Filter */}
          <div className="sticky top-[49px] z-10 bg-[#F5F1EC]/90 dark:bg-surface-950/90 backdrop-blur-md pb-3 pt-1 space-y-3">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-surface-400" />
              <input
                type="text"
                value={search}
                aria-label="Tìm kiếm sản phẩm theo tên"
                onChange={e => setSearch(e.target.value)}
                placeholder="Tìm kiếm sản phẩm theo tên..."
                className="w-full pl-11 pr-4 py-3 text-sm rounded-xl bg-white dark:bg-surface-900 border border-gray-200 dark:border-surface-800 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-surface-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition shadow-sm"
              />
            </div>

            {/* Category pills */}
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1 pt-0.5">
              {productCategories.map(cat => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`shrink-0 px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-xl transition-all duration-200
                    ${activeCategory === cat
                      ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900 shadow-md shadow-black/10 scale-[1.02]'
                      : 'bg-white dark:bg-surface-800/90 text-gray-600 dark:text-surface-300 border border-gray-200/80 dark:border-surface-700/60 hover:bg-gray-50 dark:hover:bg-surface-750 hover:text-gray-900 dark:hover:text-white'
                    }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Results count & Sort */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 mt-2">
            <p className="text-xs font-bold text-gray-500 dark:text-surface-400 uppercase tracking-wider">
              Hiển thị <span className="text-gray-900 dark:text-white font-extrabold">{totalProducts}</span> sản phẩm
            </p>

            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 dark:text-surface-400 font-medium">Sắp xếp:</span>
              <select
                aria-label="Sắp xếp sản phẩm"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-white dark:bg-surface-800 border border-gray-200 dark:border-surface-700 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-800 dark:text-surface-200 focus:outline-none focus:ring-2 focus:ring-brand-500/30 cursor-pointer shadow-xs"
              >
                <option value="newest">🕒 Mới nhất</option>
                <option value="oldest">⏳ Cũ nhất</option>
                <option value="price-desc">💲 Giá: Cao ➔ Thấp</option>
                <option value="price-asc">💲 Giá: Thấp ➔ Cao</option>
              </select>
            </div>
          </div>

          {/* Product Grid */}
          {products.length === 0 && !loadingProducts ? (
            <div className="py-24 text-center">
              <div className="w-20 h-20 bg-white dark:bg-surface-800 rounded-full flex items-center justify-center mx-auto mb-5 shadow-sm">
                <Search className="w-8 h-8 text-gray-300 dark:text-surface-500" />
              </div>
              <p className="text-base font-bold text-gray-500 dark:text-surface-400 mb-1">
                Không tìm thấy sản phẩm
              </p>
              <p className="text-xs text-gray-400 dark:text-surface-500 mb-6">
                Thử thay đổi từ khóa hoặc bộ lọc danh mục
              </p>
              <button
                type="button"
                onClick={() => { setSearch(''); setActiveCategory('Tất cả'); }}
                className="px-5 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-[10px] font-black uppercase tracking-[0.15em] rounded-full hover:opacity-90 transition"
              >
                Xóa bộ lọc
              </button>
            </div>
          ) : (
            <>
              {/* Initial loading skeletons */}
              {loadingProducts && products.length === 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
                  {SKELETON_KEYS.map((k) => (
                    <ProductSkeleton key={k} />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
                  {[...products].sort((a, b) => {
                    const getTimestamp = (item) => {
                      if (item.createdAt) {
                        const t = new Date(item.createdAt).getTime();
                        if (!Number.isNaN(t)) return t;
                      }
                      return item.id ? Number(String(item.id).slice(0, 13)) : 0;
                    };
                    if (sortBy === 'newest') return getTimestamp(b) - getTimestamp(a);
                    if (sortBy === 'oldest') return getTimestamp(a) - getTimestamp(b);
                    if (sortBy === 'price-desc') return (b.dealwearPrice || 0) - (a.dealwearPrice || 0);
                    if (sortBy === 'price-asc') return (a.dealwearPrice || 0) - (b.dealwearPrice || 0);
                    return 0;
                  }).map(product => (
                    <ProductCard key={product.id} product={product} shop={shop} />
                  ))}
                </div>
              )}

              {/* Infinite Scroll Loader */}
              <div ref={loaderRef} className="mt-10 text-center py-4">
                {hasMore && (
                  <div className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-gray-900 dark:bg-surface-800 text-white text-[10px] font-black uppercase tracking-[0.15em] rounded-full shadow-lg">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Đang tải thêm...
                  </div>
                )}
                {!hasMore && products.length > 0 && (
                  <p className="text-[10px] font-bold text-gray-400 dark:text-surface-500 uppercase tracking-wider">
                    Đã hiển thị tất cả {totalProducts} sản phẩm
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
