/**
 * PromoBanner — Premium promotional campaign section on public website.
 * Shows active campaigns with linked products in a visually stunning layout.
 */
import { useMemo, useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Flame, ArrowRight, Clock, ShoppingBag, Star, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCampaigns } from '../../store/CampaignContext';
import { useProducts } from '../../store/ProductContext';
import { formatCurrency } from '../../utils/formatters';

// Platform colors & emojis
const platformMeta = {
  TikTok: { emoji: '🎵', gradient: 'from-pink-500 via-rose-500 to-violet-500', light: 'from-pink-50 to-violet-50', border: 'border-pink-200', badge: 'bg-pink-100 text-pink-700' },
  Facebook: { emoji: '📘', gradient: 'from-blue-500 via-blue-600 to-indigo-600', light: 'from-blue-50 to-indigo-50', border: 'border-blue-200', badge: 'bg-blue-100 text-blue-700' },
  Instagram: { emoji: '📸', gradient: 'from-amber-500 via-pink-500 to-purple-600', light: 'from-amber-50 to-purple-50', border: 'border-pink-200', badge: 'bg-pink-100 text-pink-700' },
  Website: { emoji: '🌐', gradient: 'from-emerald-500 via-teal-500 to-cyan-500', light: 'from-emerald-50 to-cyan-50', border: 'border-emerald-200', badge: 'bg-emerald-100 text-emerald-700' },
  Zalo: { emoji: '💬', gradient: 'from-blue-400 via-sky-500 to-cyan-500', light: 'from-sky-50 to-cyan-50', border: 'border-sky-200', badge: 'bg-sky-100 text-sky-700' },
  YouTube: { emoji: '▶️', gradient: 'from-red-500 via-red-600 to-rose-600', light: 'from-red-50 to-rose-50', border: 'border-red-200', badge: 'bg-red-100 text-red-700' },
  'Google Ads': { emoji: '🔍', gradient: 'from-yellow-400 via-amber-500 to-orange-500', light: 'from-yellow-50 to-orange-50', border: 'border-amber-200', badge: 'bg-amber-100 text-amber-700' },
  Khác: { emoji: '🚀', gradient: 'from-gray-500 via-slate-600 to-gray-700', light: 'from-gray-50 to-slate-50', border: 'border-gray-200', badge: 'bg-gray-100 text-gray-700' },
};

function CountdownTimer({ endDate }) {
  const [timeLeft, setTimeLeft] = useState('');
  useEffect(() => {
    const calc = () => {
      const diff = new Date(endDate) - new Date();
      if (diff <= 0) { setTimeLeft('Đã kết thúc'); return; }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      if (d > 0) setTimeLeft(`${d} ngày ${h}h`);
      else { const m = Math.floor((diff % 3600000) / 60000); setTimeLeft(`${h}h ${m}m`); }
    };
    calc();
    const id = setInterval(calc, 60000);
    return () => clearInterval(id);
  }, [endDate]);
  return <span>{timeLeft}</span>;
}

