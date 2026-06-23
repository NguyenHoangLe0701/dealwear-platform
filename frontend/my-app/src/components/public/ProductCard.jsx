import { useState, useCallback, memo, useContext } from 'react';
import PropTypes from 'prop-types';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, ImageOff, ShoppingBag, Trash2 } from 'lucide-react';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import { formatCurrency } from '../../utils/formatters';
import { useSavedProducts } from '../../store/SavedProductsContext';
import { useProducts } from '../../store/ProductContext';
import { AuthContext } from '../../store/AuthContext';


const calculateDiscount = (product, originalPrice) => {
  if (product.discount !== undefined && product.discount > 0) {
    return product.discount;
  }
  if (originalPrice) {
    return Math.round(((originalPrice - product.price) / originalPrice) * 100);
  }
  return 0;
};

const isExpiredProduct = (product) => {
  return product.stock === 0 || ['OUT_OF_STOCK', 'EXPIRED', 'HIDDEN'].includes(product.status);
};

const WishlistButton = memo(({ isSavedPage, saved, onClick, title }) => {
  let btnStyles = 'bg-white/90 backdrop-blur-sm text-gray-500 dark:text-surface-400 hover:text-rose-500 translate-y-0 opacity-100 sm:translate-y-1 sm:opacity-0 group-hover:translate-y-0 group-hover:opacity-100';
  
  if (isSavedPage) {
    btnStyles = 'bg-white dark:bg-surface-900 text-rose-500 hover:bg-rose-500 hover:text-white scale-100 hover:shadow-xl';
  } else if (saved) {
    btnStyles = 'bg-white/90 backdrop-blur-sm text-rose-500 scale-100 opacity-100 translate-y-0';
  }

  const iconClass = saved ? 'fill-rose-500 scale-110' : '';

  return (
    <button type="button"
      className={`w-9 h-9 rounded-full flex items-center justify-center shadow-md transition-all duration-300 ${btnStyles}`}
      onClick={onClick}
      title={title}
    >
      {isSavedPage ? (
        <Trash2 className="w-4 h-4" />
      ) : (
        <Heart className={`w-4 h-4 transition-transform ${iconClass}`} />
      )}
    </button>
  );
});

WishlistButton.displayName = 'WishlistButton';
WishlistButton.propTypes = {
  isSavedPage: PropTypes.bool.isRequired,
  saved: PropTypes.bool.isRequired,
  onClick: PropTypes.func.isRequired,
  title: PropTypes.string.isRequired,
};

const QuickShopButton = memo(({ opacity, transform, onClick }) => (
  <div
    className="absolute bottom-0 left-0 right-0 z-10 transition-all duration-400"
    style={{ opacity, transform }}
  >
    <button type="button"
      onClick={onClick}
      className="flex items-center justify-center gap-2 w-full py-3.5 bg-gray-900/95 backdrop-blur-sm hover:bg-gray-900 text-white text-[11px] font-black uppercase tracking-[0.12em] transition-colors duration-200"
    >
      <ShoppingBag className="w-3.5 h-3.5" />
      Mua ngay
    </button>
  </div>
));

QuickShopButton.displayName = 'QuickShopButton';
QuickShopButton.propTypes = {
  opacity: PropTypes.number.isRequired,
  transform: PropTypes.string.isRequired,
  onClick: PropTypes.func.isRequired,
};

