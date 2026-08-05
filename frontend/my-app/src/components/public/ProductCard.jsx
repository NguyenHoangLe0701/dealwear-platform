import { useState, useContext } from 'react';
import PropTypes from 'prop-types';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, ImageOff, ShoppingBag, Trash2, Star } from 'lucide-react';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import { formatCurrency } from '../../utils/formatters';
import { useSavedProducts } from '../../store/SavedProductsContext';
import { useProducts } from '../../store/ProductContext';
import { AuthContext } from '../../store/AuthContext';
import { prefetchProduct } from '../../services/productService';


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

const WishlistButton = ({ isSavedPage, saved, onClick, title }) => {
  let btnStyles = 'bg-white/90 backdrop-blur-sm text-gray-500 dark:text-surface-400 hover:text-rose-500 translate-y-0 opacity-100 sm:translate-y-1 sm:opacity-0 group-hover:translate-y-0 group-hover:opacity-100';
  
  if (isSavedPage) {
    btnStyles = 'bg-white dark:bg-surface-900 text-rose-500 hover:bg-rose-500 hover:text-white scale-100 hover:shadow-xl';
  } else if (saved) {
    btnStyles = 'bg-white/90 backdrop-blur-sm text-rose-500 scale-100 opacity-100 translate-y-0';
  }

  const iconClass = saved ? 'fill-rose-500 scale-110' : '';

  return (
    <button type="button"
      className={`w-9 h-9 rounded-full flex items-center justify-center shadow-md transition duration-300 ${btnStyles}`}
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
};

WishlistButton.displayName = 'WishlistButton';
WishlistButton.propTypes = {
  isSavedPage: PropTypes.bool.isRequired,
  saved: PropTypes.bool.isRequired,
  onClick: PropTypes.func.isRequired,
  title: PropTypes.string.isRequired,
};

const QuickShopButton = ({ opacity, transform, onClick }) => (
  <div
    className="absolute bottom-0 left-0 right-0 z-10 transition duration-400"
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
);

QuickShopButton.displayName = 'QuickShopButton';
QuickShopButton.propTypes = {
  opacity: PropTypes.number.isRequired,
  transform: PropTypes.string.isRequired,
  onClick: PropTypes.func.isRequired,
};

function getSecondaryImage(gallery, imageUrl) {
  if (!gallery) return null;
  try {
    const galleryArr = typeof gallery === 'string' ? JSON.parse(gallery) : gallery;
    if (Array.isArray(galleryArr) && galleryArr.length > 0) {
      return galleryArr.find(img => img && img !== imageUrl) || galleryArr[1] || null;
    }
  } catch {
    return null;
  }
  return null;
}

function getWishlistTitle(isSavedPage, saved) {
  if (isSavedPage) return 'Xóa khỏi danh sách';
  if (saved) return 'Bỏ yêu thích';
  return 'Yêu thích';
}

const ProductBadges = ({ featured, discount, isNew, isExpired }) => (
  <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
    {featured && (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-amber-400 text-gray-900 text-[10px] font-black tracking-wider rounded-full shadow-sm">
        <Star className="w-2.5 h-2.5 fill-gray-900" />
        Nổi bật
      </span>
    )}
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
);

ProductBadges.propTypes = {
  featured: PropTypes.bool,
  discount: PropTypes.number,
  isNew: PropTypes.bool,
  isExpired: PropTypes.bool,
};

const ProductImage = ({ imgError, setImgError, imageUrl, name, primaryImgClass, secondaryImage, isExpired, hovered }) => {
  if (imgError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center text-gray-300">
        <ImageOff className="w-10 h-10 mb-2" />
        <span className="text-xs font-medium tracking-wide">Chưa có ảnh</span>
      </div>
    );
  }

  return (
    <>
      <img
        src={imageUrl}
        alt={name}
        loading="lazy"
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover text-transparent transition-all duration-700 ease-out ${primaryImgClass}`}
      />
      {secondaryImage && !isExpired && (
        <img
          src={secondaryImage}
          alt={`${name} góc 2`}
          loading="lazy"
          className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
            hovered ? 'scale-108 opacity-100' : 'scale-100 opacity-0'
          }`}
        />
      )}
    </>
  );
};

ProductImage.propTypes = {
  imgError: PropTypes.bool.isRequired,
  setImgError: PropTypes.func.isRequired,
  imageUrl: PropTypes.string,
  name: PropTypes.string.isRequired,
  primaryImgClass: PropTypes.string.isRequired,
  secondaryImage: PropTypes.string,
  isExpired: PropTypes.bool.isRequired,
  hovered: PropTypes.bool.isRequired,
};

const ProductPrice = ({ price, originalPrice, discount }) => (
  <div className="flex items-center gap-2 mt-2 pt-2 border-t border-gray-100 dark:border-surface-800">
    <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">
      {formatCurrency(price)}
    </span>
    {originalPrice && originalPrice > price && (
      <span className="text-xs text-gray-400 line-through font-medium">
        {formatCurrency(originalPrice)}
      </span>
    )}
    {discount > 0 && (
      <span className="text-[11px] font-black text-rose-500 ml-auto bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 rounded-md">
        −{discount}%
      </span>
    )}
  </div>
);

ProductPrice.propTypes = {
  price: PropTypes.number.isRequired,
  originalPrice: PropTypes.number,
  discount: PropTypes.number.isRequired,
};

