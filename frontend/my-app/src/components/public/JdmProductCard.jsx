import React, { useState } from 'react';
import { motion as Motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ShoppingBag, Heart } from 'lucide-react';
import PropTypes from 'prop-types';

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
      <Motion.div 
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
          <img 
            src={product.image} 
            alt={product.name} 
            className="w-full h-full object-cover transition-transform duration-1000 ease-out"
            style={{ transform: hovered ? 'scale(1.08)' : 'scale(1)' }}
          />

          {/* Quick Actions Overlay */}
          <div 
            className={`absolute inset-0 bg-black/5 transition-opacity duration-500 flex flex-col justify-between p-4 ${hovered ? 'opacity-100' : 'opacity-0'}`}
          >
            <div className="flex justify-end">
              <button className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-black hover:bg-black hover:text-white transition-all duration-300 shadow-lg">
                <Heart size={18} />
              </button>
            </div>
            
            <button className="w-full py-3 bg-black text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-xl flex items-center justify-center gap-2 transform translate-y-4 group-hover:translate-y-0 transition-all duration-500 shadow-2xl">
              <ShoppingBag size={14} />
              Xem Ngay
            </button>
          </div>
        </div>

        {/* Info Section */}
        <div className="px-1 text-center">
          <p className="text-[9px] font-black uppercase tracking-[0.3em] mb-2" style={{ color: theme.textMuted }}>
            {product.category}
          </p>
          <h3 className="text-sm lg:text-base font-black uppercase tracking-tight leading-tight mb-2 group-hover:text-brand-500 transition-colors" style={{ color: theme.textPrimary }}>
            {product.name}
          </h3>
          <div className="flex items-center justify-center gap-2">
            <span className="text-xs font-bold" style={{ color: theme.textPrimary }}>
              ${product.price.toFixed(2)}
            </span>
          </div>
        </div>
      </Motion.div>
    </Link>
  );
};

JdmProductCard.propTypes = {
  product: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
    image: PropTypes.string.isRequired,
    category: PropTypes.string.isRequired,
  }).isRequired,
  isDark: PropTypes.bool.isRequired,
};

export default JdmProductCard;
