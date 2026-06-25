/**
 * HeroBanner — Premium 2-column split hero.
 * Trái: Headline to, mô tả, CTA, stats | Phải: Lottie trong vòng tròn gradient.
 * Hỗ trợ chuyển slide tự động 15s/lần cùng hiệu ứng sóng cuộn bo tròn chảy qua mượt mà (Flawless Liquid Wave Wipe) từ phải qua trái.
 */
import { ArrowRight, TrendingUp, Zap, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import LottiePlayer from './LottiePlayer';
import { useTheme } from '../../store/ThemeContext';
/* eslint-disable no-unused-vars */
import { m, AnimatePresence } from 'framer-motion';

/* Static category config — chỉ có label, path, badge, desc. Màu sắc do ThemeContext sinh */
const CATEGORIES = [
  {
    label: 'Thời Trang', emoji: '👗', path: '/products?category=Thời+trang',
    badge: '✨ Trending hôm nay',
    desc: 'Hàng nghìn outfit xịn từ các thương hiệu hàng đầu. Deals độc quyền cập nhật mỗi ngày.',
  },
  {
    label: 'Giày Dép', emoji: '👟', path: '/products?category=Giày+dép',
    badge: '🔥 Hot nhất tuần',
    desc: 'Nike, Adidas, Converse với giá không tưởng. Hàng chính hãng, link gốc, giao ngay.',
  },
  {
    label: 'Túi Xách', emoji: '👜', path: '/products?category=Túi+xách',
    badge: '💎 Hàng cao cấp',
    desc: 'Túi da, túi vải, hàng hiệu với mức giảm không thể tin được. Xác minh link 100%.',
  },
  {
    label: 'Mỹ Phẩm', emoji: '💄', path: '/products?category=Mỹ+phẩm',
    badge: '🌸 Best seller',
    desc: 'Skincare, makeup chính hãng từ Hàn Quốc, Nhật Bản. Giá tốt nhất, ship nhanh nhất.',
  },
  {
    label: 'Điện Tử', emoji: '📱', path: '/products?category=Điện+tử',
    badge: '⚡ Flash sale',
    desc: 'iPhone, Samsung, tai nghe phụ kiện chính hãng giảm sốc. Cập nhật liên tục mỗi ngày.',
  },
];

const STATS = [
  { icon: '🛍️', value: '10,000+', label: 'Sản phẩm' },
  { icon: '👥', value: '50,000+', label: 'Khách hàng' },
  { icon: '✅', value: '100%',    label: 'Link gốc' },
  { icon: '⚡', value: '6h',      label: 'Cập nhật' },
];

export default function HeroBanner() {
  'use no memo';
  const [active, setActive] = useState(0);
  const [prevActive, setPrevActive] = useState(0);
  const { categoryColors, themeMode } = useTheme();

  // Chuyển slide chậm 15s một lần, lưu slide cũ vào ref
  useEffect(() => {
    const timer = setInterval(() => {
      setActive((prev) => {
        setPrevActive(prev);
        return (prev + 1) % CATEGORIES.length;
      });
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  // Merge static config + dynamic colors from theme
  const cats = CATEGORIES.map((c, i) => ({ ...c, ...categoryColors[i] }));
  const cat = cats[active];
  const prevCat = cats[prevActive];

  return (
    <section
      className="relative overflow-hidden pt-[86px] -mt-[86px]"
      style={{
        minHeight: '55vh',
      }}
    >
      {/* ═══ Layer 1: Nền slide CŨ — giữ nguyên màu cũ trong khi slide mới quét vào ═══ */}
      <div
        className="absolute inset-0 w-full h-full z-0"
        style={{ background: prevCat.gradient }}
      />

      {/* ═══ Layer 2: 2 crest sóng dẫn đầu bằng màu mới (nhạt hơn) ═══ */}
      <AnimatePresence>
        <m.div
          key={`crests-${active}`}
          className="absolute inset-0 pointer-events-none overflow-hidden z-[1]"
        >
          {/* Crest 1 — nhạt nhất, dẫn đầu */}
          <m.div
            className="absolute top-0 bottom-0"
            style={{
              width: '160vw',
              borderTopLeftRadius: '50% 100%',
              borderBottomLeftRadius: '50% 100%',
              background: `linear-gradient(90deg, transparent 0%, ${cat.accent}25 50%, ${cat.accent}40 100%)`,
            }}
            initial={{ x: '100vw' }}
            animate={{ x: '-60vw' }}
            exit={{ opacity: 0, transition: { duration: 0 } }}
            transition={{ duration: 1, delay: 0, ease: [0.25, 0.46, 0.45, 0.94] }}
          />
          {/* Crest 2 — đậm hơn, bước theo sau */}
          <m.div
            className="absolute top-0 bottom-0"
            style={{
              width: '160vw',
              borderTopLeftRadius: '50% 100%',
              borderBottomLeftRadius: '50% 100%',
              background: `linear-gradient(90deg, transparent 0%, ${cat.accent}45 50%, ${cat.accent}65 100%)`,
            }}
            initial={{ x: '100vw' }}
            animate={{ x: '-60vw' }}
            exit={{ opacity: 0, transition: { duration: 0 } }}
            transition={{ duration: 1, delay: 0.12, ease: [0.25, 0.46, 0.45, 0.94] }}
          />
        </m.div>
      </AnimatePresence>

      {/* ═══ Layer 3: Slide MỚI — quét vào bằng gradient thật, dừng lại vuông vức 100% ═══ */}
      <AnimatePresence>
        <m.div
          key={`main-${active}`}
          className="absolute top-0 bottom-0 z-[2]"
          style={{
            width: '160vw',
            borderTopLeftRadius: '50% 100%',
            borderBottomLeftRadius: '50% 100%',
            background: cat.gradient,
          }}
          initial={{ x: '100vw' }}
          animate={{ x: '-60vw' }}
          exit={{ opacity: 0, transition: { duration: 0 } }}
          transition={{ duration: 1.2, delay: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }}
        />
      </AnimatePresence>

      {/* Marquee — To + Xéo nghiêng kiểu Awwwards */}
      <div
        className="absolute inset-0 pointer-events-none z-[3] overflow-hidden"
        style={{ transform: 'rotate(-8deg)', transformOrigin: 'center center' }}
      >
        <div className="absolute top-1/2 -translate-y-1/2 left-0" style={{ width: '300vw' }}>
          <m.div
            animate={{ x: ['0%', '-33.33%'] }}
            transition={{ ease: 'linear', duration: 30, repeat: Infinity }}
            className="flex whitespace-nowrap font-black uppercase select-none leading-none"
            style={{ fontSize: '320px', letterSpacing: '-0.02em', color: cat.accent, opacity: 0.07 }}
          >
            {['a','b','c','d','e','f','g','h','i','j','k','l'].map((id) => (
              <span key={`ticker-${cat.label}-${id}`}>{cat.label}&nbsp;•&nbsp;DEALWEAR&nbsp;•&nbsp;</span>
            ))}
          </m.div>
        </div>
      </div>
      {/* Radial accent glow behind animation */}
      <div
        className="absolute inset-0 pointer-events-none transition-all duration-1000 z-0"
        style={{ background: cat.radial }}
      />

      {/* Subtle dot grid */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none z-0"
        style={{
          backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 flex flex-col lg:flex-row items-center gap-0 lg:gap-8 min-h-[calc(55vh-86px)]">

        {/* ──────────────── LEFT ──────────────── */}
        <div className="flex-1 pt-8 pb-6 lg:py-10 flex flex-col items-start justify-center max-w-[600px]">

          {/* Headline — Awwwards Kinetic Typography (Reveal) */}
          <div className="mb-4" style={{ minHeight: '160px' }}>
            <AnimatePresence mode="wait">
              <m.h1
                key={active}
                initial="hidden"
                animate="visible"
                exit="exit"
                variants={{
                  visible: { transition: { staggerChildren: 0.1 } },
                  exit: { transition: { staggerChildren: 0.05 } }
                }}
                className="font-black leading-[1.0] tracking-[-0.03em] relative"
              >
                {/* Dòng 1: Outline text */}
                <div className="overflow-hidden">
                  <m.span 
                    variants={{
                      hidden: { y: "100%" },
                      visible: { y: "0%", transition: { duration: 0.6, ease: [0.76, 0, 0.24, 1] } },
                      exit: { y: "-100%", transition: { duration: 0.4, ease: [0.76, 0, 0.24, 1] } }
                    }}
                    className="block text-[44px] lg:text-[54px] text-transparent relative z-10"
                    style={{ WebkitTextStroke: themeMode === 'dark' ? '2px rgba(255,255,255,0.9)' : '2px #111827' }}
                  >
                    Săn Deal
                  </m.span>
                </div>
                
                {/* Dòng 2: tên category */}
                <div className="overflow-hidden -mt-2">
                  <m.span
                    variants={{
                      hidden: { y: "100%", opacity: 0 },
                      visible: { y: "0%", opacity: 1, transition: { duration: 0.6, ease: [0.76, 0, 0.24, 1] } },
                      exit: { y: "-100%", opacity: 0, transition: { duration: 0.4, ease: [0.76, 0, 0.24, 1] } }
                    }}
                    className="block text-[40px] lg:text-[48px] whitespace-nowrap relative z-20"
                    style={{ color: cat.accent, textShadow: `0 4px 24px ${cat.accent}40` }}
                  >
                    {cat.label}
                  </m.span>
                </div>
                
                {/* Dòng 3: cố định có mix Serif (Awwwards Style) */}
                <div className="overflow-hidden -mt-1">
                  <m.span 
                    variants={{
                      hidden: { y: "100%" },
                      visible: { y: "0%", transition: { duration: 0.6, ease: [0.76, 0, 0.24, 1] } },
                      exit: { y: "-100%", transition: { duration: 0.4, ease: [0.76, 0, 0.24, 1] } }
                    }}
                    className="block text-[40px] lg:text-[48px] text-gray-900 dark:text-white relative z-10"
                  >
                    Giá Tốt <span className="italic font-normal text-gray-500 dark:text-surface-400 opacity-90">Nhất.</span>
                  </m.span>
                </div>
              </m.h1>
            </AnimatePresence>
          </div>

          {/* Description */}
          <p className="text-[14.5px] text-gray-500 dark:text-surface-400 leading-[1.6] mb-5 max-w-[460px]">
            {cat.desc}
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap items-center gap-2.5 mb-5">
            <Link
              to={cat.path}
              className="inline-flex items-center gap-2 px-7 py-3 text-white text-[13.5px] font-bold rounded-full shadow-lg transition-all duration-200 hover:-translate-y-1 hover:shadow-xl group"
              style={{ background: cat.btnGradient, boxShadow: `0 8px 28px ${cat.accent}35` }}
            >
              Khám phá ngay
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-7 py-3 text-[13.5px] font-semibold rounded-full border-2 bg-white/70 hover:bg-white transition-all duration-200 hover:-translate-y-0.5 shadow-sm"
              style={{ color: cat.accent, borderColor: cat.accent + '40' }}
            >
              <TrendingUp className="w-4 h-4" />
              Deals hot hôm nay
            </Link>
          </div>

        </div>

        {/* ──────────────── RIGHT ──────────────── */}
        <div className="flex-1 hidden lg:flex items-center justify-center py-12 relative perspective-[1000px]">

          {/* Outer decorative ring */}
          <div
            className="absolute w-[420px] h-[420px] rounded-full border border-dashed opacity-30 transition-all duration-1000"
            style={{ borderColor: cat.accent }}
          />
          {/* Inner decorative ring */}
          <div
            className="absolute w-[340px] h-[340px] rounded-full border-2 opacity-15 transition-all duration-1000"
            style={{ borderColor: cat.accent }}
          />

          {/* Lottie container */}
          <div className="relative z-10">
            <LottiePlayer
              src="https://lottie.host/e536b1ce-418c-4294-a725-fb567b5847f7/syoUNuoEBA.lottie"
              style={{ width: '380px', height: '380px' }}
            />
          </div>

          {/* Floating card — Deal mới nhất */}
          <div
            className="absolute top-10 left-0 bg-white dark:bg-surface-900 rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.12)] px-5 py-4 flex items-center gap-3.5 border border-gray-100 dark:border-surface-800 z-20"
          >
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
              style={{ background: cat.accentLight }}
            >
              {cat.emoji}
            </div>
            <div>
              <p className="text-[12px] font-black text-gray-900 dark:text-white leading-none">Deal mới nhất</p>
              <p className="text-[11px] text-gray-400 mt-0.5 flex items-center gap-1">
                <Zap className="w-3 h-3" style={{ color: cat.accent }} />
                Cập nhật 6h/lần
              </p>
            </div>
          </div>

          {/* Floating card — Discount */}
          <div className="absolute bottom-12 right-0 bg-white dark:bg-surface-900 rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.10)] px-5 py-4 border border-gray-100 dark:border-surface-800 z-20 text-center">
            <p className="text-[28px] font-black leading-none" style={{ color: cat.accent }}>−35%</p>
            <p className="text-[11px] text-gray-400 mt-1 font-medium">Giảm hôm nay</p>
          </div>

          {/* Floating pill — verified */}
          <div className="absolute top-1/2 -translate-y-1/2 -right-4 bg-white dark:bg-surface-900 rounded-full shadow-lg px-4 py-2 flex items-center gap-2 border border-gray-100 dark:border-surface-800 z-20">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span className="text-[11px] font-bold text-gray-700 dark:text-surface-200">Đã xác minh</span>
          </div>

          {/* Floating pill — live */}
          <div className="absolute top-16 right-4 bg-white dark:bg-surface-900 rounded-full shadow-md px-3.5 py-1.5 flex items-center gap-2 border border-gray-100 dark:border-surface-800 z-20">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[11px] font-bold text-gray-600 dark:text-surface-300">Shopee · Lazada</span>
          </div>

        </div>

      </div>
    </section>
  );
}
