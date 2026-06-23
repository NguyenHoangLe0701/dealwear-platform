/**
 * ShoppingGuidePage — Hướng dẫn mua hàng trên DealWear.
 */
import { Link } from 'react-router-dom';
import {
  ShoppingCart, Search, CreditCard, Truck, CheckCircle,
  ArrowRight, Sparkles, MousePointer, Package, Star,
  Shield, Clock,
} from 'lucide-react';

const STEPS = [
  {
    step: 1,
    icon: Search,
    title: 'Tìm kiếm sản phẩm',
    desc: 'Sử dụng thanh tìm kiếm hoặc duyệt theo danh mục để tìm sản phẩm bạn yêu thích. Bộ lọc thông minh giúp bạn tìm đúng sản phẩm nhanh chóng.',
    tips: ['Sử dụng từ khóa cụ thể để tìm chính xác hơn', 'Lọc theo giá, thương hiệu, đánh giá', 'Xem sản phẩm HOT DEAL để có giá tốt nhất'],
    gradient: 'from-blue-500 to-cyan-500',
  },
  {
    step: 2,
    icon: MousePointer,
    title: 'Xem chi tiết & So sánh',
    desc: 'Nhấp vào sản phẩm để xem thông tin chi tiết, hình ảnh, đánh giá từ người mua trước. So sánh giá giữa các shop.',
    tips: ['Đọc đánh giá từ người mua thật', 'Kiểm tra thông tin shop và uy tín', 'So sánh giá giữa các nguồn khác nhau'],
    gradient: 'from-purple-500 to-violet-500',
  },
  {
    step: 3,
    icon: CreditCard,
    title: 'Đặt hàng & Thanh toán',
    desc: 'Nhấn "Mua ngay" để chuyển đến trang đối tác (Shopee, Lazada...). Hoàn tất đặt hàng và thanh toán trên trang đối tác.',
    tips: ['Áp dụng mã giảm giá trên trang đối tác', 'Chọn phương thức thanh toán phù hợp', 'Kiểm tra lại đơn hàng trước khi xác nhận'],
    gradient: 'from-amber-500 to-orange-500',
  },
  {
    step: 4,
    icon: Truck,
    title: 'Nhận hàng & Đánh giá',
    desc: 'Theo dõi đơn hàng trên trang đối tác. Kiểm tra hàng khi nhận và đánh giá sản phẩm để giúp cộng đồng.',
    tips: ['Kiểm tra hàng trước khi nhận', 'Quay video unbox để bảo vệ quyền lợi', 'Đánh giá sản phẩm để nhận xu thưởng'],
    gradient: 'from-emerald-500 to-teal-500',
  },
];

const PAYMENT_METHODS = [
  { name: 'Ví MoMo', desc: 'Thanh toán nhanh qua QR' },
  { name: 'ZaloPay', desc: 'Ưu đãi thêm khi dùng ZaloPay' },
  { name: 'Thẻ ngân hàng', desc: 'Visa, Mastercard, JCB, ATM nội địa' },
  { name: 'COD', desc: 'Thanh toán khi nhận hàng' },
  { name: 'ShopeePay', desc: 'Ví điện tử Shopee' },
  { name: 'Trả góp 0%', desc: 'Áp dụng đơn từ 3 triệu' },
];

const TIPS = [
  { icon: Star, title: 'Theo dõi Flash Sale', desc: 'Các chương trình Flash Sale diễn ra hàng ngày lúc 0h, 12h, 18h với giảm giá lên đến 50%.', color: 'text-amber-500' },
  { icon: Shield, title: 'Mua hàng chính hãng', desc: 'Ưu tiên sản phẩm từ Shopee Mall hoặc shop có badge "Yêu thích" để đảm bảo chất lượng.', color: 'text-blue-500' },
  { icon: Package, title: 'Freeship đơn từ 199K', desc: 'Gom đơn để đạt mức miễn phí vận chuyển. Sử dụng voucher freeship từ DealWear.', color: 'text-emerald-500' },
  { icon: Clock, title: 'Đặt hàng đúng giờ', desc: 'Đặt hàng trước 15h để nhận hàng trong ngày tiếp theo (nội thành HCM, HN).', color: 'text-purple-500' },
];