export default function ProductCard({ product, index = 0, isSavedPage = false, onRemoveClick }) {
  const navigate = useNavigate();
  const [imgError, setImgError] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [showHeartAnim, setShowHeartAnim] = useState(false);
  const { isSaved, toggleSaveProduct } = useSavedProducts();
  const { getAffiliateUrl } = useProducts();
  const { isAuthenticated } = useContext(AuthContext);

  const handleHeartClick = useCallback((e) => {
    e.stopPropagation();
    if (isSavedPage && onRemoveClick) {
      onRemoveClick(product);
      return;
    }
    toggleSaveProduct(product);
    if (!isSaved(product.id)) {
      setShowHeartAnim(true);
      setTimeout(() => setShowHeartAnim(false), 1500);
    }
  }, [isSaved, product, toggleSaveProduct, isSavedPage, onRemoveClick]);

  const { id, name, price, originalPrice, category, imageUrl } = product;

  const discount = calculateDiscount(product, originalPrice);

  const isNew = index % 7 === 0;
  const saved = isSaved(id);

  const handleCardClick = () => {
    navigate(`/products/${id}`);
  };

  const handleQuickShop = async (e) => {
    e.stopPropagation();
    e.preventDefault();
    const newTab = globalThis.open('about:blank', '_blank');
    const secureLink = await getAffiliateUrl(id);
    if (secureLink) {
      newTab.location.href = secureLink;
    } else {
      newTab.close();
      alert("Đã có lỗi xảy ra khi tạo link bảo mật!");
    }
  };

  let wishlistTitle = 'Yêu thích';
  if (isSavedPage) {
    wishlistTitle = 'Xóa khỏi danh sách';
  } else if (saved) {
    wishlistTitle = 'Bỏ yêu thích';
  }

  const isTouch = globalThis.window !== undefined && 'ontouchstart' in globalThis;
  const isExpired = isExpiredProduct(product);

  const qsOpacity = (hovered || isTouch) && !isExpired ? 1 : 0;
  const qsTransform = (hovered || isTouch) && !isExpired ? 'translateY(0)' : 'translateY(8px)';

  return (
    <div // NOSONAR
      role="button"
      tabIndex={0}
      className="group flex flex-col cursor-pointer outline-none border-none bg-transparent p-0 text-left w-full"
      onClick={handleCardClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCardClick();
        }
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="relative overflow-hidden rounded-2xl bg-[#F0EDE8]" style={{ aspectRatio: '3/4' }}>
        {imgError ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-gray-300">
            <ImageOff className="w-10 h-10 mb-2" />
            <span className="text-xs font-medium tracking-wide">Chưa có ảnh</span>
          </div>
        ) : (
          <img
            src={imageUrl}
            alt={name}
            loading="lazy"
            onError={() => setImgError(true)}
            className={`w-full h-full object-cover transition-transform duration-700 ease-out ${isExpired ? 'grayscale opacity-60' : ''}`}
            style={{ transform: hovered && !isExpired ? 'scale(1.06)' : 'scale(1)' }}
          />
        )}

        <div
          className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent transition-opacity duration-500"
          style={{ opacity: hovered ? 1 : 0 }}
        />

        {isExpired && (
          <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none overflow-hidden">
            <div className="absolute w-[150%] h-14 bg-white/80 backdrop-blur-md shadow-xl transform -rotate-[35deg] flex items-center justify-center border-y border-white">
              <span className="text-rose-600 font-black text-xl tracking-[0.25em] uppercase drop-shadow-sm opacity-90">
                HẾT HÀNG
              </span>
            </div>
          </div>
        )}

        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {!isExpired && discount > 0 && (
            <span className="inline-flex items-center px-2.5 py-0.5 bg-rose-500 text-white text-[10px] font-black tracking-wider rounded-full shadow-sm">
              −{discount}%
            </span>
          )}
          {!isExpired && isNew && (
            <span className="inline-flex items-center px-2.5 py-0.5 bg-gray-900 text-white text-[10px] font-black tracking-wider rounded-full shadow-sm">
              NEW
            </span>
          )}
        </div>

        <div className="absolute top-3 right-3 z-10">
          {isAuthenticated && (
            <WishlistButton 
              isSavedPage={isSavedPage} 
              saved={saved} 
              onClick={handleHeartClick} 
              title={wishlistTitle} 
            />
          )}

          {showHeartAnim && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-50">
              <DotLottieReact
                src="https://lottie.host/9c8662dc-4ce9-4670-8ce9-c4e82f6ec531/1lTPr9AQvj.lottie"
                autoplay
                loop={false}
                style={{ width: 120, height: 120 }}
              />
            </div>
          )}
        </div>

        <QuickShopButton 
          opacity={qsOpacity} 
          transform={qsTransform} 
          onClick={handleQuickShop} 
        />
      </div>

      <div className="mt-3.5 flex flex-col gap-1 px-0.5">
        <p className="text-[9px] font-black uppercase tracking-[0.15em] text-gray-400">
          {category}
        </p>

        <Link
          to={`/products/${id}`}
          onClick={(e) => e.stopPropagation()}
          className="text-[13px] font-bold text-gray-900 dark:text-white uppercase tracking-wide leading-tight line-clamp-2 hover:text-gray-500 transition-colors duration-200"
        >
          {name}
        </Link>

        <div className="flex items-center gap-2 mt-1.5">
          <span className="text-[13px] font-bold text-gray-900 dark:text-white">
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
    </div>
  );
}

ProductCard.propTypes = {
  product: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
    originalPrice: PropTypes.number,
    category: PropTypes.string,
    imageUrl: PropTypes.string,
    discount: PropTypes.number,
    stock: PropTypes.number,
    status: PropTypes.string,
  }).isRequired,
  index: PropTypes.number,
  isSavedPage: PropTypes.bool,
  onRemoveClick: PropTypes.func,
};
