import React, { useState, useEffect } from 'react';
import { m as Motion } from 'framer-motion';
import { ChevronRight, Truck, MessageCircle } from 'lucide-react';
import { useParams, Link } from 'react-router-dom';
import { useShops } from '../../store/ShopContext';

const MotionDiv = Motion.div;
const MotionImg = Motion.img;

const artTypes = ['Hàng chính hãng'];

const JdmProductDetailPage = () => {
  const { id } = useParams();
  const { shops } = useShops();
  
  // Force scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  // Find product across all partner shops using Map index
  const product = (() => {
    const productMap = new Map();
    for (const shop of shops) {
      if (shop.products) {
        for (const p of shop.products) {
          productMap.set(p.id.toString(), { ...p, shopName: shop.name, shopSlug: shop.slug });
        }
      }
    }
    return productMap.get(id) || null;
  })();
  
  // Gallery State
  const [mainImage, setMainImage] = useState(null);
  const [prevProductImage, setPrevProductImage] = useState(null);
  
  // Reset main image when product changes
  if (product && (product.imageUrl || product.image) !== prevProductImage) {
    const img = product.imageUrl || product.image;
    setMainImage(img);
    setPrevProductImage(img);
  }

  const [selectedType, setSelectedType] = useState('Hàng chính hãng');
  const [selectedSize, setSelectedSize] = useState('');

  if (!product) {
    return (
      <div className="min-h-screen bg-[#F0EDE8] dark:bg-surface-900 pt-36 pb-10 flex items-center justify-center">
        <p className="text-xl font-bold dark:text-white">Đang tải hoặc không tìm thấy sản phẩm...</p>
      </div>
    );
  }

  const thumbnails = (product.gallery && product.gallery.length > 0) ? product.gallery : [mainImage];
  
  // Parse sizes if it's a JSON string, otherwise use default
  let sizes = ['XL'];
  try {
    if (typeof product.sizes === 'string') {
      const parsed = JSON.parse(product.sizes);
      if (Array.isArray(parsed) && parsed.length > 0) sizes = parsed;
    } else if (Array.isArray(product.sizes) && product.sizes.length > 0) {
      sizes = product.sizes;
    }
  } catch(e) {
    console.error('Parse sizes error:', e);
  }

  // Set default size
  if (!selectedSize && sizes.length > 0) {
    setSelectedSize(sizes[0]);
  }

  return (
    <div className="min-h-screen bg-[#F0EDE8] dark:bg-surface-900 pt-36 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-widest text-gray-500 dark:text-surface-400 mb-6">
          <Link to="/" className="hover:text-black dark:hover:text-white transition-colors">Trang chủ</Link>
          <ChevronRight size={10} />
          <Link to="/shops" className="hover:text-black dark:hover:text-white transition-colors">Cửa hàng</Link>
          <ChevronRight size={10} />
          <Link to={`/shops/${product.shopSlug || ''}`} className="hover:text-black dark:hover:text-white transition-colors">{product.shopName || 'Shop'}</Link>
          <ChevronRight size={10} />
          <span className="text-black dark:text-white line-clamp-1">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left: Product Gallery (Thumbnails + Main Image) */}
          <MotionDiv 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-7 flex gap-4"
          >
            {/* Thumbnails Sidebar */}
            <div className="hidden sm:flex flex-col gap-3 w-16 lg:w-20 shrink-0">
              {thumbnails.map((img) => (
                <button type="button"
                  key={img}
                  onClick={() => setMainImage(img)}
                  className={`aspect-[3/4] rounded-lg overflow-hidden border-2 transition-all ${
                    mainImage === img ? 'border-black' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img loading="lazy" src={img} alt="thumb" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>

            {/* Main Image View */}
            <div className="flex-1 overflow-hidden">
              <MotionImg 
                key={mainImage}
                initial={{ opacity: 0.5 }}
                animate={{ opacity: 1 }}
                src={mainImage} 
                alt={product.name} 
                className="w-full h-auto object-contain max-h-[80vh] rounded-xl"
              />
            </div>
          </MotionDiv>

          {/* Right: Product Info */}
          <MotionDiv 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-5 flex flex-col pt-0"
          >
            <h1 className="text-3xl lg:text-5xl font-black uppercase tracking-tighter leading-none mb-3 text-black dark:text-white">
              {product.name}
            </h1>
            
            <p className="text-xl font-bold mb-6 text-gray-900 dark:text-white">
              {Number(product.dealwearPrice || product.price || 0).toLocaleString('vi-VN')} VND 
            </p>

            {/* Selection Options */}
            <div className="space-y-6 mb-6">
              {/* Type Selection */}
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-3 text-gray-600 dark:text-surface-300">Phân loại</p>
                <div className="grid grid-cols-2 gap-2">
                  {artTypes.map(type => (
                    <button type="button"
                      key={type}
                      onClick={() => setSelectedType(type)}
                      className={`py-2 text-sm font-semibold rounded-xl border transition-all duration-200 ${
                        selectedType === type
                        ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400 shadow-sm'
                        : 'border-transparent bg-white/50 dark:bg-surface-800/50 text-gray-500 dark:text-surface-400 hover:bg-white dark:hover:bg-surface-800'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Selection */}
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-3 text-gray-600 dark:text-surface-300">Chọn kích thước</p>
                <div className="grid grid-cols-4 gap-2">
                  {sizes.map(size => (
                    <button type="button"
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`py-2 text-sm font-semibold rounded-xl border transition-all duration-200 ${
                        selectedSize === size
                        ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/20 text-brand-600 dark:text-brand-400 shadow-sm'
                        : 'border-transparent bg-white/50 dark:bg-surface-800/50 text-gray-500 dark:text-surface-400 hover:bg-white dark:hover:bg-surface-800'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-[10px] text-gray-500 dark:text-surface-400 italic">
                  * Bạn cần tư vấn size? Hãy <span className="font-bold text-black dark:text-white border-b border-black dark:border-white cursor-pointer">liên hệ ngay</span> để được hỗ trợ.
                </p>
              </div>
            </div>

            {/* Add to Cart / Contact */}
            <button type="button" className="w-full py-4 bg-black text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-lg hover:bg-brand-500 transition-colors mb-6 shadow-lg flex items-center justify-center gap-2">
              <MessageCircle size={16} />
              Liên hệ để tư vấn
            </button>

            {/* Delivery Info */}
            <div className="space-y-3 pt-4 border-t border-gray-300 dark:border-surface-600">
              <div className="flex items-center gap-2 text-[10px] text-gray-600 dark:text-surface-300">
                <Truck size={14} />
                <span>Thời gian giao hàng dự kiến: <span className="font-bold text-black dark:text-white">3 - 5 ngày</span></span>
              </div>
            </div>

            {/* Product Description */}
            <div className="mt-12">
              <p className="text-sm leading-relaxed text-gray-700 dark:text-surface-200 whitespace-pre-wrap">
                {product.description || 'Sản phẩm này chưa có mô tả.'}
              </p>
            </div>
          </MotionDiv>
        </div>
      </div>
    </div>
  );
};

export default JdmProductDetailPage;
