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
  'Áo': {
    icon: Shirt,
    gradient: 'from-blue-500 to-indigo-600',
    shadow: 'shadow-blue-500/25',
    bg: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=400&h=300&fit=crop',
  },
  'Áo khoác': {
    icon: Shirt,
    gradient: 'from-sky-500 to-blue-600',
    shadow: 'shadow-sky-500/25',
    bg: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=300&fit=crop',
  },
  'Quần': {
    icon: Footprints,
    gradient: 'from-amber-600 to-yellow-700',
    shadow: 'shadow-amber-500/25',
    bg: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=400&h=300&fit=crop',
  },
  'Đầm / Váy': {
    icon: Sparkles,
    gradient: 'from-rose-500 to-pink-600',
    shadow: 'shadow-rose-500/25',
    bg: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=300&fit=crop',
  },
  'Váy': {
    icon: Sparkles,
    gradient: 'from-rose-500 to-pink-600',
    shadow: 'shadow-rose-500/25',
    bg: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=300&fit=crop',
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
  'Giày & Dép': {
    icon: Footprints,
    gradient: 'from-orange-500 to-red-600',
    shadow: 'shadow-orange-500/25',
    bg: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=400&h=300&fit=crop',
  },
  'Trang sức': {
    icon: Sparkles,
    gradient: 'from-emerald-500 to-teal-600',
    shadow: 'shadow-emerald-500/25',
    bg: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=300&fit=crop',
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

const FALLBACK_POOL = [
  'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=400&h=300&fit=crop',
  'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=300&fit=crop',
];

function getCategoryConfig(name) {
  if (CATEGORY_CONFIG[name]) {
    return CATEGORY_CONFIG[name];
  }
  // Loose matching by keyword
  const lower = (name || '').toLowerCase();
  if (lower.includes('áo')) return CATEGORY_CONFIG['Áo'];
  if (lower.includes('quần')) return CATEGORY_CONFIG['Quần'];
  if (lower.includes('váy') || lower.includes('đầm')) return CATEGORY_CONFIG['Đầm / Váy'];
  if (lower.includes('túi') || lower.includes('balo')) return CATEGORY_CONFIG['Túi & Balo'];
  if (lower.includes('giày') || lower.includes('dép')) return CATEGORY_CONFIG['Giày & Dép'];
  if (lower.includes('phụ kiện')) return CATEGORY_CONFIG['Phụ kiện'];
  if (lower.includes('trang sức')) return CATEGORY_CONFIG['Trang sức'];

  // Hash fallback to pick distinct images for unknown categories
  let hash = 0;
  for (let i = 0; i < (name || '').length; i++) {
    hash = (name || '').charCodeAt(i) + ((hash << 5) - hash);
  }
  const bgIndex = Math.abs(hash) % FALLBACK_POOL.length;

  return {
    icon: ShoppingBag,
    gradient: 'from-purple-500 to-indigo-600',
    shadow: 'shadow-purple-500/25',
    bg: FALLBACK_POOL[bgIndex],
  };
}

export default function CategoryCard({ name, count }) {
  const config = getCategoryConfig(name);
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
