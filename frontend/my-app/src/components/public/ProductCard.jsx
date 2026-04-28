import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingBag, Heart, Eye, Star, Flame, ImageOff } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import { useSavedProducts } from '../../store/SavedProductsContext';

export default function ProductCard({ product, index = 0 }) {
  const navigate = useNavigate();
  const [imgError, setImgError] = useState(false);
  const { isSaved, toggleSaveProduct } = useSavedProducts();
  const {
    id,
    name,
    price,
    originalPrice,
    category,
    imageUrl,
    affiliateLink,
  } = product;

  const discount = product.discount !== undefined && product.discount > 0 
    ? product.discount 
    : (originalPrice ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0);

  const isTrending = discount >= 30 || index % 5 === 0;
  const saved = isSaved(id);

  const handleImageClick = (e) => {
    if (e.target.closest('button') || e.target.closest('a')) return;
    navigate(`/products/${id}`);
  };

  const handleToggleSave = (e) => {
    e.stopPropagation();
    toggleSaveProduct(product);
  };

  return (
    <div
      className="group relative bg-white/80 backdrop-blur-md rounded-2xl overflow-hidden shadow-sm hover:shadow-[0_20px_40px_-15px_rgba(16,185,129,0.15)] transition-all duration-500 border border-gray-100 hover:border-brand-300 hover:-translate-y-1 flex flex-col h-full"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      {/* Image Container */}
      <div
        className="block relative aspect-square overflow-hidden bg-gray-50 cursor-pointer"
        onClick={handleImageClick}
        role="link"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter') navigate(`/products/${id}`); }}
      >
        {!imgError ? (
          <img
            src={imageUrl}
            alt={name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gray-100 text-gray-400">
            <ImageOff className="w-10 h-10 mb-2 opacity-50" />
            <span className="text-xs font-medium">Chưa có ảnh</span>
          </div>
        )}

        {/* Gradient overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        {/* Top Badges */}
        <div className="absolute top-3 flex flex-col gap-2 left-3">
          {discount > 0 && (
            <div className="px-2.5 py-1 bg-gradient-to-r from-rose-500 to-pink-500 text-white text-xs font-bold rounded-lg shadow-[0_0_15px_rgba(244,63,94,0.5)] border border-white/20 backdrop-blur-sm relative overflow-hidden">
              <div className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
              -{discount}%
            </div>
          )}
          {isTrending && (
            <div className="flex items-center gap-1 px-2.5 py-1 bg-gradient-to-r from-orange-500 to-amber-500 text-white text-[10px] uppercase font-bold rounded-lg shadow-lg shadow-orange-500/30">
              <Flame className="w-3 h-3 fill-white" />
              HOT
            </div>
          )}
        </div>

        {/* Category Tag */}
        <div className="absolute top-3 right-3 px-2.5 py-1 bg-white/90 backdrop-blur-md text-gray-700 text-xs font-semibold rounded-lg shadow-sm border border-gray-100">
          {category}
        </div>

        {/* Quick Actions */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-3 opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500">
          <button
            className={`w-10 h-10 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center transition-all shadow-[0_8px_16px_rgba(0,0,0,0.1)] hover:scale-110 ${saved ? 'text-rose-500' : 'text-gray-600 hover:text-rose-500'}`}
            title={saved ? "Bỏ yêu thích" : "Yêu thích"}
            onClick={handleToggleSave}
          >
            <Heart className={`w-4 h-4 ${saved ? 'fill-rose-500' : ''}`} />
          </button>
          <button
            className="w-10 h-10 bg-white/90 backdrop-blur-md rounded-full flex items-center justify-center text-gray-600 hover:text-brand-500 hover:bg-white transition-all shadow-[0_8px_16px_rgba(0,0,0,0.1)] hover:scale-110"
            title="Xem chi tiết"
            onClick={(e) => { e.stopPropagation(); navigate(`/products/${id}`); }}
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1 space-y-3">
        {/* Rating */}
        <div className="flex items-center gap-1">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              className={`w-3.5 h-3.5 ${i < 4 ? 'text-amber-400 fill-amber-400' : 'text-gray-200 fill-gray-200'}`}
            />
          ))}
          <span className="text-xs text-gray-400 ml-1">(4.8)</span>
        </div>

        {/* Product Name */}
        <Link to={`/products/${id}`} className="flex-1">
          <h3 className="font-semibold text-gray-800 text-sm leading-snug line-clamp-2 group-hover:text-brand-600 transition-colors duration-300">
            {name}
          </h3>
        </Link>

        {/* Price Row */}
        <div className="flex items-end gap-2 pb-1">
          <span className="text-lg font-extrabold text-brand-600 tracking-tight">
            {formatCurrency(price)}
          </span>
          {originalPrice && (
            <span className="text-sm text-gray-400 line-through pb-0.5">
              {formatCurrency(originalPrice)}
            </span>
          )}
        </div>

        {/* Affiliate CTA */}
        <a
          href={affiliateLink}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="relative overflow-hidden group/btn flex items-center justify-center gap-2 w-full py-2.5 bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white text-sm font-semibold rounded-xl transition-all duration-300 shadow-md shadow-brand-500/25 hover:shadow-xl hover:shadow-brand-500/40 hover:-translate-y-0.5 active:translate-y-0"
        >
          {/* Shine Effect */}
          <div className="absolute inset-0 -translate-x-full group-hover/btn:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12" />
          
          <ShoppingBag className="w-4 h-4 relative z-10" />
          <span className="relative z-10">Mua ngay</span>
        </a>
      </div>
    </div>
  );
}
