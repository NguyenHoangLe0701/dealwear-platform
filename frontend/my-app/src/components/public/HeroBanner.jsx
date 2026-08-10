/**
 * HeroBanner — Premium 2-column split hero (Shopee-inspired).
 * Flash Sale badge, Countdown, Social Proof, Deal badge, kinetic typography.
 */
import { ArrowRight, TrendingUp, Zap, ShieldCheck, Eye, ShoppingBag, Flame } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import LottiePlayer from './LottiePlayer';
import { useTheme } from '../../store/ThemeContext';
/* eslint-disable no-unused-vars */
import { m, AnimatePresence } from 'framer-motion';

/* Static category config */
const CATEGORIES = [
  {
    label: 'Thời Trang', image: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=150&h=150&fit=crop&q=80', path: '/products?category=Thời+trang',
    badge: '✨ Trending hôm nay',
    desc: 'Hàng nghìn outfit xịn từ các thương hiệu hàng đầu. Deals độc quyền cập nhật mỗi ngày.',
    sold: '2.4K', viewers: 189, discount: 45,
  },
  {
    label: 'Giày Dép', image: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=150&h=150&fit=crop&q=80', path: '/products?category=Giày+dép',
    badge: '🔥 Hot nhất tuần',
    desc: 'Nike, Adidas, Converse với giá không tưởng. Hàng chính hãng, link gốc, giao ngay.',
    sold: '1.8K', viewers: 312, discount: 55,
  },
  {
    label: 'Túi Xách', image: 'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=150&h=150&fit=crop&q=80', path: '/products?category=Túi+xách',
    badge: '💎 Hàng cao cấp',
    desc: 'Túi da, túi vải, hàng hiệu với mức giảm không thể tin được. Xác minh link 100%.',
    sold: '987', viewers: 203, discount: 60,
  },
  {
    label: 'Mỹ Phẩm', image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=150&h=150&fit=crop&q=80', path: '/products?category=Mỹ+phẩm',
    badge: '🌸 Best seller',
    desc: 'Skincare, makeup chính hãng từ Hàn Quốc, Nhật Bản. Giá tốt nhất, ship nhanh nhất.',
    sold: '3.1K', viewers: 421, discount: 40,
  },
  {
    label: 'Điện Tử', image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=150&h=150&fit=crop&q=80', path: '/products?category=Điện+tử',
    badge: '⚡ Flash sale',
    desc: 'iPhone, Samsung, tai nghe phụ kiện chính hãng giảm sốc. Cập nhật liên tục mỗi ngày.',
    sold: '756', viewers: 538, discount: 35,
  },
];

