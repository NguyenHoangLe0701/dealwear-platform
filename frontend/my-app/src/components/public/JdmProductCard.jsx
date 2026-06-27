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
        {/* Image Container */}
        <div 
          className="relative overflow-hidden mb-4 transition-all duration-700 ease-out"
          style={{ 
            background: theme.imageBg, 
            borderRadius: '1rem',
            aspectRatio: '3/4'
          }}
        >
          <img loading="lazy" 
            src={product.image || product.imageUrl || 'https://placehold.co/400x600?text=No+Image'} 
            alt={product.name} 
            className="w-full h-full object-cover transition-transform duration-1000 ease-out"
            style={{ transform: hovered ? 'scale(1.08)' : 'scale(1)' }}
          />

          {/* Quick Actions Overlay */}
          <div 
            className={`absolute inset-0 bg-black/5 transition-opacity duration-500 flex flex-col justify-between p-4 ${hovered ? 'opacity-100' : 'opacity-0'}`}
          >
            <div className="flex justify-end">
              <button type="button" className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-black hover:bg-black hover:text-white transition-all duration-300 shadow-lg">
                <Heart size={18} />
              </button>
            </div>
            
            <button type="button" className="w-full py-3 bg-black text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-xl flex items-center justify-center gap-2 transform translate-y-4 group-hover:translate-y-0 transition-all duration-500 shadow-2xl">
              <ShoppingBag size={14} />
              Xem Ngay
            </button>
          </div>
        </div>

        {/* Info Section */}
        <div className="px-1 text-center">
          <p className="text-[9px] font-black uppercase tracking-[0.3em] mb-2" style={{ color: theme.textMuted }}>
            {product.category || 'CATEGORY'}
          </p>
          <h3 className="text-sm lg:text-base font-black uppercase tracking-tight leading-tight mb-2 group-hover:text-brand-500 transition-colors line-clamp-2" style={{ color: theme.textPrimary }}>
            {product.name}
          </h3>
          <div className="flex items-center justify-center gap-2">
            <span className="text-xs font-bold" style={{ color: theme.textPrimary }}>
              {Number(product.dealwearPrice || product.price || 0).toLocaleString('vi-VN')} VND
            </span>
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
  }).isRequired,
  isDark: PropTypes.bool.isRequired,
};

export default JdmProductCard;
