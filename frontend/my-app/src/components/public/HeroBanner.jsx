/**
 * HeroBanner — Animated hero section for the public homepage.
 * Features: gradient background, floating shapes, headline, CTA buttons.
 */
import { ArrowRight, Sparkles, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function HeroBanner() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 min-h-[600px] lg:min-h-[700px] flex items-center">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Gradient orbs */}
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-brand-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '4s' }} />
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-purple-500/15 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '6s', animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-brand-600/10 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '5s', animationDelay: '2s' }} />

        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
          }}
        />

        {/* Floating shapes */}
        <div className="absolute top-20 left-[15%] w-3 h-3 bg-brand-400/60 rounded-full hero-float" style={{ animationDelay: '0s' }} />
        <div className="absolute top-40 right-[20%] w-2 h-2 bg-amber-400/50 rounded-full hero-float" style={{ animationDelay: '1s' }} />
        <div className="absolute bottom-32 left-[30%] w-4 h-4 bg-rose-400/40 rounded-full hero-float" style={{ animationDelay: '2s' }} />
        <div className="absolute top-60 left-[60%] w-2.5 h-2.5 bg-emerald-400/50 rounded-full hero-float" style={{ animationDelay: '1.5s' }} />
        <div className="absolute bottom-48 right-[35%] w-3 h-3 bg-brand-300/40 rounded-full hero-float" style={{ animationDelay: '0.5s' }} />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20 lg:pt-40 lg:pb-24">
        <div className="max-w-3xl">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 text-brand-300 text-sm font-medium mb-8 hero-slide-up" style={{ animationDelay: '0.1s' }}>
            <Sparkles className="w-4 h-4" />
            <span>Hệ thống săn Deals tốt nhất từ DealWear</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold text-white leading-[1.1] mb-6 hero-slide-up" style={{ animationDelay: '0.2s' }}>
            Deals{' '}
            <span className="bg-gradient-to-r from-brand-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Thời Trang
            </span>
            <br />
            Giá Tốt Nhất
          </h1>

          {/* Subtitle */}
          <p className="text-lg sm:text-xl text-gray-400 leading-relaxed mb-10 max-w-2xl hero-slide-up" style={{ animationDelay: '0.3s' }}>
            Khám phá hàng ngàn sản phẩm chất lượng từ các thương hiệu hàng đầu với giá ưu đãi độc quyền. Mua sắm thông minh, tiết kiệm hơn mỗi ngày.
          </p>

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
          <div className="flex items-center gap-8 mt-12 pt-8 border-t border-white/10 hero-slide-up" style={{ animationDelay: '0.5s' }}>
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-white">1000+</div>
              <div className="text-sm text-gray-500 mt-1">Sản phẩm</div>
            </div>
            <div className="w-px h-12 bg-white/10" />
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-white">500+</div>
              <div className="text-sm text-gray-500 mt-1">Khách hàng</div>
            </div>
            <div className="w-px h-12 bg-white/10" />
            <div>
              <div className="text-2xl sm:text-3xl font-bold text-white">100%</div>
              <div className="text-sm text-gray-500 mt-1">Nỗ lực</div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom wave */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg viewBox="0 0 1440 60" fill="none" className="w-full" preserveAspectRatio="none">
          <path
            d="M0 60L48 55C96 50 192 40 288 35C384 30 480 30 576 33.3C672 36.7 768 43.3 864 45C960 46.7 1056 43.3 1152 40C1248 36.7 1344 33.3 1392 31.7L1440 30V60H0Z"
            fill="white"
          />
        </svg>
      </div>
    </section>
  );
}
