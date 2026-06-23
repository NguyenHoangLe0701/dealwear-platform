/**
 * HeroBanner — Premium 2-column split hero.
 * Trái: Headline to, mô tả, CTA, stats | Phải: Lottie trong vòng tròn gradient.
 */
import { ArrowRight, TrendingUp, Zap, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import LottiePlayer from './LottiePlayer';
import { useTheme } from '../../store/ThemeContext';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';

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
  const [active, setActive] = useState(0);
  const { categoryColors } = useTheme();

  // Merge static config + dynamic colors from theme
  const cats = CATEGORIES.map((c, i) => ({ ...c, ...categoryColors[i] }));
  const cat = cats[active];

  return (
    <section
      className="relative overflow-hidden transition-all duration-700 pt-[86px] -mt-[86px]"
      style={{
        background: cat.gradient,
        minHeight: '100vh',
      }}
    >
      {/* Awwwards Style Background Marquee */}
      <div className="absolute top-1/2 left-0 w-[200vw] -translate-y-1/2 -rotate-3 opacity-[0.03] pointer-events-none z-0 overflow-hidden">
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ ease: "linear", duration: 40, repeat: Infinity }}
          className="flex whitespace-nowrap text-[180px] font-black uppercase tracking-tighter"
        >
          {cat.label} • DEALWEAR • {cat.label} • DEALWEAR • {cat.label} • DEALWEAR • 
        </motion.div>
      </div>
      {/* Radial accent glow behind animation */}
      <div
        className="absolute inset-0 pointer-events-none transition-all duration-700"
        style={{ background: cat.radial }}
      />

      {/* Subtle dot grid */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle, #000 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 flex flex-col lg:flex-row items-center gap-0 lg:gap-8 min-h-[calc(100vh-86px)]">

        {/* ──────────────── LEFT ──────────────── */}
        <div className="flex-1 pt-10 pb-8 lg:py-12 flex flex-col items-start justify-center max-w-[600px]">

          {/* Category tabs */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {cats.map((c, i) => (
              <button type="button"
                key={c.label}
                onClick={() => setActive(i)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold transition-all duration-200 border"
                style={active === i
                  ? { background: c.accent, color: '#fff', borderColor: c.accent, boxShadow: `0 4px 14px ${c.accent}40` }
                  : { background: 'rgba(255,255,255,0.7)', color: '#6B7280', borderColor: 'rgba(255,255,255,0.9)' }
                }
              >
                <span>{c.emoji}</span>
                <span className="hidden sm:inline">{c.label}</span>
              </button>
            ))}
          </div>


          {/* Badge chip */}
          <div
            className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-[11.5px] font-bold mb-3 border"
            style={{ background: cat.accentLight, color: cat.accent, borderColor: cat.accent + '30' }}
          >
            {cat.badge}
          </div>

          {/* Headline — Awwwards Kinetic Typography (Reveal) */}
          <div className="mb-4" style={{ minHeight: '192px' }}>
            <AnimatePresence mode="wait">
              <motion.h1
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
                  <motion.span 
                    variants={{
                      hidden: { y: "100%" },
                      visible: { y: "0%", transition: { duration: 0.6, ease: [0.76, 0, 0.24, 1] } },
                      exit: { y: "-100%", transition: { duration: 0.4, ease: [0.76, 0, 0.24, 1] } }
                    }}
                    className="block text-[52px] lg:text-[68px] text-transparent relative z-10"
                    style={{ WebkitTextStroke: '2px #111827' }}
                  >
                    Săn Deal
                  </motion.span>
                </div>
                
                {/* Dòng 2: tên category */}
                <div className="overflow-hidden -mt-2">
                  <motion.span
                    variants={{
                      hidden: { y: "100%", opacity: 0 },
                      visible: { y: "0%", opacity: 1, transition: { duration: 0.6, ease: [0.76, 0, 0.24, 1] } },
                      exit: { y: "-100%", opacity: 0, transition: { duration: 0.4, ease: [0.76, 0, 0.24, 1] } }
                    }}
                    className="block text-[48px] lg:text-[56px] whitespace-nowrap relative z-20"
                    style={{ color: cat.accent, textShadow: `0 4px 24px ${cat.accent}40` }}
                  >
                    {cat.label}
                  </motion.span>
                </div>
                
                {/* Dòng 3: cố định có mix Serif (Awwwards Style) */}
                <div className="overflow-hidden -mt-1">
                  <motion.span 
                    variants={{
                      hidden: { y: "100%" },
                      visible: { y: "0%", transition: { duration: 0.6, ease: [0.76, 0, 0.24, 1] } },
                      exit: { y: "-100%", transition: { duration: 0.4, ease: [0.76, 0, 0.24, 1] } }
                    }}
                    className="block text-[48px] lg:text-[56px] text-gray-900 relative z-10"
                  >
                    Giá Tốt <span className="italic font-normal text-gray-500 opacity-90">Nhất.</span>
                  </motion.span>
                </div>
              </motion.h1>
            </AnimatePresence>
          </div>

          {/* Description */}
          <p className="text-[14.5px] text-gray-500 leading-[1.6] mb-5 max-w-[460px]">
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

          {/* Stats - Editorial Bento Box (Awwwards Design Structure) */}
          <div className="w-full max-w-[480px]">
            <div className="grid grid-cols-4 border-y border-black/10 py-3">
              {STATS.map(({ value, label }, i) => (
                <div 
                  key={label} 
                  className={`flex flex-col items-center justify-center ${i < STATS.length - 1 ? 'border-r border-black/10' : ''}`}
                >
                  <div className="text-[17px] lg:text-[19px] font-black text-gray-900 leading-none">{value}</div>
                  <div className="text-[10px] text-gray-500 font-bold mt-1.5 uppercase tracking-[0.1em]">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ──────────────── RIGHT ──────────────── */}
        <div className="flex-1 hidden lg:flex items-center justify-center py-16 relative perspective-[1000px]">

          {/* Outer decorative ring */}
          <div
            className="absolute w-[520px] h-[520px] rounded-full border border-dashed opacity-30 transition-all duration-700"
            style={{ borderColor: cat.accent }}
          />
          {/* Inner decorative ring */}
          <div
            className="absolute w-[420px] h-[420px] rounded-full border-2 opacity-15 transition-all duration-700"
            style={{ borderColor: cat.accent }}
          />

          {/* Lottie container */}
          <div className="relative z-10">
            <LottiePlayer
              src="https://lottie.host/e536b1ce-418c-4294-a725-fb567b5847f7/syoUNuoEBA.lottie"
              style={{ width: '480px', height: '480px' }}
            />
          </div>

          {/* Floating card — Deal mới nhất */}
          <div
            className="absolute top-16 left-0 bg-white rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.12)] px-5 py-4 flex items-center gap-3.5 border border-gray-100 z-20"
          >
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
              style={{ background: cat.accentLight }}
            >
              {cat.emoji}
            </div>
            <div>
              <p className="text-[12px] font-black text-gray-900 leading-none">Deal mới nhất</p>
              <p className="text-[11px] text-gray-400 mt-0.5 flex items-center gap-1">
                <Zap className="w-3 h-3" style={{ color: cat.accent }} />
                Cập nhật 6h/lần
              </p>
            </div>
          </div>

          {/* Floating card — Discount */}
          <div className="absolute bottom-20 right-0 bg-white rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.10)] px-5 py-4 border border-gray-100 z-20 text-center">
            <p className="text-[28px] font-black leading-none" style={{ color: cat.accent }}>−35%</p>
            <p className="text-[11px] text-gray-400 mt-1 font-medium">Giảm hôm nay</p>
          </div>

          {/* Floating pill — verified */}
          <div className="absolute top-1/2 -translate-y-1/2 -right-4 bg-white rounded-full shadow-lg px-4 py-2 flex items-center gap-2 border border-gray-100 z-20">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span className="text-[11px] font-bold text-gray-700">Đã xác minh</span>
          </div>

          {/* Floating pill — live */}
          <div className="absolute top-24 right-4 bg-white rounded-full shadow-md px-3.5 py-1.5 flex items-center gap-2 border border-gray-100 z-20">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[11px] font-bold text-gray-600">Shopee · Lazada</span>
          </div>

        </div>

      </div>
    </section>
  );
}
