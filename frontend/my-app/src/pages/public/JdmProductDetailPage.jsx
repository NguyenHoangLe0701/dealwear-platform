import { useState, useEffect } from 'react';
import { m as Motion } from 'framer-motion';
import { ChevronRight, ChevronDown, Truck, MessageCircle, Tag, CheckCheck, Copy, ShieldCheck, Store, RefreshCw } from 'lucide-react';
import { useParams, Link } from 'react-router-dom';
import { useShops } from '../../store/ShopContext';
import api from '../../services/api';
import { formatCurrency } from '../../utils/formatters';

const MotionDiv = Motion.div;
const MotionImg = Motion.img;

function findProductInShops(shops, id) {
  if (!Array.isArray(shops) || !id) return null;
  for (const shop of shops) {
    if (shop.products) {
      const found = shop.products.find(p => p.id?.toString() === id);
      if (found) {
        return { product: found, shop };
      }
    }
  }
  return null;
}

function parseProductSizesList(productSizes) {
  if (!productSizes) return [];
  if (typeof productSizes === 'string') {
    try {
      const parsed = JSON.parse(productSizes);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch (e) {
      console.warn('Error parsing product sizes:', e);
    }
    return [];
  }
  if (Array.isArray(productSizes) && productSizes.length > 0) {
    return productSizes;
  }
  return [];
}

const JdmProductDetailPage = () => {
  const { id } = useParams();
  const { shops } = useShops();
  const [fetchedProduct, setFetchedProduct] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [showDescription, setShowDescription] = useState(false);

  // Force scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  // Find product across all partner shops
  const contextData = findProductInShops(shops, id);

  const product = contextData?.product || fetchedProduct;
  const currentShop = contextData?.shop || null;

  useEffect(() => {
    let ignore = false;
    if (!contextData?.product && id) {
      api.get('/products/partner-shops/public/products', { params: { size: 100 } })
        .then(res => {
          if (ignore) return;
          const content = res.data?.content || res.data?.data?.content || [];
          const found = content.find(p => p.id?.toString() === id);
          if (found) {
            setFetchedProduct(found);
          }
        })
        .catch(err => console.error('Error fetching fallback product:', err));
    }
    return () => { ignore = true; };
  }, [id, contextData]);

  // Gallery State
  const [mainImage, setMainImage] = useState(null);
  const [prevProductImage, setPrevProductImage] = useState(null);

  if (product && (product.imageUrl || product.image) !== prevProductImage) {
    const img = product.imageUrl || product.image;
    setMainImage(img);
    setPrevProductImage(img);
  }

  const [selectedSize, setSelectedSize] = useState('');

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
  const discountCode = currentShop?.discountCode || product.discountCode;
  const discountPercent = currentShop?.discountPercent || product.discountPercent || 0;
  const contactPhone = currentShop?.contactPhone || product.contactPhone;
  const contactZalo = currentShop?.contactZalo || product.contactZalo;
  const contactMessenger = currentShop?.contactMessenger || product.contactMessenger;

  const dealwearPrice = Number(product.dealwearPrice || product.price || 0);
  const shopPrice = Number(product.shopPrice || product.originalPrice || 0);

  const copyDiscountCode = () => {
    if (!discountCode) return;
    navigator.clipboard.writeText(discountCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Related products from shop
  const relatedProducts = currentShop?.products
    ? currentShop.products.filter(p => p.id?.toString() !== id && p.status === 'APPROVED').slice(0, 4)
    : [];

  return (
    <div className="min-h-dvh bg-white dark:bg-surface-950 pt-24 pb-16 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2.5 text-sm font-semibold text-gray-500 dark:text-surface-400 mb-8 flex-wrap">
          <Link to="/" className="hover:text-brand-500 transition-colors">Trang chủ</Link>
          <ChevronRight size={14} className="text-gray-400 shrink-0" />
          <Link to="/shops" className="hover:text-brand-500 transition-colors">Cửa hàng</Link>
          <ChevronRight size={14} className="text-gray-400 shrink-0" />
          {shopSlug ? (
            <Link to={`/shops/${shopSlug}`} className="hover:text-brand-500 transition-colors">{shopName}</Link>
          ) : (
            <span>{shopName}</span>
          )}
          <ChevronRight size={14} className="text-gray-400 shrink-0" />
          <span className="text-gray-900 dark:text-white font-bold line-clamp-1">{product.name}</span>
        </nav>

        {/* Main Product Layout Container */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          
          {/* Left: Product Gallery */}
          <MotionDiv 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-6 flex flex-col-reverse sm:flex-row gap-4"
          >
            {/* Thumbnails */}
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

            {/* Main Image Container */}
            <div className="flex-1 relative rounded-3xl overflow-hidden bg-gray-100 dark:bg-surface-900 border border-gray-200/80 dark:border-surface-800/80 aspect-[3/4] shadow-xl">
              <MotionImg 
                key={mainImage}
                initial={{ opacity: 0.8, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                src={mainImage || 'https://placehold.co/600x800?text=No+Image'} 
                alt={product.name} 
                className="w-full h-full object-cover"
              />
              {shopPrice > dealwearPrice && dealwearPrice > 0 && (
                <span className="absolute top-4 left-4 bg-rose-500 text-white text-xs font-black px-3 py-1 rounded-full shadow-lg">
                  -{Math.round(((shopPrice - dealwearPrice) / shopPrice) * 100)}%
                </span>
              )}
            </div>
          </MotionDiv>

          {/* Right: Product Info & Actions (Human High-Fashion Layout) */}
          <MotionDiv 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-6 space-y-6"
          >
            {/* Shop Inline Header (No heavy box) */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-200 dark:border-surface-800">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl overflow-hidden bg-surface-800 border border-surface-700 flex items-center justify-center shrink-0">
                  {currentShop?.logo ? (
                    <img src={currentShop.logo} alt={shopName} className="w-full h-full object-cover" />
                  ) : (
                    <Store className="w-4 h-4 text-brand-400" />
                  )}
                </div>
                <div>
                  <h4 className="text-xs font-extrabold text-gray-900 dark:text-white flex items-center gap-1.5 uppercase tracking-wider">
                    {shopName}
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  </h4>
                  <p className="text-[10px] text-gray-500 dark:text-surface-400 uppercase tracking-widest font-mono">Đối tác DealWear Verified</p>
                </div>
              </div>
              {shopSlug && (
                <Link to={`/shops/${shopSlug}`} className="text-xs font-extrabold text-brand-500 hover:text-brand-400 transition-colors uppercase tracking-wider">
                  Ghé Shop ➔
                </Link>
              )}
            </div>

            {/* Title & Category */}
            <div className="space-y-1.5">
              {product.category && (
                <span className="inline-block text-[11px] font-mono font-bold uppercase tracking-widest text-brand-500">
                  ● {product.category}
                </span>
              )}
              <h1 className="text-2xl lg:text-3xl font-black text-gray-900 dark:text-white leading-tight tracking-tight uppercase">
                {product.name}
              </h1>
            </div>

            {/* Seamless Price Display */}
            <div className="py-2 flex items-baseline gap-4 flex-wrap">
              <span className="text-3xl lg:text-4xl font-black text-gray-900 dark:text-white tracking-tight">
                {formatCurrency(dealwearPrice)}
              </span>
              {shopPrice > dealwearPrice && shopPrice > 0 && (
                <span className="text-base text-gray-400 line-through font-semibold">
                  {formatCurrency(shopPrice)}
                </span>
              )}
              {shopPrice > dealwearPrice && (
                <span className="text-xs font-bold text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-md border border-emerald-500/20">
                  Tiết kiệm {formatCurrency(shopPrice - dealwearPrice)}
                </span>
              )}
            </div>

            {/* Discount Coupon Chip */}
            {discountCode && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-emerald-400">
                    Giảm thêm {discountPercent}% với mã: <code className="bg-emerald-950/60 px-2 py-0.5 rounded text-emerald-300 font-mono">{discountCode}</code>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={copyDiscountCode}
                  className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold rounded-lg transition flex items-center gap-1"
                >
                  {copiedCode ? <CheckCheck className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? 'Đã chép' : 'Sao chép'}</span>
                </button>
              </div>
            )}

            {/* Size Selector */}
            {sizes.length > 0 && (
              <div className="space-y-2.5 pt-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400">
                  KÍCH THƯỚC: <span className="text-white font-black">{selectedSize}</span>
                </label>
                <div className="flex flex-wrap gap-2.5">
                  {sizes.map(size => (
                    <button
                      type="button"
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`h-11 min-w-12 px-4 text-xs font-extrabold rounded-xl transition-all ${
                        selectedSize === size
                          ? 'bg-white text-black shadow-lg scale-105'
                          : 'border border-surface-800 bg-surface-900/60 text-gray-400 hover:border-gray-500 hover:text-white'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Contact Action Buttons */}
            <div className="pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {contactZalo ? (
                  <a
                    href={contactZalo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3.5 px-4 bg-[#0068FF] hover:bg-[#0052cc] text-white text-xs font-extrabold uppercase tracking-wider rounded-xl transition shadow-lg flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Nhắn Zalo Shop
                  </a>
                ) : (
                  <a
                    href={`tel:${contactPhone || '0900000000'}`}
                    className="py-3.5 px-4 bg-brand-600 hover:bg-brand-500 text-white text-xs font-extrabold uppercase tracking-wider rounded-xl transition shadow-lg flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Hotline Shop: {contactPhone || 'Liên hệ'}
                  </a>
                )}

                {contactMessenger && (
                  <a
                    href={contactMessenger}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3.5 px-4 bg-purple-600 hover:bg-purple-500 text-white text-xs font-extrabold uppercase tracking-wider rounded-xl transition shadow-lg flex items-center justify-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Nhắn Messenger
                  </a>
                )}
              </div>
            </div>

            {/* Trust Badges Bar */}
            <div className="grid grid-cols-3 gap-3 pt-6 border-t border-gray-200 dark:border-surface-800 text-[11px] text-gray-600 dark:text-surface-400">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-brand-500 shrink-0" />
                <span>Giao 3 - 5 ngày</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Hàng tuyển chọn</span>
              </div>
              <div className="flex items-center gap-2">
                <RefreshCw className="w-4 h-4 text-blue-500 shrink-0" />
                <span>Đổi trả dễ dàng</span>
              </div>
            </div>

            {/* Collapsible Product Description Accordion */}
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

          </MotionDiv>
        </div>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <div className="mt-20 pt-10 border-t border-gray-200 dark:border-surface-800">
            <div className="flex items-center justify-between mb-8">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-brand-500 block mb-1">Cùng cửa hàng</span>
                <h3 className="text-xl lg:text-2xl font-black text-gray-900 dark:text-white uppercase tracking-tight">Sản phẩm khác từ {shopName}</h3>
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
                  <div className="aspect-[3/4] overflow-hidden bg-gray-100 dark:bg-surface-800">
                    <img loading="lazy" src={rel.imageUrl} alt={rel.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                  </div>
                  <div className="p-3.5">
                    <h4 className="text-xs font-bold text-gray-900 dark:text-white line-clamp-1 group-hover:text-brand-500 transition">{rel.name}</h4>
                    <p className="text-xs font-black text-brand-500 mt-1">{formatCurrency(rel.dealwearPrice || rel.price)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default JdmProductDetailPage;
