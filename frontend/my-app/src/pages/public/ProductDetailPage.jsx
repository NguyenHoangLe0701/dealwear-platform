/**
 * ProductDetailPage — Allbirds-inspired product detail.
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  Heart, Share2, ChevronRight, Star,
  Truck, RotateCcw, ArrowLeft, ExternalLink,
  Package, Check, Leaf, ChevronDown,
} from 'lucide-react';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import ProductCard from '../../components/public/ProductCard';
import BuyTransitionOverlay from '../../components/public/BuyTransitionOverlay';
import { useProducts } from '../../store/ProductContext';
import { useSavedProducts } from '../../store/SavedProductsContext';
import { formatCurrency } from '../../utils/formatters';
import { MOCK_PRODUCTS as MOCK_SECONDHAND_PRODUCTS } from '../../constants/mockSecondhandProducts';
import PropTypes from 'prop-types';

/* ── Sub-components to reduce Cognitive Complexity ── */

function ProductNotFound() {
  return (
    <div className="min-h-dvh bg-white dark:bg-surface-900 pt-[72px] flex items-center justify-center">
      <Helmet>
        <title>Không tìm thấy sản phẩm | DealWear</title>
        <meta name="description" content="Sản phẩm bạn tìm kiếm không tồn tại hoặc đã bị xóa khỏi hệ thống DealWear." />
      </Helmet>
      <div className="text-center">
        <div className="w-20 h-20 rounded-full bg-[#F0EDE8] dark:bg-surface-800 flex items-center justify-center mx-auto mb-6">
          <Package className="w-9 h-9 text-gray-300 dark:text-surface-600" />
        </div>
        <h2 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-wide mb-2">
          Sản phẩm không tồn tại
        </h2>
        <p className="text-gray-400 text-sm mb-8">
          Sản phẩm bạn tìm kiếm không còn khả dụng.
        </p>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-8 py-3 bg-gray-900 text-white text-[10px] font-black uppercase tracking-[0.15em] rounded-full hover:bg-gray-700 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Quay lại
        </Link>
      </div>
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div className="min-h-dvh bg-white dark:bg-surface-900 pt-24 pb-16">
      {/* Breadcrumb Skeleton */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
        <div className="flex items-center gap-2">
          <div className="w-16 h-3 bg-gray-200 dark:bg-surface-800 rounded animate-pulse"></div>
          <span className="text-gray-300">/</span>
          <div className="w-16 h-3 bg-gray-200 dark:bg-surface-800 rounded animate-pulse"></div>
          <span className="text-gray-300">/</span>
          <div className="w-24 h-3 bg-gray-200 dark:bg-surface-800 rounded animate-pulse"></div>
        </div>
      </div>
      
      {/* Main Skeleton */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 animate-pulse">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_480px] gap-8 lg:gap-20">
          {/* Image Skeleton */}
          <div className="relative rounded-3xl bg-gray-200 dark:bg-surface-800" style={{ aspectRatio: '1/1' }}></div>
          
          {/* Info Skeleton */}
          <div className="flex flex-col gap-7">
            <div className="w-20 h-3 bg-gray-200 dark:bg-surface-800 rounded"></div>
            <div className="w-3/4 h-10 bg-gray-200 dark:bg-surface-800 rounded -mt-3"></div>
            <div className="w-1/3 h-4 bg-gray-200 dark:bg-surface-800 rounded -mt-2"></div>
            <div className="py-5 border-y border-gray-100 dark:border-surface-800">
              <div className="w-1/2 h-10 bg-gray-200 dark:bg-surface-800 rounded"></div>
            </div>
            <div className="space-y-3">
              <div className="w-full h-4 bg-gray-200 dark:bg-surface-800 rounded"></div>
              <div className="w-full h-4 bg-gray-200 dark:bg-surface-800 rounded"></div>
              <div className="w-4/5 h-4 bg-gray-200 dark:bg-surface-800 rounded"></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="h-24 bg-gray-200 dark:bg-surface-800 rounded-2xl"></div>
              <div className="h-24 bg-gray-200 dark:bg-surface-800 rounded-2xl"></div>
              <div className="h-24 bg-gray-200 dark:bg-surface-800 rounded-2xl"></div>
            </div>
            <div className="flex flex-col gap-3">
              <div className="w-full h-14 bg-gray-200 dark:bg-surface-800 rounded-full"></div>
              <div className="w-full h-14 bg-gray-200 dark:bg-surface-800 rounded-full"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ProductImageSection({ product, saved, showHeartAnim, handleHeartToggle, handleShare, copied, discount }) {
  const [selectedImg, setSelectedImg] = useState(null);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const activeImg = selectedImg || product?.imageUrl || '';

  const images = product?.imageUrls && Array.isArray(product.imageUrls) && product.imageUrls.length > 0 
    ? product.imageUrls 
    : [product?.imageUrl].filter(Boolean);

  return (
    <div className="relative">
      {/* Main image */}
      <div className="relative rounded-3xl overflow-hidden bg-[#F0EDE8] dark:bg-surface-800" style={{ aspectRatio: '1/1' }}>
        {imgError ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-300">
            <Package className="w-16 h-16 mb-3" />
            <span className="text-xs font-medium tracking-wide">Chưa có ảnh</span>
          </div>
        ) : (
          <img loading="lazy"
            src={activeImg || product.imageUrl}
            alt={product.name}
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition duration-700"
            style={{
              opacity: imgLoaded ? 1 : 0,
              transform: imgLoaded ? 'scale(1)' : 'scale(1.02)',
            }}
          />
        )}

        {/* skeleton shimmer while loading */}
        {!imgLoaded && !imgError && (
          <div className="absolute inset-0 bg-linear-to-r from-[#F0EDE8] via-[#E8E2DA] to-[#F0EDE8] dark:from-surface-800 dark:via-surface-700 dark:to-surface-800 animate-pulse" />
        )}

        {/* Badge overlay */}
        {(() => {
          if (product.isSecondhand || String(product.id).startsWith('SH-')) {
            return (
              <div className="absolute top-4 left-4 flex flex-col gap-1.5 items-start">
                <span className="px-3 py-1 bg-brand-500/90 backdrop-blur-md text-white font-bold text-[9px] uppercase tracking-widest rounded-full shadow-md">
                  ♻️ Secondhand Tuyển Chọn
                </span>
                <span className="px-3 py-1 bg-gray-900/90 backdrop-blur-md text-emerald-400 font-bold text-[9px] uppercase tracking-widest rounded-full shadow-md w-max">
                  ⚡ Auth Verified
                </span>
              </div>
            );
          }
          if (discount > 0) {
            return (
              <div className="absolute top-4 left-4">
                <span className="px-3 py-1 bg-rose-500 text-white text-[10px] font-black uppercase tracking-wider rounded-full shadow-sm">
                  −{discount}%
                </span>
              </div>
            );
          }
          return null;
        })()}

        {/* Action buttons — image overlay */}
        <div className="absolute top-4 right-4 flex flex-col gap-2">
          {/* Heart button */}
          <div className="relative">
            <button type="button"
              onClick={handleHeartToggle}
              className={`w-10 h-10 rounded-full flex items-center justify-center shadow-md transition duration-200 hover:scale-110 ${
                saved
                  ? 'bg-white/90 backdrop-blur-sm text-rose-500'
                  : 'bg-white/90 backdrop-blur-sm text-gray-500 dark:text-surface-400 hover:text-rose-500'
              }`}
              title={saved ? 'Bỏ yêu thích' : 'Yêu thích'}
            >
              <Heart className={`w-4 h-4 ${saved ? 'fill-rose-500' : ''}`} />
            </button>
            {showHeartAnim && (
              <div style={{
                position: 'absolute', top: '50%', left: '50%',
                transform: 'translate(-50%, -50%)',
                pointerEvents: 'none', zIndex: 50,
              }}>
                <DotLottieReact
                  src="https://lottie.host/9c8662dc-4ce9-4670-8ce9-c4e82f6ec531/1lTPr9AQvj.lottie"
                  autoplay loop={false}
                  style={{ width: 120, height: 120 }}
                />
              </div>
            )}
          </div>

          <button type="button"
            onClick={handleShare}
            className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-gray-500 dark:text-surface-400 hover:text-gray-900 dark:hover:text-white shadow-md transition duration-200 hover:scale-110"
            title={copied ? 'Đã sao chép!' : 'Chia sẻ'}
          >
            {copied
              ? <Check className="w-4 h-4 text-green-500" />
              : <Share2 className="w-4 h-4" />
            }
          </button>
        </div>
      </div>

      {/* Thumbnail gallery for multi-image items */}
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {images.map((imgUrl, idx) => (
            <button
              key={`${imgUrl}-${idx}`}
              type="button"
              onClick={() => {
                setSelectedImg(imgUrl);
                setImgLoaded(false);
              }}
              className={`relative aspect-square rounded-xl overflow-hidden border-2 transition ${
                activeImg === imgUrl 
                  ? 'border-emerald-600 shadow-md scale-105' 
                  : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <img loading="lazy" src={imgUrl} alt={`Thumb ${idx + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* Eco note below image */}
      <div className="mt-5 flex items-center gap-2 text-[11px] text-gray-400">
        <Leaf className="w-3.5 h-3.5 text-green-500 shrink-0" />
        <span>Sản phẩm được kiểm duyệt chất lượng trước khi đăng tải</span>
      </div>
    </div>
  );
}

ProductImageSection.propTypes = {
  product: PropTypes.object.isRequired,
  saved: PropTypes.bool,
  showHeartAnim: PropTypes.bool,
  handleHeartToggle: PropTypes.func.isRequired,
  handleShare: PropTypes.func.isRequired,
  copied: PropTypes.bool,
  discount: PropTypes.number,
};

function ProductInfoSection({ product, saved, showHeartAnim, handleHeartToggle, handleBuyNow, discount }) {
  const [showDescription, setShowDescription] = useState(false);

  return (
    <div className="lg:sticky lg:top-24 self-start flex flex-col gap-6">
      {/* Header Info */}
      <div className="flex flex-col gap-4">
        {/* Category label */}
        <div>
          <Link
            to={`/products?category=${encodeURIComponent(product.category)}`}
            className="inline-block text-[11px] font-bold uppercase tracking-[0.15em] text-gray-500 hover:text-gray-900 dark:text-surface-400 dark:hover:text-white transition-colors"
          >
            {product.category}
          </Link>
        </div>

        {/* Product name */}
        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white leading-[1.3]">
          {product.name}
        </h1>

        {/* Rating + sold or Secondhand Seller Info */}
        {(product.isSecondhand || String(product.id).startsWith('SH-')) ? (
          <div className="flex items-center flex-wrap gap-3 mt-2 p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-2xl border border-emerald-200/60 dark:border-emerald-800/40">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-gray-500 dark:text-surface-400">Người bán:</span>
              <span className="text-sm font-black text-emerald-700 dark:text-emerald-300">{product.seller?.name || 'Ký gửi DealWear'}</span>
            </div>
            <div className="w-1 h-1 rounded-full bg-emerald-300 dark:bg-emerald-700"></div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-gray-500 dark:text-surface-400">Uy tín:</span>
              <span className="px-2 py-0.5 bg-emerald-600 text-white text-xs font-black rounded-md">{product.seller?.trustScore || 95}%</span>
            </div>
            <div className="w-1 h-1 rounded-full bg-emerald-300 dark:bg-emerald-700"></div>
            <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
              ⚡ Hàng chính hãng đã kiểm định
            </div>
          </div>
        ) : (
          <div className="flex items-center flex-wrap gap-x-4 gap-y-2 mt-1">
            <div className="flex items-center gap-1.5">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span className="text-sm font-semibold text-gray-900 dark:text-white">4.8</span>
              <span className="text-sm text-gray-500 dark:text-surface-400">(256 đánh giá)</span>
            </div>
            <div className="w-1 h-1 rounded-full bg-gray-300 dark:bg-surface-600"></div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold text-gray-900 dark:text-white">1.2K</span>
              <span className="text-sm text-gray-500 dark:text-surface-400">Đã bán</span>
            </div>
          </div>
        )}
      </div>

      {/* Price block */}
      <div className="py-6 border-y border-gray-100 dark:border-surface-800">
        <div className="flex items-baseline gap-3 flex-wrap">
          <span className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white tracking-tight">
            {formatCurrency(product.price)}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-lg text-gray-400 dark:text-surface-500 line-through font-medium">
              {formatCurrency(product.originalPrice)}
            </span>
          )}
        </div>
        {discount > 0 && (
          <div className="mt-3 inline-flex items-center gap-1.5 px-2.5 py-1 bg-rose-50 dark:bg-rose-500/10 rounded-md">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
            <span className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              Tiết kiệm {formatCurrency(product.originalPrice - product.price)}
            </span>
          </div>
        )}
      </div>

      {/* Primary Action Buttons — Immediately visible right below Price */}
      <div className="flex flex-col gap-3">
        {(product.isSecondhand || String(product.id).startsWith('SH-')) ? (
          <a
            href={`https://zalo.me/${product.contactInfo || '0969581049'}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-3 w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black uppercase tracking-[0.18em] rounded-full transition duration-200 hover:-translate-y-0.5 active:translate-y-0 group shadow-xl shadow-emerald-600/25"
          >
            <span>💬 Nhắn Zalo thương lượng / Mua ngay ({product.contactInfo || '0969581049'})</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-80 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        ) : (
          <button type="button"
            onClick={() => handleBuyNow()}
            className="flex items-center justify-center gap-3 w-full py-4 bg-brand-500 hover:bg-brand-600 text-white text-[11px] font-black uppercase tracking-[0.18em] rounded-full transition duration-200 hover:-translate-y-0.5 active:translate-y-0 group shadow-xl shadow-brand-500/25"
          >
            Mua ngay
            <ExternalLink className="w-3.5 h-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </button>
        )}

        {/* Wishlist button with heart animation */}
        <div className="relative">
          <button type="button"
            onClick={handleHeartToggle}
            className={`w-full py-4 text-[11px] font-black uppercase tracking-[0.18em] rounded-full border-2 transition duration-200 flex items-center justify-center gap-2 ${
              saved
                ? 'border-rose-500 text-rose-500 bg-rose-50/10'
                : 'border-gray-200 dark:border-surface-700 text-gray-700 dark:text-surface-300 hover:border-gray-900 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-rose-500 text-rose-500' : ''}`} />
            {saved ? 'Đã yêu thích' : 'Thêm vào yêu thích'}
          </button>
          {showHeartAnim && (
            <div style={{
              position: 'absolute', top: '50%', left: '50%',
              transform: 'translate(-50%, -50%)',
              pointerEvents: 'none', zIndex: 50,
            }}>
              <DotLottieReact
                src="https://lottie.host/9c8662dc-4ce9-4670-8ce9-c4e82f6ec531/1lTPr9AQvj.lottie"
                autoplay loop={false}
                style={{ width: 140, height: 140 }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Collapsible Description Accordion */}
      {product.description && (
        <div className="border border-gray-200 dark:border-surface-800 rounded-2xl overflow-hidden transition-all duration-300">
          <button
            type="button"
            onClick={() => setShowDescription(prev => !prev)}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-gray-50 dark:hover:bg-surface-800/50 transition-colors cursor-pointer"
          >
            <span className="text-xs font-bold uppercase tracking-wider text-gray-900 dark:text-white flex items-center gap-2">
              Mô tả sản phẩm
            </span>
            <div className="flex items-center gap-1.5 text-xs font-bold text-brand-500">
              <span>{showDescription ? 'Thu gọn' : 'Xem mô tả'}</span>
              <ChevronDown 
                className={`w-4 h-4 text-brand-500 transition-transform duration-300 ${
                  showDescription ? 'rotate-180' : ''
                }`} 
              />
            </div>
          </button>

          {showDescription && (
            <div className="px-4 pb-4 pt-1 border-t border-gray-100 dark:border-surface-800">
              <p className="text-xs leading-relaxed text-gray-700 dark:text-surface-300 whitespace-pre-wrap font-sans">
                {product.description}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Feature list — 3 cam kết */}
      <div className="flex flex-col gap-3 py-3 border-t border-gray-100 dark:border-surface-800">
        {[
          { icon: Check, label: 'Cam kết 100% chính hãng' },
          { icon: Truck, label: 'Miễn phí vận chuyển toàn quốc' },
          { icon: RotateCcw, label: 'Hỗ trợ đổi trả trong 7 ngày' },
        ].map(({ icon, label }) => {
          const FeatureIcon = icon;
          return (
            <div key={label} className="flex items-center gap-3 text-xs text-gray-700 dark:text-surface-200">
              <div className="w-7 h-7 rounded-full bg-gray-100 dark:bg-surface-800 flex items-center justify-center shrink-0">
                <FeatureIcon className="w-3.5 h-3.5 text-gray-600 dark:text-surface-400" />
              </div>
              <span className="font-medium">{label}</span>
            </div>
          );
        })}
      </div>

      {/* Trust */}
      {(product.isSecondhand || String(product.id).startsWith('SH-')) ? (
        <p className="flex items-start gap-2 text-[11px] text-emerald-600 dark:text-emerald-400 leading-relaxed -mt-1 font-medium">
          <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
          Sản phẩm secondhand được kiểm định bởi DealWear. Nhắn tin qua Zalo để trao đổi chi tiết và kiểm tra thực tế với người bán.
        </p>
      ) : (
        <p className="flex items-start gap-2 text-[11px] text-gray-400 leading-relaxed -mt-1">
          <Check className="w-3.5 h-3.5 text-green-500 shrink-0 mt-0.5" />
          Bạn sẽ được chuyển sang trang đối tác để hoàn tất mua hàng an toàn.
        </p>
      )}
    </div>
  );
}

ProductInfoSection.propTypes = {
  product: PropTypes.object.isRequired,
  saved: PropTypes.bool,
  showHeartAnim: PropTypes.bool,
  handleHeartToggle: PropTypes.func.isRequired,
  handleBuyNow: PropTypes.func.isRequired,
  discount: PropTypes.number,
};

function RelatedProductsSection({ related, category }) {
  if (related.length === 0) return null;

  return (
    <section className="border-t border-gray-100 dark:border-surface-800 py-16 lg:py-20 bg-[#F5F1EC] dark:bg-surface-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="flex items-end justify-between mb-10 lg:mb-14">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-2">
              Danh mục {category}
            </p>
            <h2 className="text-2xl lg:text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tight">
              Có thể bạn thích
            </h2>
          </div>
          <Link
            to={`/products?category=${encodeURIComponent(category)}`}
            className="hidden sm:flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.15em] text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors group"
          >
            Xem thêm
            <ChevronRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-12 lg:gap-x-7 lg:gap-y-14">
          {related.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

RelatedProductsSection.propTypes = {
  related: PropTypes.array.isRequired,
  category: PropTypes.string.isRequired,
};
const getRelatedSecondhandProducts = (id, category) => {
  let allSecondhand = [];
  try {
    const stored = localStorage.getItem('dealwear_secondhand_items:v3');
    if (stored) {
      allSecondhand = JSON.parse(stored).filter(i => i.status === 'APPROVED');
    }
  } catch (err) {
    console.warn('Failed to parse secondhand items:', err);
  }
  if (allSecondhand.length === 0) {
    allSecondhand = MOCK_SECONDHAND_PRODUCTS || [];
  }
  return allSecondhand
    .filter(p => String(p.id) !== String(id) && (p.category === category || !category))
    .slice(0, 4);
};

export default function ProductDetailPage() {
  const { id }   = useParams();
  const { fetchProductByIdApi, fetchProductsApi, getAffiliateUrl } = useProducts();
  const { isSaved, toggleSaveProduct }         = useSavedProducts();

  const [copied, setCopied]       = useState(false);
  const [showTransition, setShowTransition] = useState(false);
  const [showHeartAnim, setShowHeartAnim]   = useState(false);
  
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    const loadData = async () => {
      setIsLoading(true);
      try {
        const prodRes = await fetchProductByIdApi(id);
        if (!prodRes.success || ignore) {
          if (!ignore) {
            setProduct(null);
            setIsLoading(false);
          }
          return;
        }

        const prod = prodRes.data;
        setProduct(prod);

        if (prod.isSecondhand || String(id).startsWith('SH-')) {
          const rel = getRelatedSecondhandProducts(id, prod.category);
          if (!ignore) setRelated(rel);
        } else {
          const relatedRes = await fetchProductsApi({ 
            categoryId: prod.category, 
            page: 0, 
            size: 5 
          });
          if (relatedRes.success && !ignore) {
            setRelated(relatedRes.data.content.filter(p => String(p.id) !== String(id)).slice(0, 4));
          }
        }
        if (!ignore) setIsLoading(false);
      } catch (err) {
        console.error("Failed to fetch product details", err);
        if (!ignore) setIsLoading(false);
      }
    };

    loadData();

    return () => { ignore = true; };
  }, [id, fetchProductByIdApi, fetchProductsApi]);

  const handleHeartToggle = useCallback(() => {
    if (!isSaved(product?.id)) {
      setShowHeartAnim(true);
      setTimeout(() => setShowHeartAnim(false), 1500);
    }
    toggleSaveProduct(product);
  }, [isSaved, product, toggleSaveProduct]);

  useEffect(() => {
    globalThis.scrollTo({ top: 0, behavior: 'instant' });
  }, [id]);

  const handleShare = () => {
    navigator.clipboard.writeText(globalThis.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const pendingLinkRef = useRef(null);
  const pollIntervalRef = useRef(null);

  useEffect(() => {
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, []);

  const handleBuyNow = useCallback(async () => {
    pendingLinkRef.current = null;
    setShowTransition(true);

    try {
      const url = await getAffiliateUrl(id, product);
      pendingLinkRef.current = url;
    } catch {
      pendingLinkRef.current = product?.affiliateUrl || product?.shopeeUrl || 'https://shopee.vn';
    }
  }, [id, product, getAffiliateUrl]);

  const handleTransitionDone = useCallback(() => {
    setShowTransition(false);

    const executeRedirect = (targetUrl) => {
      const finalUrl = targetUrl || product?.affiliateUrl || product?.shopeeUrl || 'https://shopee.vn';
      const newTab = globalThis.open('', '_blank');
      if (newTab) {
        newTab.opener = null;
        newTab.location.href = finalUrl;
      } else {
        globalThis.location.href = finalUrl;
      }
      pendingLinkRef.current = null;
    };

    if (pendingLinkRef.current) {
      executeRedirect(pendingLinkRef.current);
    } else {
      let attempts = 0;
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
      pollIntervalRef.current = setInterval(() => {
        attempts += 1;
        if (pendingLinkRef.current) {
          if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
          pollIntervalRef.current = null;
          executeRedirect(pendingLinkRef.current);
        } else if (attempts >= 25) {
          if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
          pollIntervalRef.current = null;
          executeRedirect(product?.affiliateUrl || product?.shopeeUrl || 'https://shopee.vn');
        }
      }, 100);
    }
  }, [product]);

  /* ── Conditional Renders ── */
  if (!isLoading && !product) return <ProductNotFound />;
  if (isLoading) return <ProductSkeleton />;

  const getDiscount = () => {
    if (product.discount > 0) return product.discount;
    if (product.originalPrice) {
      return Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
    }
    return 0;
  };
  const discount = getDiscount();

  const saved = isSaved(product.id);

  return (
    <div className="min-h-dvh bg-white dark:bg-surface-900 pt-24 pb-16 text-gray-900 dark:text-white">
      <Helmet>
        <title>{product.name} | DealWear - Thời Trang Nam Tuyển Chọn</title>
        <meta name="description" content={product.description || `Mua ${product.name} chính hãng tại DealWear. Giá tốt nhất: ${formatCurrency(product.price)}.`} />
        <meta property="og:title" content={`${product.name} - DealWear`} />
        <meta property="og:description" content={product.description || `Sản phẩm ${product.name} đang có giá tốt tại DealWear.`} />
        <meta property="og:image" content={product.imageUrl} />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      {/* ══ Breadcrumb ══ */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
        <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-surface-400 overflow-x-auto whitespace-nowrap">
          <Link to="/" className="hover:text-brand-500 transition">Trang chủ</Link>
          <span>/</span>
          <Link to="/products" className="hover:text-brand-500 transition">Sản phẩm</Link>
          {product.category && (
            <>
              <span>/</span>
              <Link
                to={`/products?category=${encodeURIComponent(product.category)}`}
                className="hover:text-brand-500 transition"
              >
                {product.category}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-gray-900 dark:text-surface-200 font-bold truncate max-w-[200px] sm:max-w-xs">{product.name}</span>
        </div>
      </div>

      {/* ══ Main Content ══ */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_480px] gap-8 lg:gap-20">
          <ProductImageSection 
            product={product}
            saved={saved}
            showHeartAnim={showHeartAnim}
            handleHeartToggle={handleHeartToggle}
            handleShare={handleShare}
            copied={copied}
            discount={discount}
          />
          <ProductInfoSection 
            product={product}
            saved={saved}
            showHeartAnim={showHeartAnim}
            handleHeartToggle={handleHeartToggle}
            handleBuyNow={handleBuyNow}
            discount={discount}
          />
        </div>
      </div>

      <RelatedProductsSection related={related} category={product.category} />

      {/* Buy transition overlay */}
      {showTransition && (
        <BuyTransitionOverlay onDone={handleTransitionDone} />
      )}
    </div>
  );
}