export default function ShoppingGuidePage() {
  return (
    <div className="bg-white dark:bg-surface-900 min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 pt-12 pb-20 lg:pt-16 lg:pb-28">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-brand-500/20 rounded-full blur-[100px]" />
          <div className="absolute -bottom-32 -left-32 w-[400px] h-[400px] bg-purple-500/15 rounded-full blur-[100px]" />
        </div>
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm text-brand-300 text-sm font-medium mb-6 hero-slide-up">
            <ShoppingCart className="w-4 h-4" />
            Hướng dẫn
          </div>
          <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6 hero-slide-up" style={{ animationDelay: '0.1s' }}>
            Hướng dẫn <span className="bg-gradient-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent">mua hàng</span>
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto hero-slide-up" style={{ animationDelay: '0.2s' }}>
            Chỉ với 4 bước đơn giản, bạn có thể mua sắm thông minh và tiết kiệm trên DealWear
          </p>
        </div>
      </section>

      {/* Steps */}
      <section className="py-16 lg:py-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-16">
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              const isEven = i % 2 === 1;
              return (
                <div key={s.step} className={`flex flex-col ${isEven ? 'lg:flex-row-reverse' : 'lg:flex-row'} items-center gap-8 lg:gap-16`}>
                  {/* Visual */}
                  <div className="flex-shrink-0">
                    <div className={`relative w-40 h-40 lg:w-52 lg:h-52 bg-gradient-to-br ${s.gradient} rounded-3xl flex items-center justify-center shadow-2xl`}>
                      <Icon className="w-16 h-16 lg:w-20 lg:h-20 text-white/80" />
                      <div className="absolute -top-3 -left-3 w-10 h-10 bg-white dark:bg-surface-900 rounded-full flex items-center justify-center shadow-lg text-lg font-black text-gray-900 dark:text-white">
                        {s.step}
                      </div>
                    </div>
                  </div>
                  {/* Content */}
                  <div className="flex-1 text-center lg:text-left">
                    <h3 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-3">{s.title}</h3>
                    <p className="text-gray-500 dark:text-surface-400 text-lg mb-5 leading-relaxed">{s.desc}</p>
                    <div className="space-y-2">
                      {s.tips.map((tip) => (
                        <div key={tip} className="flex items-start gap-2 text-sm text-gray-600 dark:text-surface-300">
                          <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                          <span>{tip}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Payment Methods */}
      <section className="py-16 lg:py-24 bg-gray-50 dark:bg-surface-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 text-xs font-semibold mb-3">
              <CreditCard className="w-3.5 h-3.5" />
              THANH TOÁN
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-3">Phương thức thanh toán</h2>
            <p className="text-gray-500 dark:text-surface-400 max-w-2xl mx-auto">Đa dạng phương thức thanh toán, an toàn và tiện lợi</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {PAYMENT_METHODS.map((pm) => (
              <div key={pm.name} className="group p-5 bg-white dark:bg-surface-900 rounded-2xl border border-gray-100 dark:border-surface-800 hover:border-brand-200 hover:shadow-lg transition-all duration-300 text-center hover:-translate-y-1">
                <div className="w-12 h-12 mx-auto mb-3 bg-gradient-to-br from-brand-50 to-purple-50 dark:from-surface-800 dark:to-surface-700 rounded-xl flex items-center justify-center">
                  <CreditCard className="w-6 h-6 text-brand-500" />
                </div>
                <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-1">{pm.name}</h4>
                <p className="text-xs text-gray-400">{pm.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pro Tips */}
      <section className="py-16 lg:py-24 bg-white dark:bg-surface-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              MẸO HAY
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-3">Mẹo mua sắm thông minh</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TIPS.map((tip) => {
              const Icon = tip.icon;
              return (
                <div key={tip.title} className="group p-6 bg-white dark:bg-surface-900 rounded-2xl border border-gray-100 dark:border-surface-800 hover:border-brand-200 hover:shadow-xl hover:shadow-brand-500/5 transition-all duration-500 hover:-translate-y-2">
                  <Icon className={`w-8 h-8 ${tip.color} mb-4`} />
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{tip.title}</h3>
                  <p className="text-sm text-gray-500 dark:text-surface-400 leading-relaxed">{tip.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 lg:py-24 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-20 -right-20 w-[400px] h-[400px] bg-brand-500/15 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-5xl font-bold text-white mb-6">
            Sẵn sàng <span className="bg-gradient-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent">mua sắm?</span>
          </h2>
          <p className="text-lg text-gray-400 mb-10 max-w-2xl mx-auto">Khám phá hàng ngàn sản phẩm chất lượng với giá ưu đãi tốt nhất ngay hôm nay.</p>
          <Link to="/products" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-brand-500 to-brand-600 text-white font-bold rounded-2xl shadow-2xl shadow-brand-500/30 transition-all duration-300 hover:-translate-y-1 group">
            Bắt đầu mua sắm
            <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>
    </div>
  );
}
