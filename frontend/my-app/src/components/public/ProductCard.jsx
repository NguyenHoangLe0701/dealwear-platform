import { useState, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, ImageOff, ShoppingBag, Trash2 } from 'lucide-react';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import { formatCurrency } from '../../utils/formatters';
import { useSavedProducts } from '../../store/SavedProductsContext';
import { useProducts } from '../../store/ProductContext';

export default function ProductCard({ product, index = 0, isSavedPage = false, onRemoveClick }) {
  const navigate = useNavigate();
  const [imgError, setImgError] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [showHeartAnim, setShowHeartAnim] = useState(false);
  const { isSaved, toggleSaveProduct } = useSavedProducts();
  const { getAffiliateUrl } = useProducts();

  const handleHeartClick = useCallback((e) => {
    e.stopPropagation();
    if (isSavedPage && onRemoveClick) {
      onRemoveClick(product);
      return;
    }
    toggleSaveProduct(product);
    // Only show animation when ADDING to favorites (not removing)
    if (!isSaved(product.id)) {
      setShowHeartAnim(true);
      setTimeout(() => setShowHeartAnim(false), 1500);
    }
  }, [isSaved, product, toggleSaveProduct, isSavedPage, onRemoveClick]);

  const { id, name, price, originalPrice, category, imageUrl, affiliateLink } = product;

  const discount =
    product.discount !== undefined && product.discount > 0
      ? product.discount
      : originalPrice
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;

  const isNew = index % 7 === 0;
  const saved = isSaved(id);

  const handleCardClick = (e) => {
    if (e.target.closest('button') || e.target.closest('a')) return;
    navigate(`/products/${id}`);
  };

  return (
    <article
      className="group flex flex-col cursor-pointer outline-none"
      role="button"
      tabIndex={0}
      style={{ animationDelay: `${index * 60}ms` }}
      onClick={handleCardClick}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleCardClick(e); }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* ── Image ── */}
      <div className="relative overflow-hidden rounded-2xl bg-[#F0EDE8]" style={{ aspectRatio: '3/4' }}>

        {!imgError ? (
          <img
            src={imageUrl}
            alt={name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-700 ease-out"
            style={{ transform: hovered ? 'scale(1.06)' : 'scale(1)' }}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-300">
            <ImageOff className="w-10 h-10 mb-2" />
            <span className="text-xs font-medium tracking-wide">Chưa có ảnh</span>
          </div>
        )}

        {/* dark gradient bottom */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent transition-opacity duration-500"
          style={{ opacity: hovered ? 1 : 0 }}
        />

        {/* Badges top-left */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {discount > 0 && (
            <span className="inline-flex items-center px-2.5 py-0.5 bg-rose-500 text-white text-[10px] font-black tracking-wider rounded-full shadow-sm">
              −{discount}%
            </span>
          )}
          {isNew && (
            <span className="inline-flex items-center px-2.5 py-0.5 bg-gray-900 text-white text-[10px] font-black tracking-wider rounded-full shadow-sm">
              NEW
            </span>
          )}
        </div>

        {/* Wishlist top-right */}
        <div className="absolute top-3 right-3 z-10">
          <button
            className={`w-9 h-9 rounded-full flex items-center justify-center shadow-md transition-all duration-300 ${
              isSavedPage
                ? 'bg-white text-rose-500 hover:bg-rose-500 hover:text-white scale-100 hover:shadow-xl'
                : saved
                ? 'bg-white/90 backdrop-blur-sm text-rose-500 scale-100 opacity-100 translate-y-0'
                : 'bg-white/90 backdrop-blur-sm text-gray-500 hover:text-rose-500 translate-y-0 opacity-100 sm:translate-y-1 sm:opacity-0 group-hover:translate-y-0 group-hover:opacity-100'
            }`}
            onClick={handleHeartClick}
            title={isSavedPage ? 'Xóa khỏi danh sách' : saved ? 'Bỏ yêu thích' : 'Yêu thích'}
          >
            {isSavedPage ? (
              <Trash2 className="w-4 h-4" />
            ) : (
              <Heart className={`w-4 h-4 transition-transform ${saved ? 'fill-rose-500 scale-110' : ''}`} />
            )}
          </button>

          {/* Heart Lottie — floats above button when favorited */}
          {showHeartAnim && (
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                pointerEvents: 'none',
                zIndex: 50,
              }}
            >
              <DotLottieReact
                src="https://lottie.host/9c8662dc-4ce9-4670-8ce9-c4e82f6ec531/1lTPr9AQvj.lottie"
                autoplay
                loop={false}
                style={{ width: 120, height: 120 }}
              />
            </div>
          )}
        </div>

        {/* Quick Shop — slide up from bottom */}
        <div
          className="absolute bottom-0 left-0 right-0 z-10 transition-all duration-400"
          style={{
            opacity: hovered ? 1 : (typeof window !== 'undefined' && 'ontouchstart' in window ? 1 : 0),
            transform: hovered ? 'translateY(0)' : (typeof window !== 'undefined' && 'ontouchstart' in window ? 'translateY(0)' : 'translateY(8px)'),
          }}
        >
          <button
            onClick={async (e) => {
              e.stopPropagation();
              e.preventDefault();
              const newTab = window.open('about:blank', '_blank');
              const secureLink = await getAffiliateUrl(id);
              if (secureLink) {
                newTab.location.href = secureLink;
              } else {
                newTab.close();
                alert("Đã có lỗi xảy ra khi tạo link bảo mật!");
              }
            }}
            className="flex items-center justify-center gap-2 w-full py-3.5 bg-gray-900/95 backdrop-blur-sm hover:bg-gray-900 text-white text-[11px] font-black uppercase tracking-[0.12em] transition-colors duration-200"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Mua ngay
          </button>
        </div>
      </div>

      {/* ── Info ── */}
      <div className="mt-3.5 flex flex-col gap-1 px-0.5">
        <p className="text-[9px] font-black uppercase tracking-[0.15em] text-gray-400">
          {category}
        </p>

        <Link
          to={`/products/${id}`}
          onClick={(e) => e.stopPropagation()}
          className="text-[13px] font-bold text-gray-900 uppercase tracking-wide leading-tight line-clamp-2 hover:text-gray-500 transition-colors duration-200"
        >
          {name}
        </Link>

        <div className="flex items-center gap-2 mt-1.5">
          <span className="text-[13px] font-bold text-gray-900">
            {formatCurrency(price)}
          </span>
          {originalPrice && originalPrice > price && (
            <span className="text-[12px] text-gray-400 line-through font-medium">
              {formatCurrency(originalPrice)}
            </span>
          )}
          {discount > 0 && (
            <span className="text-[10px] font-black text-rose-500 ml-auto">
              −{discount}%
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