const ExpiredOverlay = () => (
  <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none overflow-hidden">
    <div className="absolute w-[150%] h-14 bg-white/80 backdrop-blur-md shadow-xl transform -rotate-[35deg] flex items-center justify-center border-y border-white">
      <span className="text-rose-600 font-black text-xl tracking-[0.25em] uppercase drop-shadow-sm opacity-90">
        HẾT HÀNG
      </span>
    </div>
  </div>
);

export default function ProductCard({ product, index = 0, isSavedPage = false, onRemoveClick }) {
  const navigate = useNavigate();
  const [imgError, setImgError] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [showHeartAnim, setShowHeartAnim] = useState(false);
  const { isSaved, toggleSaveProduct } = useSavedProducts();
  const { getAffiliateUrl } = useProducts();
  const { isAuthenticated } = useContext(AuthContext);

  const handleHeartClick = (e) => {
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
  };

  const { id, name, price, originalPrice, category, imageUrl, featured, categories, gallery } = product;

  const secondaryImage = getSecondaryImage(gallery, imageUrl);

  // Tên danh mục hiển thị: dùng categories[] mới nếu có, fallback về category string cũ
  const displayCategory = (categories && categories.length > 0)
    ? categories.map(c => c.name).join(', ')
    : category;

  const discount = calculateDiscount(product, originalPrice);

  const isNew = index % 7 === 0;
  const saved = isSaved(id);

  const isPartnerProduct = product.isPartner || Boolean(product.shopId) || Boolean(product.shop) || (Boolean(product.dealwearPrice) && !product.shopeeUrl);
  const detailPath = isPartnerProduct ? `/jdm-prints/${id}` : `/products/${id}`;

  const handleCardClick = () => {
    navigate(detailPath);
  };

  const handleQuickShop = async (e) => {
    e.stopPropagation();
    e.preventDefault();
    const newTab = globalThis.open('about:blank', '_blank');
    const fallback = product?.affiliateUrl || product?.shopeeUrl || 'https://shopee.vn';
    const secureLink = await getAffiliateUrl(id, fallback);
    newTab.location.href = secureLink || fallback;
  };

  const wishlistTitle = getWishlistTitle(isSavedPage, saved);

  const isTouch = globalThis.window !== undefined && 'ontouchstart' in globalThis;
  const isExpired = isExpiredProduct(product);

  const qsOpacity = (hovered || isTouch) && !isExpired ? 1 : 0;
  const qsTransform = (hovered || isTouch) && !isExpired ? 'translateY(0)' : 'translateY(8px)';

  let primaryImgClass = 'scale-100 opacity-100';
  if (isExpired) {
    primaryImgClass = 'grayscale opacity-60';
  } else if (hovered) {
    primaryImgClass = secondaryImage ? 'scale-105 opacity-0' : 'scale-108 opacity-100';
  }

  return (
    <div // NOSONAR
      role="button"
      tabIndex={0}
      className="group flex flex-col cursor-pointer outline-none border-none bg-white dark:bg-surface-900 p-3.5 rounded-3xl border border-gray-200/80 dark:border-surface-800/80 hover:border-brand-500/50 dark:hover:border-brand-400/40 hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 text-left w-full overflow-hidden"
      onClick={handleCardClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleCardClick();
        }
      }}
      onMouseEnter={() => {
        setHovered(true);
        prefetchProduct(id);
      }}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="relative overflow-hidden rounded-2xl bg-[#F0EDE8]" style={{ aspectRatio: '3/4' }}>
        <ProductImage 
          imgError={imgError} 
          setImgError={setImgError} 
          imageUrl={imageUrl} 
          name={name} 
          primaryImgClass={primaryImgClass} 
          secondaryImage={secondaryImage} 
          isExpired={isExpired} 
          hovered={hovered} 
        />

        <div
          className="absolute inset-0 bg-linear-to-t from-black/30 via-transparent to-transparent transition-opacity duration-500"
          style={{ opacity: hovered ? 1 : 0 }}
        />

        {isExpired && <ExpiredOverlay />}

        <ProductBadges featured={featured} discount={discount} isNew={isNew} isExpired={isExpired} />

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

        {!isPartnerProduct && (
          <QuickShopButton 
            opacity={qsOpacity} 
            transform={qsTransform} 
            onClick={handleQuickShop} 
          />
        )}
      </div>

      <div className="mt-3.5 flex flex-col flex-1 px-0.5">
        <p className="text-[9px] font-black uppercase tracking-[0.15em] text-gray-400 dark:text-surface-400">
          {displayCategory}
        </p>

        <Link
          to={detailPath}
          onClick={(e) => e.stopPropagation()}
          className="mt-1 text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wide leading-snug line-clamp-2 hover:text-brand-600 dark:hover:text-brand-300 transition-colors duration-200"
        >
          {name}
        </Link>

        <div className="mt-auto">
          <ProductPrice price={price} originalPrice={originalPrice} discount={discount} />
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
    affiliateUrl: PropTypes.string,
    shopeeUrl: PropTypes.string,
    isPartner: PropTypes.bool,
    shopId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    shop: PropTypes.object,
    dealwearPrice: PropTypes.number,
    discount: PropTypes.number,
    stock: PropTypes.number,
    status: PropTypes.string,
    featured: PropTypes.bool,
    gallery: PropTypes.oneOfType([PropTypes.string, PropTypes.array]),
    categories: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        name: PropTypes.string,
      })
    ),
  }).isRequired,
  index: PropTypes.number,
  isSavedPage: PropTypes.bool,
  onRemoveClick: PropTypes.func,
};
