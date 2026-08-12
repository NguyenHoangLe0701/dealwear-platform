import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Flame } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import api from '../../services/api';

const DEFAULT_TICKER_ITEMS = [
  { id: '1', label: 'Áo Khoác Denim Vintage JDM', discount: '-35%', platform: 'Partner Shop', path: '/shops', isPartner: true },
  { id: '2', label: 'Giày Sneaker Streetwear Retro', discount: '-40%', platform: 'Shopee', path: '/products', isPartner: false },
  { id: '3', label: 'Quần Jeans Japanese Washed', discount: '-25%', platform: 'Partner Shop', path: '/shops', isPartner: true },
  { id: '4', label: 'Áo Hoodie Oversize Local Brand', discount: '-30%', platform: 'Shopee', path: '/products', isPartner: false },
];

function calculateDiscountText(p, defaultText = 'HOT DEAL') {
  if (p.discount) return `-${p.discount}%`;
  const original = p.originalPrice || p.shopPrice;
  const current = p.price || p.dealwearPrice;
  if (original && current && original > current) {
    return `-${Math.round((1 - current / original) * 100)}%`;
  }
  return defaultText;
}

function getPlatformBadgeClass(isPartner, isShopee) {
  if (isPartner) {
    return 'bg-purple-500/15 text-purple-300 border-purple-500/30';
  }
  if (isShopee) {
    return 'bg-orange-500/15 text-orange-400 border-orange-500/30';
  }
  return 'bg-blue-500/15 text-blue-300 border-blue-500/30';
}

export default function LiveTickerBar() {
  const [tickerItems, setTickerItems] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    let isMounted = true;
    const fetchRealDeals = async () => {
      try {
        const [affRes, partnerRes] = await Promise.allSettled([
          api.get('/affiliates/products/paged', { params: { page: 0, size: 10 } }),
          api.get('/products/partner-shops/public/products', { params: { page: 0, size: 10, status: 'APPROVED' } })
        ]);

        const items = [];

        // Parse Affiliate deals
        if (affRes.status === 'fulfilled' && affRes.value?.data?.data?.content) {
          const affContent = affRes.value.data.data.content;
          affContent.forEach(p => {
            items.push({
              id: p.id,
              label: p.name || p.title,
              discount: calculateDiscountText(p, 'DEAL HOT'),
              platform: p.sellerName || p.platform || 'Shopee',
              path: `/products/${p.id}`,
              isPartner: false
            });
          });
        }

        // Parse Partner products
        if (partnerRes.status === 'fulfilled') {
          const raw = partnerRes.value.data;
          const partnerContent = raw.content || raw.data?.content || (Array.isArray(raw) ? raw : []);
          partnerContent.forEach(p => {
            if ((p.category || '').toUpperCase() === 'VLOG') return;
            items.push({
              id: p.id,
              label: p.name,
              discount: calculateDiscountText(p, 'GIÁ TỐT'),
              platform: p.shopName || 'Partner Shop',
              path: `/jdm-prints/${p.id}`,
              isPartner: true
            });
          });
        }

        if (isMounted && items.length > 0) {
          setTickerItems(items);
        }
      } catch (err) {
        console.warn('Could not fetch real ticker deals:', err);
      }
    };

    fetchRealDeals();
    return () => { isMounted = false; };
  }, []);

  const displayItems = tickerItems.length > 0 ? tickerItems : DEFAULT_TICKER_ITEMS;
  const doubled = [...displayItems, ...displayItems];

  useEffect(() => {
    if (displayItems.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % displayItems.length);
    }, 3500);
    return () => clearInterval(interval);
  }, [displayItems.length]);

  const currentItem = displayItems[currentIndex];
  const isCurrentShopee = currentItem ? (currentItem.platform || '').toLowerCase().includes('shopee') : false;

  return (
    <div className="live-ticker-bar overflow-hidden bg-slate-950/95 border-b border-surface-800/60 backdrop-blur-md select-none fixed top-0 left-0 right-0 z-[60]">
      <div className="flex items-center h-[30px]">

        {/* LIVE Badge */}
        <div className="shrink-0 flex items-center gap-1.5 px-3 h-full bg-gradient-to-r from-red-600 via-brand-600 to-purple-600 shadow-md z-10">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
          </span>
          <span className="text-[9px] font-black text-white uppercase tracking-widest flex items-center gap-1">
            <Flame className="w-3 h-3 text-amber-300 fill-amber-300" /> LIVE DEALS
          </span>
        </div>

        {/* Marquee Ticker Stream (Desktop) */}
        <div className="hidden sm:block overflow-hidden flex-1 group">
          <div 
            className="animate-marquee whitespace-nowrap flex items-center group-hover:[animation-play-state:paused]"
            style={{ animationDuration: '70s' }}
          >
            {doubled.map((item, i) => {
              const isShopee = (item.platform || '').toLowerCase().includes('shopee');
              return (
                <Link 
                  key={`${item.id}-${i}`} 
                  to={item.path} 
                  className="inline-flex items-center gap-2 px-4 hover:bg-white/5 py-1 rounded-full transition-colors cursor-pointer"
                >
                  <span className="text-[10px] font-semibold text-slate-200 hover:text-brand-400 transition-colors line-clamp-1 max-w-[220px] sm:max-w-xs">
                    {item.label}
                  </span>
                  <span className="text-[9px] font-black text-amber-400 bg-amber-400/10 border border-amber-400/25 px-1.5 py-0.2 rounded-md">
                    {item.discount}
                  </span>
                  <span
                    className={`text-[8px] font-bold px-1.5 py-0.2 rounded-md border ${getPlatformBadgeClass(item.isPartner, isShopee)}`}
                  >
                    {item.platform}
                  </span>
                  <span className="text-slate-700 ml-1">·</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Vertical Slider Ticker (Mobile) */}
        <div className="sm:hidden overflow-hidden flex-1 relative h-full flex items-center">
          <AnimatePresence mode="popLayout">
            {currentItem && (
              <motion.div
                key={currentIndex}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -20, opacity: 0 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="absolute inset-0 flex items-center w-full px-2"
              >
                <Link to={currentItem.path} className="flex items-center gap-2 w-full truncate">
                  <span className="text-[9px] font-black text-amber-400 bg-amber-400/10 border border-amber-400/25 px-1 rounded-sm shrink-0">
                    {currentItem.discount}
                  </span>
                  <span className="text-[10px] font-semibold text-slate-200 truncate flex-1">
                    {currentItem.label}
                  </span>
                </Link>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
