/**
 * ShopDetailPage — Individual partner shop page.
 * Redesigned with premium aesthetics consistent with DealWear brand.
 * Server-Side Pagination for handling thousands of products.
 */
import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import {
  ArrowLeft, Globe, MapPin, Phone, MessageSquare, Tag, Copy,
  CheckCheck, Search, Sparkles, ShoppingBag, Star,
  ChevronRight, ChevronDown, Clock, ArrowUp, ArrowDown, Check, BadgeCheck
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
import { getCategories } from '../../services/categoryService';
import LoadingOverlay from '../../components/common/LoadingOverlay';
import Pagination from '../../components/ui/Pagination';
import { showVoucherCopySuccess } from '../../utils/toastHelpers.jsx';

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
    showVoucherCopySuccess(shop.discountCode, shop.discountPercent);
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

const SORT_OPTIONS = [
  { value: 'newest', label: 'Mới nhất', icon: Clock },
  { value: 'oldest', label: 'Cũ nhất', icon: Clock },
  { value: 'price-desc', label: 'Giá: Cao → Thấp', icon: ArrowDown },
  { value: 'price-asc', label: 'Giá: Thấp → Cao', icon: ArrowUp },
];

export default function ShopDetailPage() {
  const { slug } = useParams();

  const [shop, setShop] = useState(null);
  const [loadingShop, setLoadingShop] = useState(true);
  const [shopError, setShopError] = useState(false);

  const [products, setProducts] = useState([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [loadingProducts, setLoadingProducts] = useState(false);

  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Tất cả');
  const [categoryTree, setCategoryTree] = useState([]);
  const [activeParentCat, setActiveParentCat] = useState('Tất cả');
  const [activeChildCat, setActiveChildCat] = useState(null);
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'oldest' | 'price-desc' | 'price-asc'
  const [sortOpen, setSortOpen] = useState(false);
  const sortRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) {
        setSortOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const [copied, setCopied] = useState(false);

  const productsSectionRef = useRef(null);

  useEffect(() => {
    getCategories()
      .then(data => {
        if (Array.isArray(data)) {
          const activeOnly = data.filter(c => c.isActive === true || c.active === true);
          const map = {};
          const tree = [];
          
          activeOnly.forEach(cat => {
            map[cat.id] = { ...cat, children: [] };
          });
          
          activeOnly.forEach(cat => {
            if (cat.parentId && map[cat.parentId]) {
              map[cat.parentId].children.push(map[cat.id]);
            } else {
              tree.push(map[cat.id]);
            }
          });
          
          setCategoryTree(tree);
        }
      })
      .catch(err => {
        console.warn('Could not load dynamic categories for shop detail page:', err);
      });
  }, []);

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

  useEffect(() => {
    let active = true;
    if (!shop) return;
    queueMicrotask(() => {
      if (active) setLoadingProducts(true);
    });

    const params = { size: PRODUCTS_PER_PAGE, page: 0, status: 'APPROVED' };
    if (debouncedSearch) params.keyword = debouncedSearch;
    if (activeCategory !== 'Tất cả') params.category = activeCategory;

    partnerShopService.searchShopProducts(shop.id, params).then(res => {
      if (active) {
        setProducts(res.content || []);
        setTotalProducts(res.totalElements || 0);
        setCurrentPage(1);
        setLoadingProducts(false);
      }
    }).catch(err => {
      console.error('Lỗi khi tải sản phẩm:', err);
      if (active) setLoadingProducts(false);
    });

    return () => { active = false; };
  }, [shop, debouncedSearch, activeCategory, sortBy]);

  const handlePageChange = (newPage) => {
    if (!shop) return;
    setLoadingProducts(true);
    const params = { size: PRODUCTS_PER_PAGE, page: newPage - 1, status: 'APPROVED' };
    if (debouncedSearch) params.keyword = debouncedSearch;
    if (activeCategory !== 'Tất cả') params.category = activeCategory;

    partnerShopService.searchShopProducts(shop.id, params).then(res => {
      setProducts(res.content);
      setTotalProducts(res.totalElements);
      setCurrentPage(newPage);
      setLoadingProducts(false);
      productsSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    }).catch(err => {
      console.error('Lỗi khi tải sản phẩm:', err);
      setLoadingProducts(false);
    });
  };

  const copyCode = () => {
    if (!shop?.discountCode) return;
    navigator.clipboard.writeText(shop.discountCode);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
    showVoucherCopySuccess(shop.discountCode, shop.discountPercent);
  };

  if (loadingShop) {
    return (
      <LoadingOverlay text="ĐANG TẢI..." fullScreen={false} className="min-h-dvh pt-[72px]" />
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
      <div className="relative w-full overflow-hidden bg-gradient-to-b from-slate-100 via-white to-gray-50 dark:from-[#0A0D14] dark:via-[#0D111A] dark:to-[#0A0D14] min-h-[460px] lg:min-h-[500px] flex flex-col justify-between pt-24 pb-8 transition-colors duration-300 border-b border-gray-200/80 dark:border-surface-800/80">
        
        {/* Animated Mesh Gradient Glowing Orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
          <div className="animate-mesh-1 absolute -top-24 -left-20 w-[450px] h-[450px] rounded-full bg-gradient-to-r from-violet-400/25 via-fuchsia-400/25 to-pink-400/20 dark:from-violet-600/30 dark:via-fuchsia-600/25 dark:to-pink-500/20 blur-[100px]" />
          <div className="animate-mesh-2 absolute top-1/2 -right-20 w-[500px] h-[500px] rounded-full bg-gradient-to-l from-emerald-400/25 via-teal-400/20 to-cyan-400/15 dark:from-emerald-500/25 dark:via-teal-600/20 dark:to-cyan-500/15 blur-[120px]" />
          <div className="animate-mesh-1 absolute -bottom-32 left-1/3 w-[400px] h-[400px] rounded-full bg-gradient-to-t from-indigo-400/20 via-purple-400/20 to-transparent dark:from-indigo-600/20 dark:via-purple-600/20 blur-[90px]" />
          
          {/* Subtle Grid Lines Overlay */}
          <div 
            className="absolute inset-0 opacity-[0.05] dark:opacity-[0.07]" 
            style={{
              backgroundImage: `linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)`,
              backgroundSize: '4rem 4rem'
            }} 
          />
          {/* Vignette Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-gray-50/80 dark:from-[#0A0D14]/60 dark:via-transparent dark:to-[#0A0D14]" />
        </div>

        {/* Kinetic Running Text Marquee Background Layer */}
        <div className="absolute top-28 left-0 right-0 overflow-hidden pointer-events-none select-none opacity-[0.05] dark:opacity-[0.06] z-0">
          <div className="animate-marquee-slow whitespace-nowrap text-[8rem] sm:text-[10rem] lg:text-[12rem] font-black uppercase tracking-tighter text-gray-900 dark:text-white leading-none">
            <span>{stripEmoji(shop.name)} • DEALWEAR PARTNER • HIGH-END STREETWEAR • SPECIAL DISCOUNTS • &nbsp;</span>
            <span>{stripEmoji(shop.name)} • DEALWEAR PARTNER • HIGH-END STREETWEAR • SPECIAL DISCOUNTS • &nbsp;</span>
          </div>
        </div>

        {/* Top Nav Row: Breadcrumb */}
        <div className="relative z-10 w-full mb-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Link
              to="/shops"
              className="inline-flex items-center gap-2 text-gray-600 dark:text-white/50 hover:text-gray-900 dark:hover:text-white text-[10px] font-black uppercase tracking-[0.2em] transition-all group py-1.5 px-3.5 rounded-full bg-white/80 dark:bg-white/5 backdrop-blur-md border border-gray-200 dark:border-white/10 shadow-xs"
            >
              <ArrowLeft className="w-3 h-3 transition-transform group-hover:-translate-x-1 text-gray-500 dark:text-white/50" />
              <span>Shops</span>
              <ChevronRight className="w-3 h-3 text-gray-400 dark:text-white/20" />
              <span className="text-gray-900 dark:text-white/80 font-extrabold">{stripEmoji(shop.name)}</span>
            </Link>
          </div>
        </div>

        {/* Main Hero Header Content */}
        <div className="relative z-10 w-full">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            {/* Badges row */}
            <div className="flex flex-wrap items-center gap-2.5 mb-4">
              {shop.category && (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1 text-[9px] font-black uppercase tracking-[0.2em] rounded-full text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 backdrop-blur-md shadow-xs">
                  <Star className="w-3 h-3 fill-emerald-500/40 text-emerald-600 dark:text-emerald-400" />
                  {shop.category}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 px-3 py-1 text-[10px] font-black uppercase tracking-wider rounded-full text-[#0068FF] bg-[#0068FF]/10 border border-[#0068FF]/20 backdrop-blur-md shadow-xs">
                <BadgeCheck className="w-4 h-4 text-white fill-[#0068FF] dark:text-surface-900" />
                Đối tác chính thức
              </span>
            </div>

            {/* Shop Name */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl xl:text-8xl font-black text-gray-900 dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-r dark:from-white dark:via-white/95 dark:to-white/70 uppercase tracking-tighter leading-[0.92] mb-5">
              {stripEmoji(shop.name)}
            </h1>

            {/* Shop Description */}
            {shop.description && (
              <p className="text-gray-600 dark:text-white/60 text-sm sm:text-base max-w-2xl mb-6 leading-relaxed font-normal">
                {shop.description}
              </p>
            )}

            {/* Actions & Promo buttons */}
            <div className="flex flex-wrap items-center gap-3">
              {shop.discountCode && (
                <button
                  type="button"
                  onClick={copyCode}
                  className="group relative inline-flex items-center gap-2.5 px-5 py-3 bg-emerald-500/15 dark:bg-gradient-to-r dark:from-emerald-500/20 dark:to-teal-500/20 hover:bg-emerald-500/25 dark:hover:from-emerald-500/30 dark:hover:to-teal-500/30 backdrop-blur-md border border-emerald-500/30 dark:border-emerald-400/40 rounded-full text-emerald-800 dark:text-emerald-300 text-xs font-extrabold transition-all duration-300 hover:scale-[1.03] shadow-md shadow-emerald-500/10"
                >
                  <span className="flex h-2 w-2 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-ping" />
                  <Tag className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  {copied ? '✓ Đã copy mã!' : `Mã giảm giá: ${shop.discountCode} (−${shop.discountPercent}%)`}
                  {!copied && <Copy className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-opacity text-emerald-700 dark:text-emerald-300" />}
                </button>
              )}

              {shop.website && (
                <a
                  href={shop.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-white/90 dark:bg-white/10 hover:bg-white dark:hover:bg-white/15 backdrop-blur-md border border-gray-300 dark:border-white/20 rounded-full text-gray-900 dark:text-white text-xs font-bold transition-all hover:scale-[1.03] shadow-sm"
                >
                  {isInstagram ? <InstagramIcon className="w-4 h-4 text-pink-500 dark:text-pink-400" /> : <Globe className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />}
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
      <section ref={productsSectionRef} className="bg-gradient-to-b from-slate-50 via-gray-50 to-slate-100 dark:from-surface-950 dark:via-surface-950 dark:to-surface-950 pt-6 pb-12 lg:pt-8 lg:pb-16 min-h-[60vh] transition-colors duration-300">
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
          <div className="sticky top-[49px] z-10 bg-slate-50/90 dark:bg-surface-950/90 backdrop-blur-md pb-3 pt-1 space-y-3">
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

            {/* Parent Category Pills */}
            <div className="flex items-center gap-2.5 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none'] pb-1 pt-0.5">
              <button
                type="button"
                onClick={() => {
                  setActiveParentCat('Tất cả');
                  setActiveChildCat(null);
                  setActiveCategory('Tất cả');
                }}
                className={`shrink-0 px-5 py-2.5 text-sm font-extrabold uppercase tracking-wider rounded-full transition-all duration-200 ${
                  activeParentCat === 'Tất cả'
                    ? 'bg-gray-900 text-white shadow-md scale-[1.02] dark:bg-brand-500 dark:text-white dark:shadow-brand-500/25'
                    : 'bg-white/90 dark:bg-surface-800/80 text-gray-700 dark:text-surface-300 border border-gray-200/90 dark:border-surface-750 hover:bg-gray-100 dark:hover:bg-surface-700 shadow-xs'
                }`}
              >
                Tất cả
              </button>

              {categoryTree.map(parentCat => {
                const isParentSelected = activeParentCat?.id === parentCat.id;
                const hasChildren = parentCat.children && parentCat.children.length > 0;

                return (
                  <button
                    key={parentCat.id}
                    type="button"
                    onClick={() => {
                      if (isParentSelected) {
                        // Đóng danh mục con lại (Thu gọn)
                        setActiveParentCat('Tất cả');
                        setActiveChildCat(null);
                        setActiveCategory('Tất cả');
                      } else {
                        // Mở danh mục con ra
                        setActiveParentCat(parentCat);
                        setActiveChildCat(null);
                        setActiveCategory(parentCat.name);
                      }
                    }}
                    className={`shrink-0 px-5 py-2.5 text-sm font-extrabold uppercase tracking-wider rounded-full transition-all duration-200 flex items-center gap-2 ${
                      isParentSelected
                        ? 'bg-gray-900 text-white shadow-md scale-[1.02] dark:bg-brand-500 dark:text-white dark:shadow-brand-500/25'
                        : 'bg-white/90 dark:bg-surface-800/80 text-gray-700 dark:text-surface-300 border border-gray-200/90 dark:border-surface-750 hover:bg-gray-100 dark:hover:bg-surface-700 shadow-xs'
                    }`}
                  >
                    <span>{parentCat.name}</span>
                    {hasChildren && (
                      <ChevronDown className={`w-4 h-4 opacity-75 transition-transform duration-300 ${isParentSelected ? 'rotate-180 text-white' : 'text-gray-400 dark:text-gray-400'}`} />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Sub-category Pill Bar */}
            {activeParentCat !== 'Tất cả' && activeParentCat?.children?.length > 0 && (
              <div className="pt-2.5 border-t border-gray-200/60 dark:border-surface-800/60 animate-fade-in">
                <div className="flex items-center gap-2 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none'] py-1">
                  {/* All Items under Active Parent */}
                  <button
                    type="button"
                    onClick={() => {
                      setActiveChildCat(null);
                      setActiveCategory(activeParentCat.name);
                    }}
                    className={`shrink-0 px-4 py-2 text-xs sm:text-sm font-bold rounded-full transition-all duration-200 ${
                      activeChildCat === null
                        ? 'bg-gray-900 text-white shadow-xs font-extrabold dark:bg-brand-500/20 dark:text-brand-300 dark:border dark:border-brand-500/40'
                        : 'bg-white/90 dark:bg-surface-800/60 text-gray-700 dark:text-surface-300 border border-gray-200 dark:border-surface-700/50 hover:bg-gray-100 dark:hover:bg-surface-750 hover:text-gray-900 dark:hover:text-white shadow-xs'
                    }`}
                  >
                    Tất cả {activeParentCat.name}
                  </button>

                  {/* Children Pills */}
                  {activeParentCat.children.map(child => {
                    const isChildSelected = activeChildCat?.id === child.id;
                    return (
                      <button
                        key={child.id}
                        type="button"
                        onClick={() => {
                          setActiveChildCat(child);
                          setActiveCategory(child.name);
                        }}
                        className={`shrink-0 px-4 py-2 text-xs sm:text-sm font-bold rounded-full transition-all duration-200 flex items-center gap-1.5 ${
                          isChildSelected
                            ? 'bg-gray-900 text-white shadow-md scale-[1.02] dark:bg-brand-500 dark:text-white dark:shadow-brand-500/20 font-extrabold'
                            : 'bg-white/90 dark:bg-surface-800/60 text-gray-700 dark:text-surface-300 border border-gray-200 dark:border-surface-700/50 hover:bg-gray-100 dark:hover:bg-surface-750 hover:text-gray-900 dark:hover:text-white shadow-xs'
                        }`}
                      >
                        <span>{child.name}</span>
                        {child.productCount > 0 && (
                          <span className="text-[11px] opacity-80 font-mono">({child.productCount})</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Results count & Sort */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 mt-2">
            <p className="text-xs font-bold text-gray-500 dark:text-surface-400 uppercase tracking-wider">
              Hiển thị <span className="text-gray-900 dark:text-white font-extrabold">{totalProducts}</span> sản phẩm
            </p>

            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 dark:text-surface-400 font-medium">Sắp xếp:</span>
              
              {/* Custom Luxury Sort Dropdown */}
              <div className="relative" ref={sortRef}>
                <button
                  type="button"
                  onClick={() => setSortOpen(prev => !prev)}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-surface-800 border border-gray-200 dark:border-surface-700 text-xs font-bold text-gray-800 dark:text-surface-200 hover:border-brand-500/50 transition-all shadow-xs cursor-pointer"
                >
                  {sortBy === 'newest' && <Clock className="w-3.5 h-3.5 text-brand-400" />}
                  {sortBy === 'oldest' && <Clock className="w-3.5 h-3.5 text-surface-400 rotate-180" />}
                  {sortBy === 'price-desc' && <ArrowDown className="w-3.5 h-3.5 text-emerald-400" />}
                  {sortBy === 'price-asc' && <ArrowUp className="w-3.5 h-3.5 text-emerald-400" />}
                  <span>{SORT_OPTIONS.find(o => o.value === sortBy)?.label}</span>
                  <ChevronDown className={`w-3.5 h-3.5 text-surface-400 transition-transform duration-200 ${sortOpen ? 'rotate-180' : ''}`} />
                </button>

                {sortOpen && (
                  <div className="absolute right-0 mt-2 w-48 py-1.5 rounded-2xl bg-white dark:bg-surface-850 border border-gray-200 dark:border-surface-700/80 shadow-xl z-30 animate-fade-in backdrop-blur-xl">
                    {SORT_OPTIONS.map(opt => {
                      const isSelected = sortBy === opt.value;
                      const Icon = opt.icon;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            setSortBy(opt.value);
                            setSortOpen(false);
                          }}
                          className={`w-full px-3.5 py-2 text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-brand-500/10 text-brand-400 font-bold'
                              : 'text-gray-700 dark:text-surface-300 hover:bg-gray-100 dark:hover:bg-surface-800'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-brand-400' : 'text-surface-400'}`} />
                            <span>{opt.label}</span>
                          </div>
                          {isSelected && <Check className="w-3.5 h-3.5 text-brand-400" />}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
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
                        if (!Number.isNaN(t) && t > 0) return t;
                      }
                      if (item.created_at) {
                        const t = new Date(item.created_at).getTime();
                        if (!Number.isNaN(t) && t > 0) return t;
                      }
                      return typeof item.id === 'number' ? item.id : (Number(item.id) || 0);
                    };
                    if (sortBy === 'newest') return getTimestamp(b) - getTimestamp(a);
                    if (sortBy === 'oldest') return getTimestamp(a) - getTimestamp(b);
                    if (sortBy === 'price-desc') {
                      const pA = a.dealwearPrice || a.salePrice || a.originalPrice || a.price || 0;
                      const pB = b.dealwearPrice || b.salePrice || b.originalPrice || b.price || 0;
                      return pB - pA;
                    }
                    if (sortBy === 'price-asc') {
                      const pA = a.dealwearPrice || a.salePrice || a.originalPrice || a.price || 0;
                      const pB = b.dealwearPrice || b.salePrice || b.originalPrice || b.price || 0;
                      return pA - pB;
                    }
                    return 0;
                  }).map(product => (
                    <ProductCard key={product.id} product={product} shop={shop} />
                  ))}
                </div>
              )}

              {/* Pagination controls */}
              <Pagination
                currentPage={currentPage}
                totalPages={Math.ceil(totalProducts / PRODUCTS_PER_PAGE)}
                onPageChange={handlePageChange}
                totalElements={totalProducts}
                pageSize={PRODUCTS_PER_PAGE}
                className="mt-5 pt-1"
              />
            </>
          )}
        </div>
      </section>
    </div>
  );
}
