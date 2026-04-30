/**
 * HomePage — Public homepage with hero, featured products, categories, value props.
 */
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Shield, Truck, RotateCcw, Headphones, Star, TrendingUp, Zap, Award } from 'lucide-react';
import HeroBanner from '../../components/public/HeroBanner';
import ProductCard from '../../components/public/ProductCard';
import CategoryCard from '../../components/public/CategoryCard';
import PromoBanner from '../../components/public/PromoBanner';
import { useProducts } from '../../store/ProductContext';

const VALUE_PROPS = [
  {
    icon: Shield,
    title: 'Sản phẩm chính hãng',
    desc: 'Cam kết 100% hàng chính hãng từ Shopee Mall và các shop uy tín.',
    gradient: 'from-blue-500 to-cyan-500',
  },
  {
    icon: Truck,
    title: 'Giao hàng nhanh',
    desc: 'Giao hàng toàn quốc trong 2-5 ngày. Miễn phí ship đơn từ 199K.',
    gradient: 'from-emerald-500 to-teal-500',
  },
  {
    icon: RotateCcw,
    title: 'Đổi trả dễ dàng',
    desc: 'Đổi trả miễn phí trong 7 ngày. Hoàn tiền 100% nếu không hài lòng.',
    gradient: 'from-amber-500 to-orange-500',
  },
  {
    icon: Headphones,
    title: 'Hỗ trợ 24/7',
    desc: 'Đội ngũ hỗ trợ luôn sẵn sàng giải đáp mọi thắc mắc của bạn.',
    gradient: 'from-purple-500 to-pink-500',
  },
];

export default function HomePage() {
  const { activeProducts, getCategories } = useProducts();

  const products = useMemo(() => activeProducts.slice(0, 8), [activeProducts]);
  const categories = useMemo(() => getCategories(), [getCategories]);

  return (
    <div>
      {/* Hero Banner */}
      <HeroBanner />

      {/* Active Campaign Promos */}
      <PromoBanner />

      {/* Featured Products */}
      <section className="py-16 lg:py-24 bg-white">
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
        <svg viewBox="0 0 1440 48" fill="none" className="w-full block" preserveAspectRatio="none" height="48">
          <path d="M0 0L48 8C96 16 192 32 288 38C384 44 480 44 576 40C672 36 768 28 864 26C960 24 1056 28 1152 30C1248 32 1344 26 1392 22L1440 18V48H0Z" fill="#f9fafb" />
        </svg>
      </div>

      {/* Categories */}
      <section className="pt-8 lg:pt-10 pb-16 lg:pb-24 bg-gray-50">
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

      {/* Wave: gray-50 → white (Value Props) */}
      <div className="bg-gray-50 leading-[0] -mb-px">
        <svg viewBox="0 0 1440 48" fill="none" className="w-full block" preserveAspectRatio="none" height="48">
          <path d="M0 48L60 40C120 32 240 16 360 10C480 4 600 8 720 14C840 20 960 24 1080 22C1200 20 1320 12 1380 8L1440 4V48H0Z" fill="#ffffff" />
        </svg>
      </div>

      {/* Value Props — Refined Card Design */}
      <section className="pt-8 lg:pt-10 pb-16 lg:pb-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gray-50 border border-gray-100 text-gray-400 text-[10px] font-black tracking-widest uppercase mb-4">
              <Award className="w-3.5 h-3.5" />
              Our Commitment
            </div>
            <h2 className="text-3xl lg:text-5xl font-black text-gray-900 mb-4 tracking-tighter uppercase">
              TẠI SAO CHỌN <span className="text-emerald-600 italic">DEALWEAR?</span>
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto font-medium">
              Trải nghiệm mua sắm thông minh, an toàn và đẳng cấp hàng đầu.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {[
              {
                icon: Shield,
                title: 'CHÍNH HÃNG 100%',
                desc: 'Cam kết nguồn gốc minh bạch từ Shopee Mall và shop uy tín.',
                img: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=300&fit=crop'
              },
              {
                icon: Truck,
                title: 'GIAO HÀNG NHANH',
                desc: 'Hệ thống logistics tối ưu, nhận hàng chỉ trong 2-5 ngày.',
                img: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400&h=300&fit=crop'
              },
              {
                icon: RotateCcw,
                title: 'ĐỔI TRẢ DỄ DÀNG',
                desc: 'Chính sách bảo vệ người mua, đổi trả miễn phí trong 7 ngày.',
                img: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=400&h=300&fit=crop'
              },
              {
                icon: Headphones,
                title: 'HỖ TRỢ TẬN TÂM',
                desc: 'Đội ngũ CSKH chuyên nghiệp luôn sẵn sàng phục vụ 24/7.',
                img: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=300&fit=crop'
              },
            ].map((prop, i) => {
              const Icon = prop.icon;
              return (
                <div
                  key={i}
                  className="group relative h-[300px] flex flex-col justify-end p-8 bg-white rounded-[2.5rem] border border-gray-100 overflow-hidden hover:shadow-2xl hover:-translate-y-2 transition-all duration-500"
                >
                  {/* Real Photo Background — Now much clearer */}
                  <img 
                    src={prop.img} 
                    alt={prop.title} 
                    className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-80 group-hover:scale-105 transition-all duration-700"
                  />
                  
                  {/* Bottom-heavy gradient for text readability without washing out the image */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-60 transition-opacity duration-500" />
                  
                  <div className="relative z-10 space-y-4">
                    <div className="w-14 h-14 bg-white/20 backdrop-blur-md border border-white/30 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform duration-500">
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    
                    <div className="space-y-1">
                      <h3 className="text-sm font-black text-white tracking-widest uppercase">{prop.title}</h3>
                      <p className="text-[10px] text-gray-200 font-bold leading-relaxed uppercase tracking-tighter">
                        {prop.desc}
                      </p>
                    </div>
                  </div>

                  {/* Corner Accent */}
                  <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
                     <ArrowUpRight className="w-4 h-4 text-gray-300" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Wave: white → dark (CTA Banner) */}
      <div className="bg-white leading-[0]">
        <svg viewBox="0 0 1440 56" fill="none" className="w-full block" preserveAspectRatio="none" height="56">
          <path d="M0 0L60 8C120 16 240 30 360 36C480 42 600 44 720 40C840 36 960 24 1080 16C1200 8 1320 4 1380 2L1440 0V56H0Z" fill="#111827" />
        </svg>
      </div>

      {/* CTA Banner */}
      <section className="py-16 lg:py-20 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 relative overflow-hidden">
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