/* Countdown target: 2 hours from page load */
function useCountdown() {
  const [targetTime] = useState(() => Date.now() + 2 * 60 * 60 * 1000);
  const [time, setTime] = useState({ h: '02', m: '00', s: '00' });
  useEffect(() => {
    const tick = () => {
      const diff = Math.max(0, targetTime - Date.now());
      const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
      const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
      const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
      setTime({ h, m, s });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [targetTime]);
  return time;
}

export default function HeroBanner() {
  'use no memo';
  const [{ active, prevActive }, setSlideState] = useState({ active: 0, prevActive: 0 });
  const { categoryColors, themeMode } = useTheme();
  const countdown = useCountdown();

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideState((s) => ({
        prevActive: s.active,
        active: (s.active + 1) % CATEGORIES.length
      }));
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  const cats = CATEGORIES.map((c, i) => ({ ...c, ...categoryColors[i] }));
  const cat = cats[active];
  const prevCat = cats[prevActive];

  return (
    <section
      className="relative overflow-hidden pt-[140px] -mt-[86px]"
      style={{ minHeight: '85vh' }}
    >
      {/* ═══ BG Layers ═══ */}
      <div className="absolute inset-0 w-full h-full z-0" style={{ background: prevCat.gradient }} />

      <AnimatePresence>
        <m.div key={`crests-${active}`} className="absolute inset-0 pointer-events-none overflow-hidden z-[1]">
          <m.div
            className="absolute top-0 bottom-0"
            style={{ width: '160vw', borderTopLeftRadius: '50% 100%', borderBottomLeftRadius: '50% 100%', background: `linear-gradient(90deg, transparent 0%, ${cat.accent}25 50%, ${cat.accent}40 100%)` }}
            initial={{ x: '100vw' }} animate={{ x: '-60vw' }}
            exit={{ opacity: 0, transition: { duration: 0 } }}
            transition={{ duration: 1, ease: [0.25, 0.46, 0.45, 0.94] }}
          />
          <m.div
            className="absolute top-0 bottom-0"
            style={{ width: '160vw', borderTopLeftRadius: '50% 100%', borderBottomLeftRadius: '50% 100%', background: `linear-gradient(90deg, transparent 0%, ${cat.accent}45 50%, ${cat.accent}65 100%)` }}
            initial={{ x: '100vw' }} animate={{ x: '-60vw' }}
            exit={{ opacity: 0, transition: { duration: 0 } }}
            transition={{ duration: 1, delay: 0.12, ease: [0.25, 0.46, 0.45, 0.94] }}
          />
        </m.div>
      </AnimatePresence>

      <AnimatePresence>
        <m.div
          key={`main-${active}`}
          className="absolute top-0 bottom-0 z-[2]"
          style={{ width: '160vw', borderTopLeftRadius: '50% 100%', borderBottomLeftRadius: '50% 100%', background: cat.gradient }}
          initial={{ x: '100vw' }} animate={{ x: '-60vw' }}
          exit={{ opacity: 0, transition: { duration: 0 } }}
          transition={{ duration: 1.2, delay: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
        />
      </AnimatePresence>

      {/* Marquee */}
      <div className="absolute inset-0 pointer-events-none z-[3] overflow-hidden" style={{ transform: 'rotate(-8deg)', transformOrigin: 'center center' }}>
        <div className="absolute top-1/2 -translate-y-1/2 left-0" style={{ width: '300vw' }}>
          <m.div
            animate={{ x: ['0%', '-33.33%'] }}
            transition={{ ease: 'linear', duration: 30, repeat: Infinity }}
            className="flex whitespace-nowrap font-black uppercase select-none leading-none"
            style={{ fontSize: '320px', letterSpacing: '-0.02em', color: cat.accent, opacity: 0.06 }}
          >
            {['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l'].map((id) => (
              <span key={`ticker-${cat.label}-${id}`}>{cat.label}&nbsp;•&nbsp;DEALWEAR&nbsp;•&nbsp;</span>
            ))}
          </m.div>
        </div>
      </div>

      <div className="absolute inset-0 pointer-events-none transition duration-1000 z-0" style={{ background: cat.radial }} />
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none z-0" style={{ backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)', backgroundSize: '28px 28px' }} />

      {/* ═══ Main Content ═══ */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 flex flex-col lg:flex-row items-center gap-0 lg:gap-8 min-h-[calc(85vh-86px)]">

        {/* ──────── LEFT ──────── */}
        <div className="flex-1 pt-4 sm:pt-6 pb-6 lg:py-8 flex flex-col items-center text-center lg:items-start lg:text-left justify-center w-full lg:max-w-[600px] mx-auto lg:mx-0">

          {/* Flash Sale Badge */}
          <m.div
            initial={{ opacity: 0, y: -16, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-white text-[12px] font-black tracking-wide mb-3 shadow-lg"
            style={{ background: `linear-gradient(90deg, #ff4500, ${cat.accent})`, boxShadow: `0 4px 20px ${cat.accent}60` }}
          >
            <Flame className="w-3.5 h-3.5 animate-pulse" />
            FLASH SALE ĐANG DIỄN RA
          </m.div>

          {/* Countdown Timer */}
          <m.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="flex items-center gap-2 mb-4"
          >
            <span className="text-[12px] text-gray-700 dark:text-gray-300 font-medium">🕐 Kết thúc sau:</span>
            {[countdown.h, countdown.m, countdown.s].map((val, i) => (
              <span key={['h', 'm', 's'][i]} className="flex items-center gap-1">
                <span
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-[16px] font-black text-gray-900 dark:text-white shadow-inner bg-black/5 dark:bg-white/15 border border-black/10 dark:border-white/20 backdrop-blur-md"
                >
                  {val}
                </span>
                {i < 2 && <span className="text-gray-900 dark:text-white font-black text-[18px] opacity-60">:</span>}
              </span>
            ))}
          </m.div>

          {/* Headline */}
          <div className="mb-3 sm:mb-4 min-h-[120px] sm:min-h-[150px]">
            <AnimatePresence mode="wait">
              <m.h1
                key={active}
                initial="hidden"
                animate="visible"
                exit="exit"
                variants={{ visible: { transition: { staggerChildren: 0.1 } }, exit: { transition: { staggerChildren: 0.05 } } }}
                className="font-black leading-[1.05] tracking-[-0.03em]"
              >
                <div className="overflow-hidden">
                  <m.span
                    variants={{ hidden: { y: '100%' }, visible: { y: '0%', transition: { duration: 0.6, ease: [0.76, 0, 0.24, 1] } }, exit: { y: '-100%', transition: { duration: 0.4 } } }}
                    className="block text-[36px] sm:text-[44px] lg:text-[54px] text-transparent"
                    style={{ WebkitTextStroke: themeMode === 'dark' ? '2px rgba(255,255,255,0.9)' : '2px #111827' }}
                  >Săn Deal</m.span>
                </div>
                <div className="overflow-hidden -mt-1">
                  <m.span
                    variants={{ hidden: { y: '100%', opacity: 0 }, visible: { y: '0%', opacity: 1, transition: { duration: 0.6, ease: [0.76, 0, 0.24, 1] } }, exit: { y: '-100%', opacity: 0, transition: { duration: 0.4 } } }}
                    className="block text-[32px] sm:text-[40px] lg:text-[48px] whitespace-nowrap"
                    style={{ color: cat.accent, textShadow: `0 4px 24px ${cat.accent}60` }}
                  >{cat.label}</m.span>
                </div>
                <div className="overflow-hidden -mt-1">
                  <m.span
                    variants={{ hidden: { y: '100%' }, visible: { y: '0%', transition: { duration: 0.6, ease: [0.76, 0, 0.24, 1] } }, exit: { y: '-100%', transition: { duration: 0.4 } } }}
                    className="block text-[32px] sm:text-[40px] lg:text-[48px] text-gray-900 dark:text-white"
                  >Giá <span className="italic font-normal opacity-70">Tốt Nhất.</span></m.span>
                </div>
              </m.h1>
            </AnimatePresence>
          </div>

          {/* Deal Badge + Social Proof */}
          <AnimatePresence mode="wait">
            <m.div
              key={active}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4 }}
              className="flex items-center gap-3 mb-4"
            >
              {/* Discount Badge */}
              <div
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-white shadow-lg"
                style={{ background: `linear-gradient(135deg, ${cat.accent}, ${cat.accent}cc)`, boxShadow: `0 6px 20px ${cat.accent}50` }}
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span className="text-[15px] font-black">−{cat.discount}%</span>
              </div>
              {/* Stats */}
              <div className="flex flex-col items-start">
                <div className="flex items-center gap-1 text-[12px] font-bold text-gray-800 dark:text-white/90">
                  <ShoppingBag className="w-3 h-3" />
                  Đã bán <span style={{ color: cat.accent }}>{cat.sold}</span>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-gray-600 dark:text-white/60">
                  <Eye className="w-3 h-3" />
                  <span className="font-semibold text-gray-900 dark:text-white/80">{cat.viewers}</span> người đang xem
                </div>
              </div>
            </m.div>
          </AnimatePresence>

          {/* Description */}
          <AnimatePresence mode="wait">
            <m.p
              key={`desc-${active}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="text-[13.5px] lg:text-[14.5px] text-gray-700 dark:text-white/70 leading-[1.7] mb-6 w-full sm:max-w-[460px] px-2 sm:px-0"
            >
              {cat.desc}
            </m.p>
          </AnimatePresence>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-2.5 w-full px-4 sm:px-0">
            <Link
              to={cat.path}
              className="w-full sm:w-auto inline-flex justify-center items-center gap-2 px-7 py-3.5 text-white text-[14px] font-black rounded-full shadow-xl transition duration-200 hover:-translate-y-1 hover:shadow-2xl group"
              style={{ background: cat.btnGradient, boxShadow: `0 10px 32px ${cat.accent}45` }}
            >
              <Flame className="w-4 h-4" />
              Săn Deal Ngay
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/products"
              className="w-full sm:w-auto inline-flex justify-center items-center gap-2 px-7 py-3.5 text-[14px] font-semibold rounded-full border-2 bg-gray-900/5 dark:bg-white/10 hover:bg-gray-900/10 dark:hover:bg-white/20 backdrop-blur-sm transition duration-200 hover:-translate-y-0.5 text-gray-900 dark:text-white border-gray-900/20 dark:border-white/30"
            >
              <TrendingUp className="w-4 h-4" />
              Xem tất cả deals
            </Link>
          </div>

          {/* Slide Dots */}
          <div className="flex items-center gap-2 mt-6">
            {cats.map((c, i) => {
              const inactiveBg = themeMode === 'dark' ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.25)';
              return (
                <button type="button"
                  key={c.label}
                  aria-label={`Chuyển đến slide ${c.label}`}
                  onClick={() => setSlideState({ prevActive: active, active: i })}
                  className="transition duration-300 rounded-full"
                  style={{
                    width: i === active ? '24px' : '7px',
                    height: '7px',
                    background: i === active ? c.accent : inactiveBg,
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* ──────── RIGHT ──────── */}
        <div className="flex-1 hidden md:flex items-center justify-center py-6 lg:py-10 relative">

          {/* Spinning ring */}
          <m.div
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            className="absolute w-[320px] lg:w-[440px] h-[320px] lg:h-[440px] rounded-full border border-dashed opacity-20 transition duration-1000"
            style={{ borderColor: cat.accent }}
          />
          <div
            className="absolute w-[260px] lg:w-[350px] h-[260px] lg:h-[350px] rounded-full border-2 opacity-10 transition duration-1000"
            style={{ borderColor: cat.accent }}
          />

          {/* Lottie Mascot */}
          <div className="relative z-10 flex items-center justify-center w-[280px] h-[280px] sm:w-[340px] sm:h-[340px] lg:w-[380px] lg:h-[380px]">
            <LottiePlayer
              src="/assets/lottie/mascot.lottie"
              style={{ width: '100%', height: '100%' }}
            />
          </div>

          {/* Floating card — Deal mới nhất + discount */}
          <m.div
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.5, type: 'spring', stiffness: 100 }}
            className="absolute top-10 left-0 rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.2)] backdrop-blur-xl bg-white/70 dark:bg-[#1a1d24]/60 border border-white/40 dark:border-white/10 px-4 py-3 flex items-center gap-3 z-20 overflow-hidden group"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/60 to-transparent dark:from-white/5 dark:to-transparent pointer-events-none" />
            
            <div 
              className="relative w-11 h-11 rounded-full flex items-center justify-center shrink-0 overflow-hidden bg-white/10"
              style={{ border: `2px solid ${cat.accent}60`, boxShadow: `0 0 16px ${cat.accent}40` }}
            >
              <img src={cat.image} alt={cat.label} className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-500" />
            </div>

            <div className="relative z-10">
              <p className="text-[13px] font-extrabold text-gray-900 dark:text-white leading-tight tracking-wide">Deal Mới Nhất</p>
              <p className="text-[11px] font-medium mt-1 flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                <Zap className="w-3 h-3" style={{ color: cat.accent }} />
                Cập nhật 6h/lần
              </p>
            </div>

            <AnimatePresence mode="wait">
              <m.div
                key={active}
                initial={{ scale: 0.5, opacity: 0, x: -10 }}
                animate={{ scale: 1, opacity: 1, x: 0 }}
                exit={{ scale: 0.5, opacity: 0, x: 10 }}
                className="relative ml-2 z-10"
              >
                <div 
                  className="px-2.5 py-1.5 rounded-xl text-[13px] font-black text-white shadow-lg flex items-center justify-center tracking-tight"
                  style={{ background: `linear-gradient(135deg, ${cat.accent}, ${cat.accent}dd)`, boxShadow: `0 4px 12px ${cat.accent}50` }}
                >
                  −{cat.discount}%
                </div>
              </m.div>
            </AnimatePresence>
          </m.div>

          {/* Floating card — Discount + viewers */}
          <m.div
            initial={{ opacity: 0, x: 30, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ delay: 0.7, type: 'spring', stiffness: 100 }}
            className="absolute bottom-12 right-0 rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.2)] backdrop-blur-xl bg-white/70 dark:bg-[#1a1d24]/60 border border-white/40 dark:border-white/10 px-5 py-4 z-20 text-center overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-white/60 to-transparent dark:from-white/5 dark:to-transparent pointer-events-none" />
            <div className="relative z-10">
              <AnimatePresence mode="wait">
                <m.p
                  key={`disc-${active}`}
                  initial={{ y: 6, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -6, opacity: 0 }}
                  className="text-[32px] font-black leading-none drop-shadow-sm"
                  style={{ color: cat.accent, textShadow: `0 4px 16px ${cat.accent}30` }}
                >
                  −{cat.discount}%
                </m.p>
              </AnimatePresence>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1.5 font-bold uppercase tracking-wider">Giảm hôm nay</p>
              <div className="flex items-center justify-center gap-1.5 mt-2 bg-black/5 dark:bg-black/20 rounded-full py-1 px-2 border border-black/5 dark:border-white/5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">{cat.viewers} đang xem</span>
              </div>
            </div>
          </m.div>

          {/* Floating pill — verified */}
          <m.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.9, type: 'spring', stiffness: 120 }}
            className="absolute top-1/2 -translate-y-1/2 -right-4 rounded-full shadow-[0_8px_24px_rgba(0,0,0,0.15)] backdrop-blur-md bg-white/80 dark:bg-[#1a1d24]/80 border border-white/50 dark:border-white/10 px-4 py-2 flex items-center gap-2 z-20"
          >
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-white/40 to-transparent dark:from-white/5 dark:to-transparent pointer-events-none" />
            <ShieldCheck className="relative z-10 w-4 h-4 text-emerald-500" />
            <span className="relative z-10 text-[11px] font-bold text-gray-800 dark:text-white/90 tracking-wide">Đã xác minh</span>
          </m.div>

          {/* Floating pill — live */}
          <m.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, type: 'spring' }}
            className="absolute top-14 right-4 rounded-full shadow-[0_8px_24px_rgba(0,0,0,0.15)] backdrop-blur-md bg-white/80 dark:bg-[#1a1d24]/80 border border-white/50 dark:border-white/10 px-3.5 py-1.5 flex items-center gap-2 z-20"
          >
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-white/40 to-transparent dark:from-white/5 dark:to-transparent pointer-events-none" />
            <span className="relative z-10 w-2 h-2 rounded-full bg-orange-500 animate-pulse shadow-[0_0_8px_rgba(249,115,22,0.8)]" />
            <span className="relative z-10 text-[11px] font-bold text-gray-800 dark:text-white/90 tracking-wide">Shopee · Lazada</span>
          </m.div>
        </div>
      </div>

      {/* ═══ Scroll Indicator ═══ */}
      <m.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8, duration: 1 }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-20 hidden lg:flex"
      >
        <span className="text-[10px] font-bold tracking-widest uppercase text-gray-500 dark:text-white/40">Cuộn xuống</span>
        <div className="w-7 h-11 rounded-full border-2 border-gray-400 dark:border-white/30 flex justify-center pt-2">
          <m.div
            animate={{ y: [0, 12, 0] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
            className="w-1 h-2 rounded-full"
            style={{ backgroundColor: cat.accent }}
          />
        </div>
      </m.div>

    </section>
  );
}
