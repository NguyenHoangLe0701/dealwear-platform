/**
 * PromoBanner — Campaign section with Allbirds-inspired product cards.
 */
import { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, ImageOff } from 'lucide-react';
import LottiePlayer from './LottiePlayer';
import { useCampaigns } from '../../store/CampaignContext';
import { useProducts } from '../../store/ProductContext';
import { formatCurrency } from '../../utils/formatters';
import PropTypes from 'prop-types';

/* Platform accent colors — subtle left border instead of full gradient */
const platformMeta = {
  TikTok: { emoji: '♪', accent: '#FF0050' },
  Facebook: { emoji: 'f', accent: '#1877F2' },
  Instagram: { emoji: '◈', accent: '#DD2A7B' },
  Website: { emoji: '◉', accent: '#059669' },
  Zalo: { emoji: '◎', accent: '#0068FF' },
  YouTube: { emoji: '▶', accent: '#FF0000' },
  'Google Ads': { emoji: 'G', accent: '#FBBC04' },
  Khác: { emoji: '→', accent: '#6B7280' },
};

function CountdownTimer({ endDate }) {
  const [timeLeft, setTimeLeft] = useState('');
  useEffect(() => {
    const calc = () => {
      const diff = new Date(endDate).getTime() - Date.now();
      if (diff <= 0) { setTimeLeft('Đã kết thúc'); return; }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      if (d > 0) setTimeLeft(`${d} ngày ${h}h`);
      else setTimeLeft(`${h}h ${m}m`);
    };
    calc();
    const id = setInterval(calc, 60000);
    return () => clearInterval(id);
  }, [endDate]);
  return <span>{timeLeft}</span>;
}

CountdownTimer.propTypes = {
  endDate: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)]).isRequired,
};

/* ── Mini product card (Allbirds style) ── */
function PromoProductCard({ product }) {
  const [imgError, setImgError] = useState(false);
  const [hovered, setHovered] = useState(false);
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <Link
      to={`/products/${product.id}`}
      className="group flex flex-col"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image */}
      <div
        className="relative overflow-hidden rounded-xl bg-[#F0EDE8]"
        style={{ aspectRatio: '3/4' }}
      >
        {imgError ? (
          <div className="w-full h-full flex items-center justify-center text-gray-300">
            <ImageOff className="w-8 h-8" />
          </div>
        ) : (
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-500"
            style={{ transform: hovered ? 'scale(1.06)' : 'scale(1)' }}
          />
        )}

        {/* Gradient on hover */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent transition-opacity duration-400"
          style={{ opacity: hovered ? 1 : 0 }}
        />

        {/* Discount badge */}
        {discount > 0 && (
          <span className="absolute top-2 left-2 px-2 py-0.5 bg-rose-500 text-white text-[9px] font-black tracking-wider rounded-full">
            −{discount}%
          </span>
        )}

        {/* Quick buy on hover */}
        {(() => {
          const isTouch = globalThis.window !== undefined && 'ontouchstart' in globalThis.window;
          const showQuickBuy = hovered || isTouch;
          return (
            <div
              className="absolute bottom-0 left-0 right-0 transition-all duration-300"
              style={{
                opacity: showQuickBuy ? 1 : 0,
                transform: showQuickBuy ? 'translateY(0)' : 'translateY(6px)',
              }}
            >
              <span className="flex items-center justify-center w-full py-2.5 bg-gray-900/90 backdrop-blur-sm text-white text-[9px] font-black uppercase tracking-[0.12em]">
                Xem ngay
              </span>
            </div>
          );
        })()}
      </div>

      {/* Info */}
      <div className="mt-2.5 px-0.5">
        <p className="text-[8px] font-black uppercase tracking-[0.15em] text-gray-400 mb-0.5">
          {product.category}
        </p>
        <p className="text-[11px] font-bold text-gray-900 uppercase tracking-wide leading-tight line-clamp-2 group-hover:text-gray-500 transition-colors duration-200">
          {product.name}
        </p>
        <div className="flex items-center gap-1.5 mt-1.5">
          <span className="text-[11px] font-bold text-gray-900">
            {formatCurrency(product.price)}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-[10px] text-gray-400 line-through">
              {formatCurrency(product.originalPrice)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

PromoProductCard.propTypes = {
  product: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
    originalPrice: PropTypes.number,
    imageUrl: PropTypes.string,
    category: PropTypes.string,
  }).isRequired,
};

