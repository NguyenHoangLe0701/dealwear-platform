import React, { useState } from 'react';
import { m } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ShoppingBag, Heart } from 'lucide-react';
import PropTypes from 'prop-types';

const MotionDiv = m.div;

const JdmProductCard = ({ product, isDark }) => {
  const [hovered, setHovered] = useState(false);

  const theme = isDark ? {
    bg: '#111',
    textPrimary: '#fff',
    textMuted: '#888',
    imageBg: '#1a1a1c',
    borderColor: '#222'
  } : {
    bg: '#fff',
    textPrimary: '#111',
    textMuted: '#9ca3af',
    imageBg: '#F8F8F8',
    borderColor: '#f0f0f0'
  };

  const primaryImage = product.image || product.imageUrl || 'https://placehold.co/400x600?text=No+Image';

  let secondaryImage = null;
  try {
    let galleryArr = [];
    if (typeof product.gallery === 'string') {
      galleryArr = JSON.parse(product.gallery || '[]');
    } else if (Array.isArray(product.gallery)) {
      galleryArr = product.gallery;
    }
    if (Array.isArray(galleryArr) && galleryArr.length > 0) {
      secondaryImage = galleryArr.find(img => img && img !== primaryImage) || galleryArr[1] || null;
    }
  } catch {
    secondaryImage = null;
  }

  let primaryImgClass = 'scale-100 opacity-100';
  if (hovered) {
    primaryImgClass = secondaryImage ? 'scale-105 opacity-0' : 'scale-108 opacity-100';
  }

  return (
    <Link to={`/jdm-prints/${product.id}`} className="block">
      <MotionDiv 
        className="group cursor-pointer"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
      >
        {/* Image Container with 2nd Photo Hover Swap */}
        <div 
          className="relative overflow-hidden mb-3 transition duration-700 ease-out"
          style={{ 
            background: theme.imageBg, 
            borderRadius: '1rem',
            aspectRatio: '3/4'
          }}
        >
          {/* Main Primary Image */}
          <img 
            loading="lazy" 
            src={primaryImage} 
            alt={product.name} 
            className={`w-full h-full object-cover transition-all duration-700 ease-out ${primaryImgClass}`}
          />

          {/* 2nd Alternate Photo Swap on Hover */}
          {secondaryImage && (
            <img 
              loading="lazy" 
              src={secondaryImage} 
              alt={`${product.name} góc chụp 2`} 
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ease-out ${
                hovered ? 'scale-108 opacity-100' : 'scale-100 opacity-0'
              }`}
            />
          )}

          {/* Quick Actions Overlay */}
          <div 
            className={`absolute inset-0 bg-black/5 transition-opacity duration-500 flex flex-col justify-between p-4 ${hovered ? 'opacity-100' : 'opacity-0'}`}
          >
            <div className="flex justify-end">
              <button type="button" aria-label="Thêm vào yêu thích" className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-black hover:bg-black hover:text-white transition duration-300 shadow-lg">
                <Heart size={18} />
              </button>
            </div>
            
            <button type="button" className="w-full py-3 bg-black text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-xl flex items-center justify-center gap-2 transform translate-y-4 group-hover:translate-y-0 transition duration-500 shadow-2xl">
              <ShoppingBag size={14} />
              Xem Ngay
            </button>
          </div>
        </div>

        {/* Info Section (Outfit Minimalist 2-Column Row Layout) */}
        <div className="px-1 pt-1 space-y-1">
          <div className="flex items-baseline justify-between gap-2">
            <h3 
              className="text-sm sm:text-base font-bold uppercase tracking-tight leading-snug group-hover:text-brand-500 transition-colors duration-300 line-clamp-1" 
              style={{ color: theme.textPrimary }}
            >
              {product.name}
            </h3>
            <span className="text-xs sm:text-sm font-extrabold shrink-0" style={{ color: theme.textPrimary }}>
              {Number(product.dealwearPrice || product.price || 0).toLocaleString('vi-VN')} đ
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest" style={{ color: theme.textMuted }}>
            <span className="w-1.5 h-1.5 rounded-full bg-brand-500 inline-block" />
            <span>{product.category || 'THỜI TRANG'}</span>
          </div>
        </div>
      </MotionDiv>
    </Link>
  );
};

JdmProductCard.propTypes = {
  product: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string.isRequired,
    price: PropTypes.number,
    dealwearPrice: PropTypes.number,
    image: PropTypes.string,
    imageUrl: PropTypes.string,
    category: PropTypes.string,
    gallery: PropTypes.oneOfType([PropTypes.string, PropTypes.array]),
  }).isRequired,
  isDark: PropTypes.bool.isRequired,
};

export default JdmProductCard;