function CampaignCard({ campaign, allProducts }) {
  const meta = platformMeta[campaign.platform] || platformMeta.Khác;
  const linkedProds = (campaign.linkedProducts || [])
    .map((pid) => allProducts.find((p) => p.id === pid))
    .filter(Boolean)
    .slice(0, 4);

  if (linkedProds.length === 0) return null;

  const scrollRef = useRef(null);

  return (
    <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${meta.light} border ${meta.border} p-1`}>
      {/* Inner content */}
      <div className="bg-white/80 backdrop-blur-sm rounded-[20px] overflow-hidden">
        {/* Campaign Header */}
        <div className={`relative bg-gradient-to-r ${meta.gradient} px-6 py-5 overflow-hidden`}>
          {/* Decorative circles */}
          <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/10 rounded-full" />
          <div className="absolute -bottom-12 -left-12 w-40 h-40 bg-white/5 rounded-full" />
          <div className="absolute top-4 right-20 w-16 h-16 bg-white/10 rounded-full" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="text-3xl">{meta.emoji}</div>
              <div>
                <h3 className="text-lg font-bold text-white leading-tight">{campaign.name}</h3>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-white/80 font-medium px-2 py-0.5 bg-white/20 rounded-full">
                    {campaign.platform}
                  </span>
                  {campaign.endDate && (
                    <span className="flex items-center gap-1 text-xs text-white/90 font-medium">
                      <Clock className="w-3 h-3" />
                      Còn <CountdownTimer endDate={campaign.endDate} />
                    </span>
                  )}
                </div>
              </div>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-gray-900 text-sm font-bold rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all group/btn"
            >
              Xem deals
              <ArrowRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* Description */}
        {campaign.description && (
          <div className="px-6 pt-4">
            <p className="text-sm text-gray-500 leading-relaxed">{campaign.description}</p>
          </div>
        )}

        {/* Products */}
        <div className="p-5">
          <div ref={scrollRef} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {linkedProds.map((p) => {
              const discount = p.originalPrice ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : 0;
              return (
                <Link key={p.id} to={`/products/${p.id}`} className="group/prod bg-white rounded-2xl border border-gray-100 overflow-hidden hover:border-brand-300 hover:shadow-lg hover:shadow-brand-500/10 hover:-translate-y-1 transition-all duration-300">
                  <div className="aspect-square overflow-hidden relative bg-gray-50">
                    <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover transition-transform duration-500 group-hover/prod:scale-110" loading="lazy" />
                    {discount > 0 && (
                      <div className="absolute top-2 left-2 px-2 py-0.5 bg-gradient-to-r from-rose-500 to-pink-500 text-white text-xs font-bold rounded-lg shadow-md">
                        -{discount}%
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <p className="text-sm font-medium text-gray-800 truncate group-hover/prod:text-brand-600 transition-colors">{p.name}</p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-base font-bold text-brand-600">{formatCurrency(p.price)}</span>
                    </div>
                    {p.originalPrice && (
                      <span className="text-xs text-gray-400 line-through">{formatCurrency(p.originalPrice)}</span>
                    )}
                    <div className="flex items-center gap-1 mt-2">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-3 h-3 ${i < 4 ? 'text-amber-400 fill-amber-400' : 'text-gray-200 fill-gray-200'}`} />
                      ))}
                      <span className="text-xs text-gray-400 ml-1">4.8</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PromoBanner() {
  const { campaigns } = useCampaigns();
  const { products } = useProducts();

  const activeCampaigns = useMemo(
    () => campaigns.filter((c) => c.status === 'active' && (c.linkedProducts || []).length > 0),
    [campaigns]
  );

  if (activeCampaigns.length === 0) return null;

  return (
    <section className="py-12 lg:py-20 bg-gradient-to-b from-white via-gray-50/50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-rose-50 to-amber-50 border border-rose-100 text-rose-600 text-xs font-bold mb-4">
            <Flame className="w-4 h-4 fill-current" />
            CHIẾN DỊCH ĐANG CHẠY
            <Sparkles className="w-4 h-4" />
          </div>
          <h2 className="text-3xl lg:text-4xl font-extrabold text-gray-900 mb-3">
            Deals đang{' '}
            <span className="bg-gradient-to-r from-rose-500 via-pink-500 to-violet-500 bg-clip-text text-transparent">
              cực hot
            </span>
            {' '}🔥
          </h2>
          <p className="text-gray-500 max-w-lg mx-auto">
            Các chiến dịch khuyến mãi với sản phẩm được chọn lọc, giá ưu đãi đặc biệt
          </p>
        </div>

        {/* Campaign Cards */}
        <div className="space-y-6">
          {activeCampaigns.slice(0, 3).map((campaign) => (
            <CampaignCard key={campaign.id} campaign={campaign} allProducts={products} />
          ))}
        </div>
      </div>
    </section>
  );
}
