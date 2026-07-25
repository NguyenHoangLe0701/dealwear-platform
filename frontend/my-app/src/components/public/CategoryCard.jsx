/**
 * CategoryCard — Visual category card for the homepage showcase.
 * Features: icon, gradient overlay, product count, hover lift.
 */
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { Shirt, Headphones, Sparkles, Watch, ShoppingBag, Paintbrush, Briefcase, Footprints } from 'lucide-react';

const CATEGORY_CONFIG = {
  'Thời trang': {
    icon: Shirt,
    gradient: 'from-violet-500 to-purple-600',
    shadow: 'shadow-violet-500/25',
    bg: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=300&fit=crop',
  },
  'Túi xách': {
    icon: Briefcase,
    gradient: 'from-pink-500 to-rose-600',
    shadow: 'shadow-pink-500/25',
    bg: 'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=400&h=300&fit=crop',
  },
  'Túi & Balo': {
    icon: Briefcase,
    gradient: 'from-pink-500 to-rose-600',
    shadow: 'shadow-pink-500/25',
    bg: 'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=400&h=300&fit=crop',
  },
  'Phụ kiện': {
    icon: Watch,
    gradient: 'from-amber-500 to-orange-600',
    shadow: 'shadow-amber-500/25',
    bg: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=400&h=300&fit=crop',
  },
  'Giày dép': {
    icon: Footprints,
    gradient: 'from-orange-500 to-red-600',
    shadow: 'shadow-orange-500/25',
    bg: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=400&h=300&fit=crop',
  },
  'Mỹ phẩm': {
    icon: Paintbrush,
    gradient: 'from-rose-500 to-pink-600',
    shadow: 'shadow-rose-500/25',
    bg: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=300&fit=crop',
  },
  'Điện tử': {
    icon: Headphones,
    gradient: 'from-blue-500 to-cyan-600',
    shadow: 'shadow-blue-500/25',
    bg: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=400&h=300&fit=crop',
  },
  'Secondhand': {
    icon: Sparkles,
    gradient: 'from-emerald-500 to-teal-600',
    shadow: 'shadow-emerald-500/25',
    bg: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=400&h=300&fit=crop',
  },
};

export default function CategoryCard({ name, count }) {
  const config = CATEGORY_CONFIG[name] || {
    icon: ShoppingBag,
    gradient: 'from-gray-500 to-gray-600',
    shadow: 'shadow-gray-500/25',
    bg: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=300&fit=crop',
  };
  const Icon = config.icon;

  return (
    <Link
      to={`/products?category=${encodeURIComponent(name)}`}
      className={`group relative overflow-hidden rounded-2xl aspect-[4/3] flex flex-col justify-end p-6 shadow-xl ${config.shadow} hover:shadow-2xl transition duration-500 hover:-translate-y-2`}
    >
      {/* Background Image */}
      {config.bg && (
        <img
          src={config.bg}
          alt={name}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
      )}

      {/* Gradient Overlay (Reduced to show images clearly) */}
      <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-500" />

      {/* Content */}
      <div className="relative z-10">
        <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
          <Icon className="w-6 h-6 text-white" />
        </div>
        <h3 className="text-xl font-bold text-white mb-1">{name}</h3>
        <p className="text-white/80 text-sm">{count} sản phẩm</p>
      </div>
    </Link>
  );
}

CategoryCard.propTypes = {
  name: PropTypes.string.isRequired,
  count: PropTypes.number,
};

CategoryCard.defaultProps = {
  count: 0,
};
