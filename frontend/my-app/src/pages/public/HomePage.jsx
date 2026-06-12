/**
 * HomePage — Public homepage with hero, featured products, categories, value props.
 */
import { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star, TrendingUp, Zap } from 'lucide-react';
import HeroBanner from '../../components/public/HeroBanner';
import ProductCard from '../../components/public/ProductCard';
import CategoryCard from '../../components/public/CategoryCard';
import PromoBanner from '../../components/public/PromoBanner';
import HomeProcessTabs from '../../components/public/HomeProcessTabs';
import HomeDifferent from '../../components/public/HomeDifferent';
import HomeTestimonials from '../../components/public/HomeTestimonials';
import HomeFAQ from '../../components/public/HomeFAQ';
import { useProducts } from '../../store/ProductContext';

export default function HomePage() {
  const { activeProducts, getCategories } = useProducts();

  const categories = useMemo(() => getCategories(), [getCategories]);

  // Defer product rendering slightly to prioritize Hero section painting
  const [isDeferred, setIsDeferred] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setIsDeferred(false), 300);
    return () => clearTimeout(timer);
  }, []);

  const products = useMemo(() => {
    return isDeferred ? activeProducts.slice(0, 0) : activeProducts.slice(0, 8);
  }, [activeProducts, isDeferred]);

  return (
    <div>
      {/* Hero Banner */}
      <HeroBanner />

      {/* Active Campaign Promos */}
      <PromoBanner />

      {/* Featured Products */}
      <section className="py-10 lg:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-50 text-brand-600 text-xs font-semibold mb-3">
                <TrendingUp className="w-3.5 h-3.5" />
                HOT DEALS
              </div>
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900">
                Sản phẩm nổi bật
              </h2>
              <p className="text-gray-500 mt-2">Deals tốt nhất được chọn lọc cho bạn</p>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-brand-600 font-semibold text-sm hover:text-brand-700 transition-colors group"
            >
              Xem tất cả
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 lg:gap-6">
            {products.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Wave: white → gray-50 (Categories) */}
      <div className="bg-white leading-[0] -mb-px">
        <svg viewBox="0 0 1440 40" fill="none" className="w-full block" preserveAspectRatio="none" height="40">
          <path d="M0 0L48 6C96 12 192 24 288 30C384 36 480 36 576 32C672 28 768 22 864 20C960 18 1056 22 1152 24C1248 26 1344 20 1392 16L1440 12V40H0Z" fill="#f9fafb" />
        </svg>
      </div>

      {/* Categories */}
      <section className="pt-8 lg:pt-10 pb-12 lg:pb-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-50 text-brand-600 text-xs font-semibold mb-3">
              <Zap className="w-3.5 h-3.5" />
              DANH MỤC
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-3">
              Khám phá theo danh mục
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              Tìm kiếm sản phẩm yêu thích theo từng danh mục, với hàng trăm lựa chọn cho bạn
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-6">
            {categories.map((cat) => (
              <CategoryCard key={cat.name} name={cat.name} count={cat.count} />
            ))}
          </div>
        </div>
      </section>

      {/* HomeDifferent — The section with the Snake/Ribbon Effect */}
      <HomeDifferent />

      {/* Wave: gray-50 → white (HomeProcessTabs) */}
      <div className="bg-gray-50 leading-[0] -mb-px">
        <svg viewBox="0 0 1440 40" fill="none" className="w-full block" preserveAspectRatio="none" height="40">
          <path d="M0 40L60 33C120 26 240 13 360 8C480 3 600 6 720 11C840 16 960 20 1080 18C1200 16 1320 10 1380 6L1440 3V40H0Z" fill="#ffffff" />
        </svg>
      </div>

      {/* New Sections Inspired by ht.html */}
      <HomeProcessTabs />

      <HomeTestimonials />
      <HomeFAQ />

      {/* Wave: white → dark (CTA Banner) */}
      <div className="bg-white leading-[0]">
        <svg viewBox="0 0 1440 40" fill="none" className="w-full block" preserveAspectRatio="none" height="40">
          <path d="M0 0L60 6C120 12 240 22 360 26C480 30 600 32 720 28C840 24 960 16 1080 12C1200 6 1320 2 1380 1L1440 0V40H0Z" fill="#111827" />
        </svg>
      </div>

      {/* CTA Banner */}
      <section className="py-12 lg:py-16 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 relative overflow-hidden">
        {/* Decorative */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-20 -right-20 w-[400px] h-[400px] bg-brand-500/15 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-[300px] h-[300px] bg-purple-500/10 rounded-full blur-3xl" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm text-brand-300 text-sm font-medium mb-6">
            <Star className="w-4 h-4 fill-current" />
            Đăng ký ngay hôm nay
          </div>
          <h2 className="text-3xl lg:text-5xl font-bold text-white mb-6">
            Sẵn sàng nhận deals{' '}
            <span className="bg-gradient-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent">
              cực hot?
            </span>
          </h2>
          <p className="text-lg text-gray-400 mb-10 max-w-2xl mx-auto">
            Tham gia cùng 50,000+ khách hàng đang sử dụng DealWear để mua sắm thông minh, tiết kiệm mỗi ngày.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/products"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white font-bold rounded-2xl shadow-2xl shadow-brand-500/30 transition-all duration-300 hover:-translate-y-1 group"
            >
              Bắt đầu mua sắm
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white font-semibold rounded-2xl border border-white/20 transition-all duration-300"
            >
              Tạo tài khoản miễn phí
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