/* ── Campaign Card ── */
function CampaignCard({ campaign, allProducts }) {
  const meta = platformMeta[campaign.platform] || platformMeta.Khác;
  const linkedProds = (campaign.linkedProducts || [])
    .map((pid) => allProducts.find((p) => p.id === pid))
    .filter(Boolean)
    .slice(0, 4);

  if (linkedProds.length === 0) return null;

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E8E2DA] bg-white">

      {/* ── Campaign Header ── dark charcoal, accent left-border */}
      <div
        className="relative px-6 py-5"
        style={{
          background: '#1A1A1A',
          borderLeft: `4px solid ${meta.accent}`,
        }}
      >

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Left: name + meta */}
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-base font-black flex-shrink-0 overflow-hidden"
              style={{ background: meta.accent + '22', color: meta.accent }}
            >
              {(() => {
                if (campaign.platform === 'TikTok') {
                  return (
                    <LottiePlayer
                      src="https://lottie.host/06c2da1b-a4f2-4a67-ae95-e46e25aa8e58/jW9TPImGem.lottie"
                      loop
                      autoplay
                      defer={true}
                      style={{ width: '100%', height: '100%', transform: 'scale(1.3)' }}
                    />
                  );
                }
                if (campaign.platform === 'Facebook') {
                  return (
                    <LottiePlayer
                      src="https://lottie.host/7406b13a-06c0-4b61-8139-40e39369b96d/D6fC4iAhjU.lottie"
                      loop
                      autoplay
                      defer={true}
                      style={{ width: '100%', height: '100%' }}
                    />
                  );
                }
                return meta.emoji;
              })()}
            </div>
            <div>
              <h3 className="text-sm font-black text-white uppercase tracking-[0.1em] leading-tight">
                {campaign.name}
              </h3>
              <div className="flex items-center gap-3 mt-1">
                <span className="text-[9px] font-black uppercase tracking-wider text-white/50">
                  {campaign.platform}
                </span>
                {campaign.endDate && (
                  <span className="flex items-center gap-1 text-[9px] font-bold text-white/50">
                    <Clock className="w-2.5 h-2.5" />
                    Còn <CountdownTimer endDate={campaign.endDate} />
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* CTA */}
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-5 py-2 border border-white/20 text-white text-[10px] font-black uppercase tracking-[0.12em] rounded-full hover:bg-white/10 transition-all duration-200 group/btn flex-shrink-0"
          >
            Xem deals
            <ArrowRight className="w-3 h-3 transition-transform group-hover/btn:translate-x-1" />
          </Link>
        </div>
      </div>

      {/* ── Description ── */}
      {campaign.description && (
        <div className="px-6 pt-5">
          <p className="text-xs text-gray-400 leading-relaxed">{campaign.description}</p>
        </div>
      )}

      {/* ── Products Grid ── */}
      <div className="p-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-6">
          {linkedProds.map((p) => (
            <PromoProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </div>
  );
}

CampaignCard.propTypes = {
  campaign: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string.isRequired,
    platform: PropTypes.string.isRequired,
    description: PropTypes.string,
    endDate: PropTypes.string,
    linkedProducts: PropTypes.arrayOf(PropTypes.oneOfType([PropTypes.string, PropTypes.number])),
  }).isRequired,
  allProducts: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
    originalPrice: PropTypes.number,
    imageUrl: PropTypes.string,
    category: PropTypes.string,
  })).isRequired,
};

/* ── Section ── */
export default function PromoBanner() {
  const { campaigns } = useCampaigns();
  const { products } = useProducts();

  const activeCampaigns = useMemo(
    () => campaigns.filter((c) => c.status === 'active' && (c.linkedProducts || []).length > 0),
    [campaigns],
  );

  if (activeCampaigns.length === 0) return null;

  return (
    <section className="bg-[#F5F1EC] relative overflow-hidden">
      <div className="pt-10 lg:pt-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section header */}
        <div className="mb-8 lg:mb-10">
          <p className="text-[9px] font-black uppercase tracking-[0.25em] text-[#9C8E7E] mb-1.5">
            Đang diễn ra
          </p>
          <div className="flex items-end justify-between">
            <h2 className="text-2xl lg:text-3xl font-black text-[#1A1209] uppercase tracking-tight">
              Chiến dịch Hot
            </h2>
            <Link
              to="/products"
              className="hidden sm:flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.15em] text-[#9C8E7E] hover:text-[#1A1209] transition-colors group"
            >
              Tất cả deals
              <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* Cards */}
        <div className="space-y-6 pb-14 lg:pb-20">
          {activeCampaigns.slice(0, 3).map((campaign) => (
            <CampaignCard key={campaign.id} campaign={campaign} allProducts={products} />
          ))}
        </div>
      </div>

      {/* Bottom wave — transitions to white (Featured Products) */}
      <div className="absolute bottom-0 left-0 right-0 leading-[0] pointer-events-none">
        <svg viewBox="0 0 1440 40" fill="none" className="w-full block" preserveAspectRatio="none" height="40">
          <path
            d="M0 40L48 34C96 28 192 17 288 13C384 9 480 11 576 14C672 17 768 20 864 19C960 17 1056 11 1152 10C1248 9 1344 14 1392 17L1440 20V40H0Z"
            fill="#ffffff"
          />
        </svg>
      </div>
    </section>
  );
}
