import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Sparkles, 
  Tag, 
  MessageSquare, 
  ExternalLink,
  ChevronDown,
  ShieldCheck,
  Camera,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  X
} from 'lucide-react';
import { useShops } from '../../store/ShopContext';
import { formatCurrency } from '../../utils/formatters';
import api from '../../services/api';
import ProductContactModal from '../../components/public/ProductContactModal';
import auagptImg from '../../image/auagpt.jpg';

const MotionDiv = motion.div;
const MotionImg = motion.img;

function parseProductSizesList(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      return raw.split(',').map(s => s.trim()).filter(Boolean);
    }
  }
  return [];
}

function findProductInShops(shops, productId) {
  if (!shops || !productId) return null;
  for (const shop of shops) {
    if (!shop.products) continue;
    const found = shop.products.find(p => p.id?.toString() === productId);
    if (found) {
      return { product: found, shop };
    }
  }
  return null;
}

/* Sub-component: Vlog Editorial Gallery */
function VlogEditorialGallery({ mainImage, thumbnails, setMainImage, setLightboxIndex, setLightboxOpen, productName }) {
  return (
    <div className="space-y-4">
      {/* Main Hero Photo Container */}
      <button 
        type="button"
        className="w-full relative text-left rounded-3xl overflow-hidden bg-black border border-purple-500/30 aspect-[3/4] shadow-2xl shadow-purple-950/40 group cursor-pointer block"
        onClick={() => {
          const idx = thumbnails.indexOf(mainImage);
          setLightboxIndex(Math.max(0, idx));
          setLightboxOpen(true);
        }}
      >
        <MotionImg 
          key={mainImage}
          initial={{ opacity: 0.85, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          src={mainImage || 'https://placehold.co/600x800?text=No+Image'} 
          alt={productName} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20 opacity-70 group-hover:opacity-40 transition-opacity duration-300" />
        
        {/* Photo Counter Badge */}
        <div className="absolute top-4 left-4 bg-black/70 backdrop-blur-md border border-white/20 text-white text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-lg">
          <Camera className="w-3.5 h-3.5 text-purple-400" />
          <span>LOOKBOOK {thumbnails.indexOf(mainImage) + 1} / {thumbnails.length}</span>
        </div>

        {/* Fullscreen Zoom Button */}
        <div className="absolute bottom-4 right-4 bg-purple-600/90 hover:bg-purple-500 backdrop-blur-md text-white p-3 rounded-2xl shadow-lg transition-transform group-hover:scale-110 flex items-center gap-1.5 text-xs font-bold">
          <Maximize2 className="w-4 h-4" />
          <span>Phóng to</span>
        </div>
      </button>

      {/* Horizontal Filmstrip / Gallery Thumbnails */}
      {thumbnails.length > 1 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-purple-400 flex items-center gap-1.5">
              <Sparkles className="w-3 h-3" /> BỘ ẢNH CHỤP LOOKBOOK ({thumbnails.length} ẢNH)
            </span>
            <span className="text-[10px] text-surface-400">Nhấp để xem chi tiết</span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2 pt-1 scrollbar-thin scrollbar-thumb-purple-900/40">
            {thumbnails.map((img, idx) => (
              <button 
                type="button"
                key={img}
                onClick={() => setMainImage(img)}
                className={`aspect-[3/4] w-20 shrink-0 rounded-2xl overflow-hidden border-2 transition-all cursor-pointer relative group/thumb ${
                  mainImage === img 
                    ? 'border-purple-500 ring-2 ring-purple-500/50 scale-105 shadow-lg shadow-purple-500/30' 
                    : 'border-surface-800 opacity-60 hover:opacity-100 hover:border-purple-400/50'
                }`}
              >
                <img loading="lazy" src={img} alt={`lookbook-${idx}`} className="w-full h-full object-cover" />
                <span className="absolute bottom-1 right-1 text-[8px] font-mono font-bold bg-black/80 text-white px-1.5 py-0.5 rounded-md border border-white/10">#{idx+1}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

VlogEditorialGallery.propTypes = {
  mainImage: PropTypes.string,
  thumbnails: PropTypes.array.isRequired,
  setMainImage: PropTypes.func.isRequired,
  setLightboxIndex: PropTypes.func.isRequired,
  setLightboxOpen: PropTypes.func.isRequired,
  productName: PropTypes.string,
};

/* Sub-component: Standard E-Commerce Product Gallery */
function StandardProductGallery({ mainImage, thumbnails, setMainImage, productName, shopPrice, dealwearPrice }) {
  const hasDiscount = shopPrice > dealwearPrice && dealwearPrice > 0;
  const discountPercent = hasDiscount ? Math.round(((shopPrice - dealwearPrice) / shopPrice) * 100) : 0;

  return (
    <div className="flex flex-col-reverse sm:flex-row gap-4">
      {thumbnails.length > 1 && (
        <div className="flex sm:flex-col gap-2 overflow-x-auto sm:overflow-y-auto w-full sm:w-20 shrink-0 scrollbar-none">
          {thumbnails.map((img) => (
            <button 
              type="button"
              key={img}
              onClick={() => setMainImage(img)}
              className={`aspect-[3/4] w-16 sm:w-full rounded-xl overflow-hidden border-2 transition ${
                mainImage === img ? 'border-brand-500 shadow-md ring-2 ring-brand-500/20' : 'border-gray-200 dark:border-surface-800 opacity-70 hover:opacity-100'
              }`}
            >
              <img loading="lazy" src={img} alt="thumb" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}

      <div className="flex-1 relative rounded-3xl overflow-hidden bg-gray-100 dark:bg-surface-900 border border-gray-200/80 dark:border-surface-800/80 aspect-[3/4] shadow-xl">
        <MotionImg 
          key={mainImage}
          initial={{ opacity: 0.8, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          src={mainImage || 'https://placehold.co/600x800?text=No+Image'} 
          alt={productName} 
          className="w-full h-full object-cover"
        />
        {hasDiscount && (
          <span className="absolute top-4 left-4 bg-rose-500 text-white text-xs font-black px-3 py-1 rounded-full shadow-lg">
            -{discountPercent}%
          </span>
        )}
      </div>
    </div>
  );
}

StandardProductGallery.propTypes = {
  mainImage: PropTypes.string,
  thumbnails: PropTypes.array.isRequired,
  setMainImage: PropTypes.func.isRequired,
  productName: PropTypes.string,
  shopPrice: PropTypes.number,
  dealwearPrice: PropTypes.number,
};

/* Sub-component: Lightbox Fullscreen Modal */
function LightboxModal({ lightboxOpen, setLightboxOpen, thumbnails, lightboxIndex, setLightboxIndex, setMainImage }) {
  if (!lightboxOpen) return null;

  const currentImg = thumbnails[lightboxIndex] || thumbnails[0];

  const handlePrev = () => {
    const newIdx = (lightboxIndex - 1 + thumbnails.length) % thumbnails.length;
    setLightboxIndex(newIdx);
    setMainImage(thumbnails[newIdx]);
  };

  const handleNext = () => {
    const newIdx = (lightboxIndex + 1) % thumbnails.length;
    setLightboxIndex(newIdx);
    setMainImage(thumbnails[newIdx]);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-2xl flex items-center justify-center p-4">
      <button
        type="button"
        onClick={() => setLightboxOpen(false)}
        className="absolute top-6 right-6 p-3 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition cursor-pointer z-10"
        aria-label="Đóng xem ảnh"
      >
        <X className="w-6 h-6" />
      </button>

      {thumbnails.length > 1 && (
        <>
          <button
            type="button"
            onClick={handlePrev}
            className="absolute left-6 p-3 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition cursor-pointer z-10"
            aria-label="Ảnh trước"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="absolute right-6 p-3 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition cursor-pointer z-10"
            aria-label="Ảnh sau"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}

      <div className="max-w-4xl max-h-[85vh] relative flex flex-col items-center">
        <img
          src={currentImg}
          alt="fullscreen lookbook"
          className="max-h-[80vh] w-auto object-contain rounded-2xl shadow-2xl border border-white/10"
        />
        <span className="mt-4 text-xs font-mono text-purple-300 font-bold bg-purple-950/80 px-4 py-1.5 rounded-full border border-purple-500/30">
          📸 Lookbook #{lightboxIndex + 1} / {thumbnails.length}
        </span>
      </div>
    </div>
  );
}

LightboxModal.propTypes = {
  lightboxOpen: PropTypes.bool.isRequired,
  setLightboxOpen: PropTypes.func.isRequired,
  thumbnails: PropTypes.array.isRequired,
  lightboxIndex: PropTypes.number.isRequired,
  setLightboxIndex: PropTypes.func.isRequired,
  setMainImage: PropTypes.func.isRequired,
};

/* Sub-component: Related Products Grid */
function RelatedProductsSection({ relatedProducts, isVlog, shopName, shopSlug }) {
  if (!relatedProducts || relatedProducts.length === 0) return null;

  return (
    <div className="mt-20 pt-10 border-t border-gray-200 dark:border-surface-800">
      <div className="flex items-center justify-between mb-8">
        <div>
          <span className={`text-[10px] font-black uppercase tracking-widest block mb-1 ${isVlog ? 'text-purple-400' : 'text-brand-500'}`}>Cùng cửa hàng</span>
          <h3 className="text-xl lg:text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">
            {isVlog ? `Lookbook & Vlog khác từ ${shopName}` : `Sản phẩm khác từ ${shopName}`}
          </h3>
        </div>
        {shopSlug && (
          <Link to={`/shops/${shopSlug}`} className="text-xs font-bold text-brand-500 hover:underline">
            Xem tất cả ➔
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {relatedProducts.map(rel => (
          <Link to={`/jdm-prints/${rel.id}`} key={rel.id} className="group bg-white dark:bg-surface-900 border border-gray-200/80 dark:border-surface-800/80 rounded-2xl overflow-hidden transition duration-300 shadow-sm hover:shadow-md">
            <div className="aspect-[3/4] overflow-hidden bg-gray-100 dark:bg-surface-800 relative">
              <img loading="lazy" src={rel.imageUrl} alt={rel.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
              {(rel.category || '').toUpperCase() === 'VLOG' && (
                <span className="absolute top-2 left-2 bg-purple-600/90 text-white text-[9px] font-black uppercase px-2 py-0.5 rounded-full">Vlog</span>
              )}
            </div>
            <div className="p-3.5">
              <h4 className="text-xs font-bold text-gray-900 dark:text-white line-clamp-1 group-hover:text-brand-500 transition">{rel.name}</h4>
              {(rel.category || '').toUpperCase() !== 'VLOG' && (
                <p className="text-xs font-black text-brand-500 mt-1">{formatCurrency(rel.dealwearPrice || rel.price)}</p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

RelatedProductsSection.propTypes = {
  relatedProducts: PropTypes.array.isRequired,
  isVlog: PropTypes.bool.isRequired,
  shopName: PropTypes.string.isRequired,
  shopSlug: PropTypes.string,
};

function resolveShopLogo(shopLogo, shopSlug) {
  if (!shopLogo && !shopSlug) return null;
  if (shopLogo && (shopLogo.includes('auagpt') || shopLogo.startsWith('/src/image/'))) return auagptImg;
  if (shopSlug === 'aphiau-garments' || shopSlug === 'au-agpt') return auagptImg;
  if (shopLogo && (shopLogo.startsWith('http://') || shopLogo.startsWith('https://') || shopLogo.startsWith('data:'))) return shopLogo;
  return null;
}

/* Sub-component: Shop Brand Badge */
function ShopBrandBadge({ shopLogo, shopName, shopSlug }) {
  const [imgErr, setImgErr] = useState(false);
  const resolvedLogo = resolveShopLogo(shopLogo, shopSlug);

  return (
    <div className="flex items-center justify-between border-b border-gray-100 dark:border-surface-800/80 pb-4">
      <div className="flex items-center gap-3">
        {resolvedLogo && !imgErr ? (
          <img 
            src={resolvedLogo} 
            alt={shopName} 
            onError={() => setImgErr(true)}
            className="w-10 h-10 rounded-full object-cover shadow-md border border-purple-500/30 shrink-0" 
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-600 to-purple-600 flex items-center justify-center text-white font-black text-sm shadow-md shrink-0">
            {shopName.charAt(0).toUpperCase()}
          </div>
        )}
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-black uppercase tracking-wider text-gray-900 dark:text-white">{shopName}</span>
            <ShieldCheck className="w-3.5 h-3.5 text-brand-500" />
          </div>
          <span className="text-[10px] text-gray-500 dark:text-surface-400">Đối tác xác thực trên DealWear</span>
        </div>
      </div>
      {shopSlug && (
        <Link 
          to={`/shops/${shopSlug}`}
          className="inline-flex items-center gap-1 text-xs font-bold text-brand-500 hover:text-brand-400 bg-brand-500/10 px-3 py-1.5 rounded-full transition"
        >
          <span>Ghé Shop</span>
          <ExternalLink className="w-3 h-3" />
        </Link>
      )}
    </div>
  );
}

ShopBrandBadge.propTypes = {
  shopLogo: PropTypes.string,
  shopName: PropTypes.string.isRequired,
  shopSlug: PropTypes.string,
};

/* Sub-component: Voucher Discount Card */
function VoucherDiscountCard({ discountCode, discountPercent, copyDiscountCode, copiedCode }) {
  if (!discountCode) return null;
  return (
    <div className="bg-gradient-to-r from-brand-500/10 via-purple-500/10 to-transparent border border-brand-500/20 dark:border-brand-500/30 rounded-2xl p-4 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-brand-500/20 flex items-center justify-center text-brand-500 shrink-0">
          <Tag className="w-4 h-4" />
        </div>
        <div>
          <span className="text-xs font-bold text-gray-900 dark:text-white block">
            Ưu đãi độc quyền giảm {discountPercent}%
          </span>
          <span className="text-[11px] text-gray-500 dark:text-surface-400 block">
            Mã: <code className="font-mono font-bold text-brand-500">{discountCode}</code>
          </span>
        </div>
      </div>
      <button
        type="button"
        onClick={copyDiscountCode}
        className="px-3.5 py-1.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold transition shadow-md shrink-0"
      >
        {copiedCode ? 'Đã sao chép!' : 'Sao chép mã'}
      </button>
    </div>
  );
}

VoucherDiscountCard.propTypes = {
  discountCode: PropTypes.string,
  discountPercent: PropTypes.number,
  copyDiscountCode: PropTypes.func.isRequired,
  copiedCode: PropTypes.bool.isRequired,
};

/* Main Component */
const JdmProductDetailPage = () => {
  const { id } = useParams();
  const { shops } = useShops();

  // All States (Must be declared unconditionally at top)
  const [fetchedProduct, setFetchedProduct] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [showDescription, setShowDescription] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [mainImage, setMainImage] = useState(null);
  const [prevProductImage, setPrevProductImage] = useState(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [fetchedRelatedProducts, setFetchedRelatedProducts] = useState([]);

  // Find product across all partner shops
  const contextData = findProductInShops(shops, id);
  const product = contextData?.product || fetchedProduct;
  const currentShop = contextData?.shop || null;

  // Force scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  // Fallback product fetch
  useEffect(() => {
    let ignore = false;
    if (!contextData?.product && id) {
      api.get('/products/partner-shops/public/products', { params: { size: 100, status: 'APPROVED' } })
        .then(res => {
          if (ignore) return;
          const content = res.data?.content || res.data?.data?.content || [];
          const found = content.find(p => p.id?.toString() === id);
          if (found) setFetchedProduct(found);
        })
        .catch(err => console.error('Error fetching fallback product:', err));
    }
    return () => { ignore = true; };
  }, [id, contextData]);

  // Related products fetch
  useEffect(() => {
    let ignore = false;
    const shopId = currentShop?.id || product?.shopId || product?.shop?.id;
    if (shopId) {
      api.get(`/products/partner-shops/${shopId}/products`, { params: { size: 24, status: 'APPROVED' } })
        .then(res => {
          if (ignore) return;
          const content = res.data?.content || res.data?.data?.content || (Array.isArray(res.data) ? res.data : []);
          setFetchedRelatedProducts(content);
        })
        .catch(() => {});
    }
    return () => { ignore = true; };
  }, [currentShop, product]);

  // Sync image state when product updates
  if (product && (product.imageUrl || product.image) !== prevProductImage) {
    const img = product.imageUrl || product.image;
    setMainImage(img);
    setPrevProductImage(img);
  }

  // Early return for loading state (After all hooks have been declared)
  if (!product) {
    return (
      <div className="min-h-dvh bg-white dark:bg-surface-950 pt-28 pb-10 flex items-center justify-center">
        <p className="text-base font-bold text-gray-500 dark:text-surface-400 animate-pulse">Đang tải chi tiết sản phẩm...</p>
      </div>
    );
  }

  const thumbnails = (product.gallery && Array.isArray(product.gallery) && product.gallery.length > 0) 
    ? product.gallery 
    : [mainImage || product.imageUrl];

  const sizes = parseProductSizesList(product.sizes);
  if (!selectedSize && sizes.length > 0) {
    setSelectedSize(sizes[0]);
  }

  const shopName = currentShop?.name || product.shopName || 'Partner Shop';
  const shopSlug = currentShop?.slug || product.shopSlug || '';
  const shopLogo = currentShop?.logo || currentShop?.logoUrl || product?.shopLogo || product?.shopLogoUrl || product?.sellerLogo;
  const discountCode = currentShop?.discountCode || product.discountCode;
  const discountPercent = currentShop?.discountPercent || product.discountPercent || 0;

  const dealwearPrice = Number(product.dealwearPrice || product.price || 0);
  const shopPrice = Number(product.shopPrice || product.originalPrice || 0);

  const copyDiscountCode = () => {
    if (!discountCode) return;
    navigator.clipboard.writeText(discountCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const isVlog = (product.category || '').toUpperCase() === 'VLOG';

  const rawShopProducts = fetchedRelatedProducts.length > 0 ? fetchedRelatedProducts : (currentShop?.products || []);
  const relatedProducts = rawShopProducts
    .filter(p => p.id?.toString() !== id)
    .filter(p => isVlog ? (p.category || '').toUpperCase() === 'VLOG' : (p.category || '').toUpperCase() !== 'VLOG')
    .slice(0, 4);

  return (
    <div className="min-h-dvh bg-white dark:bg-surface-950 text-gray-900 dark:text-white pt-24 pb-16">
      
      {/* Top Banner / Breadcrumb Nav */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
        <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-surface-400 overflow-x-auto whitespace-nowrap">
          <Link to="/" className="hover:text-brand-500 transition">Trang chủ</Link>
          <span>/</span>
          <Link to="/shops" className="hover:text-brand-500 transition">Shop Đối tác</Link>
          {shopSlug && (
            <>
              <span>/</span>
              <Link to={`/shops/${shopSlug}`} className="hover:text-brand-500 transition">{shopName}</Link>
            </>
          )}
          <span>/</span>
          <span className="text-gray-900 dark:text-surface-200 font-bold truncate max-w-[200px] sm:max-w-xs">{product.name}</span>
        </div>
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          
          {/* Left: Gallery */}
          <MotionDiv 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-6 flex flex-col gap-4"
          >
            {isVlog ? (
              <VlogEditorialGallery
                mainImage={mainImage}
                thumbnails={thumbnails}
                setMainImage={setMainImage}
                setLightboxIndex={setLightboxIndex}
                setLightboxOpen={setLightboxOpen}
                productName={product.name}
              />
            ) : (
              <StandardProductGallery
                mainImage={mainImage}
                thumbnails={thumbnails}
                setMainImage={setMainImage}
                productName={product.name}
                shopPrice={shopPrice}
                dealwearPrice={dealwearPrice}
              />
            )}
          </MotionDiv>

          {/* Right: Product Info & Actions */}
          <MotionDiv 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-6 flex flex-col gap-6"
          >
            <ShopBrandBadge shopLogo={shopLogo} shopName={shopName} shopSlug={shopSlug} />

            {/* Title */}
            <div>
              {isVlog && (
                <span className="inline-flex items-center gap-1 bg-purple-500/10 text-purple-400 border border-purple-500/20 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full mb-3 shadow-sm">
                  <Camera className="w-3 h-3 text-purple-400" /> SOCIAL LOOKBOOK & VLOG
                </span>
              )}
              <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white leading-tight tracking-tight">
                {product.name}
              </h1>
            </div>

            {/* Price section */}
            {!isVlog && (
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-black text-brand-500 tracking-tight">
                  {dealwearPrice > 0 ? formatCurrency(dealwearPrice) : 'Liên hệ'}
                </span>
                {shopPrice > dealwearPrice && dealwearPrice > 0 && (
                  <span className="text-base font-bold text-gray-400 line-through">
                    {formatCurrency(shopPrice)}
                  </span>
                )}
              </div>
            )}

            <VoucherDiscountCard 
              discountCode={discountCode} 
              discountPercent={discountPercent} 
              copyDiscountCode={copyDiscountCode} 
              copiedCode={copiedCode} 
            />

            {/* Lookbook Description Card */}
            {isVlog && (
              <div className="bg-purple-950/30 border border-purple-500/20 rounded-2xl p-5 space-y-3 shadow-lg">
                <div className="flex items-center gap-2 text-purple-400 text-xs font-mono font-bold uppercase tracking-wider">
                  <Sparkles className="w-4 h-4" /> BÀI VIẾT TƯ VẤN STYLING
                </div>
                <p className="text-sm text-surface-200 leading-relaxed font-sans whitespace-pre-wrap">
                  {product.description || 'Bài viết tư vấn phối đồ và bộ sưu tập thời trang đặc biệt từ shop.'}
                </p>
              </div>
            )}

            {/* Size Selector */}
            {!isVlog && sizes.length > 0 && (
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-surface-400 block">
                  Kích thước (Size):
                </span>
                <div className="flex flex-wrap gap-2">
                  {sizes.map((s) => (
                    <button
                      type="button"
                      key={s}
                      onClick={() => setSelectedSize(s)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold border transition ${
                        selectedSize === s
                          ? 'border-brand-500 bg-brand-500/10 text-brand-500 shadow-sm ring-1 ring-brand-500/30'
                          : 'border-gray-200 dark:border-surface-800 text-gray-700 dark:text-surface-300 hover:border-brand-500/50'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsContactModalOpen(true)}
                className={`flex-1 py-4 px-6 rounded-2xl font-black text-sm text-white flex items-center justify-center gap-2 shadow-xl transition-transform active:scale-98 ${
                  isVlog 
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-purple-900/30' 
                    : 'bg-brand-500 hover:bg-brand-600 shadow-brand-500/25'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span>{isVlog ? 'Tư vấn Outfit / Liên hệ Shop' : 'Liên hệ mua sản phẩm'}</span>
              </button>

              {shopSlug && (
                <Link
                  to={`/shops/${shopSlug}`}
                  className="py-4 px-6 rounded-2xl font-bold text-sm bg-gray-100 hover:bg-gray-200 dark:bg-surface-800 dark:hover:bg-surface-700 text-gray-900 dark:text-white flex items-center justify-center gap-2 transition"
                >
                  <span>Ghé gian hàng</span>
                  <ExternalLink className="w-4 h-4" />
                </Link>
              )}
            </div>

            {/* Collapsible Description Accordion */}
            {!isVlog && (
              <div className="border border-gray-200 dark:border-surface-800 rounded-2xl overflow-hidden transition-all duration-300">
                <button
                  type="button"
                  onClick={() => setShowDescription(prev => !prev)}
                  className="w-full p-4 flex items-center justify-between text-left hover:bg-surface-900/50 transition-colors"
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
                  <div className="px-4 pb-4 pt-1 border-t border-gray-200/60 dark:border-surface-800/60">
                    <p className="text-xs leading-relaxed text-gray-700 dark:text-surface-300 whitespace-pre-wrap font-sans">
                      {product.description || 'Sản phẩm này chưa có mô tả chi tiết.'}
                    </p>
                  </div>
                )}
              </div>
            )}

          </MotionDiv>
        </div>

        {/* Related Items Section */}
        <RelatedProductsSection
          relatedProducts={relatedProducts}
          isVlog={isVlog}
          shopName={shopName}
          shopSlug={shopSlug}
        />

      </div>
      
      <ProductContactModal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
        product={product}
        shop={currentShop}
        discountCode={discountCode}
        discountPercent={discountPercent}
      />

      <LightboxModal
        lightboxOpen={lightboxOpen}
        setLightboxOpen={setLightboxOpen}
        thumbnails={thumbnails}
        lightboxIndex={lightboxIndex}
        setLightboxIndex={setLightboxIndex}
        setMainImage={setMainImage}
      />
    </div>
  );
};

export default JdmProductDetailPage;
