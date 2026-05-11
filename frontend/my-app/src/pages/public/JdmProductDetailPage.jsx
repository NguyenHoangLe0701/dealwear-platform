import React, { useState, useEffect } from 'react';
import { motion as Motion } from 'framer-motion';
import { ChevronRight, Truck, MessageCircle } from 'lucide-react';
import { useParams, Link } from 'react-router-dom';
import { JDM_PRINTS_PRODUCTS } from '../../constants/mockProducts';

const JdmProductDetailPage = () => {
  const { id } = useParams();
  
  // Force scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  const product = JDM_PRINTS_PRODUCTS.find(p => p.id === id) || JDM_PRINTS_PRODUCTS[0];
  
  // Gallery State
  const [mainImage, setMainImage] = useState(product.image);
  const [prevProductImage, setPrevProductImage] = useState(product.image);
  
  // Reset main image when product changes (Adjusting state during render)
  if (product.image !== prevProductImage) {
    setMainImage(product.image);
    setPrevProductImage(product.image);
  }
  
  const thumbnails = product.gallery || [product.image];
  
  const [selectedType, setSelectedType] = useState('Hàng chính hãng');
  const [selectedSize, setSelectedSize] = useState('XL');

  const artTypes = ['Hàng chính hãng', 'Hàng nhập khẩu'];
  const sizes = ['XL'];

  return (
    <div className="min-h-screen bg-[#F0EDE8] pt-36 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-widest text-gray-500 mb-6">
          <Link to="/" className="hover:text-black transition-colors">Trang chủ</Link>
          <ChevronRight size={10} />
          <Link to="/shops" className="hover:text-black transition-colors">Cửa hàng</Link>
          <ChevronRight size={10} />
          <span className="text-black">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left: Product Gallery (Thumbnails + Main Image) */}
          <Motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-7 flex gap-4"
          >
            {/* Thumbnails Sidebar */}
            <div className="hidden sm:flex flex-col gap-3 w-16 lg:w-20 shrink-0">
              {thumbnails.map((img) => (
                <button
                  key={img}
                  onClick={() => setMainImage(img)}
                  className={`aspect-[3/4] rounded-lg overflow-hidden border-2 transition-all ${
                    mainImage === img ? 'border-black' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="thumb" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>

            {/* Main Image View */}
            <div className="flex-1 overflow-hidden">
              <Motion.img 
                key={mainImage}
                initial={{ opacity: 0.5 }}
                animate={{ opacity: 1 }}
                src={mainImage} 
                alt={product.name} 
                className="w-full h-auto object-contain max-h-[80vh] rounded-xl"
              />
            </div>
          </Motion.div>

          {/* Right: Product Info */}
          <Motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-5 flex flex-col pt-0"
          >
            <h1 className="text-3xl lg:text-5xl font-black uppercase tracking-tighter leading-none mb-3 text-black">
              {product.name}
            </h1>
            
            <p className="text-xl font-bold mb-6 text-gray-900">
              1.680.000 VND <span className="text-sm text-gray-500 font-normal ml-2">(~$63,86)</span>
            </p>

            {/* Selection Options */}
            <div className="space-y-6 mb-6">
              {/* Type Selection */}
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-3 text-gray-600">Chọn loại sản phẩm</p>
                <div className="grid grid-cols-2 gap-2">
                  {artTypes.map(type => (
                    <button
                      key={type}
                      onClick={() => setSelectedType(type)}
                      className={`py-3 px-4 text-[9px] font-black uppercase tracking-[0.1em] rounded-lg border-2 transition-all ${
                        selectedType === type 
                        ? 'border-black bg-black text-white' 
                        : 'border-transparent bg-white/50 text-gray-500 hover:bg-white'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size Selection */}
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-3 text-gray-600">Chọn kích thước</p>
                <div className="grid grid-cols-2 gap-2">
                  {sizes.map(size => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`py-3 px-4 text-[9px] font-black uppercase tracking-[0.1em] rounded-lg border-2 transition-all ${
                        selectedSize === size 
                        ? 'border-black bg-black text-white' 
                        : 'border-transparent bg-white/50 text-gray-500 hover:bg-white'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-[10px] text-gray-500 italic">
                  * Bạn cần kích thước khác? Hãy <span className="font-bold text-black border-b border-black cursor-pointer">liên hệ ngay</span> để được hỗ trợ.
                </p>
              </div>
            </div>

            {/* Add to Cart / Contact */}
            <button className="w-full py-4 bg-black text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-lg hover:bg-brand-500 transition-colors mb-6 shadow-lg flex items-center justify-center gap-2">
              <MessageCircle size={16} />
              Liên hệ để tư vấn
            </button>

            {/* Delivery Info */}
            <div className="space-y-3 pt-4 border-t border-gray-300">
              <div className="flex items-center gap-2 text-[10px] text-gray-600">
                <Truck size={14} />
                <span>Thời gian giao hàng dự kiến: <span className="font-bold text-black">3 - 5 ngày</span></span>
              </div>
            </div>

            {/* Product Description */}
            <div className="mt-12">
              <p className="text-sm leading-relaxed text-gray-700 italic">
                {product.description}
              </p>
            </div>
          </Motion.div>
        </div>
      </div>
    </div>
  );
};

export default JdmProductDetailPage;
