/**
 * HeroBanner — Animated hero section for the public homepage.
 * Features: gradient background, floating shapes, headline, CTA buttons.
 */
import { ArrowRight, Sparkles, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import LottiePlayer from './LottiePlayer';

export default function HeroBanner() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 min-h-[600px] lg:min-h-[700px] flex items-center pb-16">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Gradient orbs */}
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-brand-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '4s' }} />
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-purple-500/15 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '6s', animationDelay: '1s' }} />

        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />

        {/* Floating dots — subtle, fewer than before */}
        <div className="absolute top-20 left-[10%] w-2 h-2 bg-brand-400/40 rounded-full hero-float" style={{ animationDelay: '0s' }} />
        <div className="absolute bottom-32 left-[25%] w-3 h-3 bg-purple-400/30 rounded-full hero-float" style={{ animationDelay: '2s' }} />
      </div>

      {/* Content — 2-column split layout */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16 lg:pt-32 lg:pb-20 w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 items-center">

          {/* Left: Text content */}
          <div>
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 text-brand-300 text-sm font-medium mb-8 hero-slide-up" style={{ animationDelay: '0.1s' }}>
              <Sparkles className="w-4 h-4" />
              <span>Hệ thống săn Deals tốt nhất từ DealWear</span>
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-[1.1] mb-6 hero-slide-up" style={{ animationDelay: '0.2s' }}>
              Deals{' '}
              <span className="bg-gradient-to-r from-brand-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Thời Trang
              </span>
              <br />
              Giá Tốt Nhất
            </h1>

            {/* Subtitle */}
            <p className="text-lg text-gray-400 leading-relaxed mb-6 hero-slide-up" style={{ animationDelay: '0.3s' }}>
              Khám phá hàng ngàn sản phẩm chất lượng từ các thương hiệu hàng đầu với giá ưu đãi độc quyền. Mua sắm thông minh, tiết kiệm hơn mỗi ngày.
            </p>

            {/* Lottie Animation — mobile only (< 768px) */}
            <div className="flex md:hidden items-center justify-center mb-8 hero-slide-up" style={{ animationDelay: '0.35s' }}>
              <div className="relative">
                <div className="absolute inset-0 bg-brand-500/10 rounded-full blur-3xl scale-110" />
                <LottiePlayer
                  src="https://lottie.host/fdaf2c0d-3037-4661-a1f5-15830d154208/mTJw0XOSqP.lottie"
                  style={{ width: '280px', height: '280px' }}
                  defer={true}
                />
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 hero-slide-up" style={{ animationDelay: '0.4s' }}>
              <Link
                to="/products"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white font-bold text-base rounded-2xl shadow-2xl shadow-brand-500/30 hover:shadow-brand-500/50 transition-all duration-300 hover:-translate-y-1 active:translate-y-0 group"
              >
                Khám phá ngay
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/products?category=Thời+trang"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white font-semibold text-base rounded-2xl border border-white/20 hover:border-white/40 transition-all duration-300"
              >
                Thời trang hot
              </Link>
            </div>

            {/* Stats */}
            <div className="flex items-center gap-4 sm:gap-8 mt-8 sm:mt-12 pt-8 border-t border-white/10 hero-slide-up" style={{ animationDelay: '0.5s' }}>
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-white">10,000+</div>
                <div className="text-sm text-gray-500 mt-1">Sản phẩm</div>
              </div>
              <div className="w-px h-12 bg-white/10" />
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-white">50,000+</div>
                <div className="text-sm text-gray-500 mt-1">Khách hàng</div>
              </div>
              <div className="w-px h-12 bg-white/10" />
              <div>
                <div className="text-2xl sm:text-3xl font-bold text-white">4.9 ★</div>
                <div className="text-sm text-gray-500 mt-1">Đánh giá</div>
              </div>
            </div>


          </div>

          {/* Right: Lottie Animation — tablet/desktop (≥ 768px) */}
          <div className="hidden md:flex items-center justify-center hero-slide-up" style={{ animationDelay: '0.3s' }}>
            <div className="relative">
              {/* Glow backdrop */}
              <div className="absolute inset-0 bg-brand-500/10 rounded-full blur-3xl scale-110" />
              <LottiePlayer
                src="https://lottie.host/e536b1ce-418c-4294-a725-fb567b5847f7/syoUNuoEBA.lottie"
                style={{ width: '480px', height: '480px' }}
                defer={true}
              />
            </div>
          </div>

        </div>
      </div>

      {/* Bottom wave — transitions into PromoBanner (#F5F1EC) */}
      <div className="absolute bottom-0 left-0 right-0 leading-[0]">
        <svg viewBox="0 0 1440 60" fill="none" className="w-full block" preserveAspectRatio="none" height="60">
          <path
            d="M0 60L60 52C120 45 240 30 360 25C480 20 600 22 720 27C840 31 960 34 1080 31C1200 28 1320 20 1380 15L1440 10V60H0Z"
            fill="#F5F1EC"
          />
        </svg>
      </div>
    </section>
  );
}
