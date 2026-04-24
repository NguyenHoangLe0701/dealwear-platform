/**
 * ProductCard — Premium product card for the public storefront.
 * Features: image zoom on hover, discount badge, price display, affiliate CTA.
 */
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, Heart, Eye, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatCurrency } from '../../utils/formatters';

export default function ProductCard({ product, index = 0 }) {
  const navigate = useNavigate();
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

  const handleImageClick = (e) => {
    // Don't navigate if clicking on quick action buttons
    if (e.target.closest('button') || e.target.closest('a')) return;
    navigate(`/products/${id}`);
  };

  return (
    <div
      className="group relative bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-brand-500/10 transition-all duration-500 border border-gray-100 hover:border-brand-200"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      {/* Image Container — using div instead of Link to avoid nested <a> tags */}
      <div
        className="block relative aspect-square overflow-hidden bg-gray-50 cursor-pointer"
        onClick={handleImageClick}
        role="link"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter') navigate(`/products/${id}`); }}
      >
        <img
          src={imageUrl}
          alt={name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
        />

        {/* Gradient overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

        {/* Discount Badge */}
        {discount > 0 && (
          <div className="absolute top-3 left-3 px-2.5 py-1 bg-gradient-to-r from-rose-500 to-pink-500 text-white text-xs font-bold rounded-lg shadow-lg shadow-rose-500/30">
            -{discount}%
          </div>
        )}

        {/* Category Tag */}
        <div className="absolute top-3 right-3 px-2.5 py-1 bg-white/90 backdrop-blur-sm text-gray-700 text-xs font-medium rounded-lg">
          {category}
        </div>

        {/* Quick Actions (visible on hover) */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500">
          <button
            className="w-10 h-10 bg-white/95 backdrop-blur-sm rounded-xl flex items-center justify-center text-gray-600 hover:text-rose-500 hover:bg-white transition-all shadow-lg hover:scale-110"
            title="Yêu thích"
            onClick={(e) => e.stopPropagation()}
          >
            <Heart className="w-4 h-4" />
          </button>
          <button
            className="w-10 h-10 bg-white/95 backdrop-blur-sm rounded-xl flex items-center justify-center text-gray-600 hover:text-brand-500 hover:bg-white transition-all shadow-lg hover:scale-110"
            title="Xem chi tiết"
            onClick={(e) => { e.stopPropagation(); navigate(`/products/${id}`); }}
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        {/* Rating (static demo) */}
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
        <Link to={`/products/${id}`}>
          <h3 className="font-semibold text-gray-800 text-sm leading-snug line-clamp-2 group-hover:text-brand-600 transition-colors duration-300 cursor-pointer">
            {name}
          </h3>
        </Link>

        {/* Price Row */}
        <div className="flex items-end gap-2">
          <span className="text-lg font-bold text-brand-600">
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
          className="flex items-center justify-center gap-2 w-full py-2.5 bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white text-sm font-semibold rounded-xl transition-all duration-300 shadow-md shadow-brand-500/20 hover:shadow-lg hover:shadow-brand-500/30 hover:-translate-y-0.5 active:translate-y-0"
        >
          <ShoppingBag className="w-4 h-4" />
          Mua ngay
        </a>
      </div>
    </div>
  );
}
