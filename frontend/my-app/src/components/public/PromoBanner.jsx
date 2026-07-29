/**
 * PromoBanner — Campaign section with high-end luxury e-commerce design.
 */
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, ImageOff, Sparkles } from 'lucide-react';
import LottiePlayer from './LottiePlayer';
import { useCampaigns } from '../../store/CampaignContext';
import { useProducts } from '../../store/ProductContext';
import { formatCurrency } from '../../utils/formatters';
import PropTypes from 'prop-types';

/* Platform accent colors */
const platformMeta = {
  TikTok: { emoji: '♪', accent: '#FF0050' },
  Facebook: { emoji: 'f', accent: '#1877F2' },
  Instagram: { emoji: '◈', accent: '#DD2A7B' },
  Website: { emoji: '◉', accent: '#10B981' },
  Zalo: { emoji: '◎', accent: '#0068FF' },
  YouTube: { emoji: '▶', accent: '#FF0000' },
  'Google Ads': { emoji: 'G', accent: '#F59E0B' },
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

/* ── Sleek Product Card ── */
function PromoProductCard({ product }) {
  const [imgError, setImgError] = useState(false);
  const discount = product.originalPrice && product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  return (
    <Link
      to={`/products/${product.id}`}
      className="group flex flex-col h-full bg-white dark:bg-surface-900 p-3 rounded-2xl border border-gray-200/80 dark:border-surface-800/80 hover:border-emerald-500/50 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
    >
      {/* Image Container */}
      <div className="relative w-full aspect-3/4 overflow-hidden rounded-xl bg-[#F0EDE8] dark:bg-surface-800">
        {imgError ? (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <ImageOff className="w-8 h-8" />
          </div>
        ) : (
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-106"
          />
        )}

        {/* Discount Badge */}
        {discount > 0 && (
          <div className="absolute top-2.5 left-2.5 z-10">
            <span className="px-2.5 py-0.5 bg-rose-500 text-white text-[10px] font-black uppercase tracking-wider rounded-full shadow-sm">
              −{discount}%
            </span>
          </div>
        )}

        {/* Hover Quick Action */}
        <div className="absolute inset-x-2.5 bottom-2.5 z-10 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
          <div className="w-full py-2 bg-gray-900/90 text-white text-[10px] font-black uppercase tracking-widest text-center rounded-lg shadow-md">
            Xem ngay
          </div>
        </div>
      </div>

      {/* Info Section */}
      <div className="mt-3 flex flex-col justify-between flex-1 px-0.5">
        <div>
          <span className="text-[9px] font-black uppercase tracking-widest text-gray-400 dark:text-surface-400 block mb-1">
            {product.category || 'Thời trang'}
          </span>
          <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wide leading-snug line-clamp-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
            {product.name}
          </h4>
        </div>

        {/* Price Row */}
        <div className="mt-3 pt-2 border-t border-gray-100 dark:border-surface-800 flex items-center gap-2">
          <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">
            {formatCurrency(product.price)}
          </span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-xs text-gray-400 line-through font-medium">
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

/* ── Campaign Card Component ── */
function CampaignCard({ campaign }) {
  const { fetchProductByIdApi } = useProducts();
  const [linkedProds, setLinkedProds] = useState([]);

  useEffect(() => {
    let active = true;
    const fetchLinked = async () => {
      const ids = (campaign.linkedProducts || []).slice(0, 4);
      const promises = ids.map(id => fetchProductByIdApi(id));
      const results = await Promise.all(promises);
      if (active) {
        setLinkedProds(results.filter(r => r.success).map(r => r.data));
      }
    };
    fetchLinked();
    return () => { active = false; };
  }, [campaign, fetchProductByIdApi]);

  const meta = platformMeta[campaign.platform] || platformMeta.Khác;

  if (linkedProds.length === 0) return null;

  return (
    <div className="rounded-3xl border border-gray-200/80 dark:border-surface-700/80 bg-white dark:bg-surface-900/60 overflow-hidden shadow-lg transition-all duration-300">
      
      {/* Campaign Header Banner */}
      <div className="relative px-6 py-5 bg-[#111827] text-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            {/* Platform Icon */}
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center text-lg font-black shrink-0 overflow-hidden bg-white/10 text-white"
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
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-white/15 text-white/90">
                  {campaign.platform}
                </span>
                {campaign.endDate && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold text-amber-300 bg-amber-400/15">
                    <Clock className="w-3 h-3" />
                    Còn <CountdownTimer endDate={campaign.endDate} />
                  </span>
                )}
              </div>

              <h3 className="text-base sm:text-lg font-black text-white uppercase tracking-wide mt-1">
                {campaign.name}
              </h3>

              {campaign.description && (
                <p className="text-xs text-gray-300 font-medium mt-1 line-clamp-1 max-w-2xl">
                  {campaign.description}
                </p>
              )}
            </div>
          </div>

          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-md transition-transform active:scale-95 shrink-0 self-start sm:self-center"
          >
            Khám Phá Deals
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Product Grid */}
      <div className="p-5 sm:p-6 bg-[#F5F1EC] dark:bg-surface-900/40">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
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
};

export default function PromoBanner() {
  const { campaigns } = useCampaigns();

  const activeCampaigns = campaigns.filter((c) => c.status === 'active' && (c.linkedProducts || []).length > 0);

  if (activeCampaigns.length === 0) return null;

  return (
    <section className="bg-[#FAF7F2] dark:bg-surface-900 py-10 lg:py-14 border-y border-gray-200/60 dark:border-surface-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Section Header */}
        <div className="flex items-center justify-between mb-6 lg:mb-8">
          <div>
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-xs font-black uppercase tracking-widest mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              Chiến Dịch Khuyến Mãi
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white uppercase tracking-tight">
              Deals Mới Nhất
            </h2>
          </div>

          <Link
            to="/products"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-gray-600 dark:text-surface-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
          >
            Tất cả sản phẩm
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Campaigns List */}
        <div className="space-y-8">
          {activeCampaigns.slice(0, 3).map((campaign) => (
            <CampaignCard key={campaign.id} campaign={campaign} />
          ))}
        </div>
      </div>
    </section>
  );
}
