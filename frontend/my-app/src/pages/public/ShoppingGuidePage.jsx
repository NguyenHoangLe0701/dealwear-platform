/**
 * ShoppingGuidePage — Giao diện gốc + nội dung chi tiết đầy đủ.
 */
import { Link } from 'react-router-dom';
import {
  Search, CreditCard, Truck, CheckCircle,
  ArrowRight, MousePointer, Star, Shield, Clock, Zap,
} from 'lucide-react';

const STEPS = [
  {
    step: 1,
    icon: Search,
    title: 'Tìm kiếm sản phẩm',
    desc: 'Sử dụng thanh tìm kiếm hoặc duyệt theo danh mục để tìm sản phẩm yêu thích. Bộ lọc thông minh theo giá, thương hiệu và % giảm giúp bạn ra quyết định nhanh hơn.',
    tips: [
      'Nhập tên sản phẩm, thương hiệu hoặc danh mục vào ô tìm kiếm',
      'Sử dụng bộ lọc để thu hẹp kết quả theo khoảng giá và % giảm',
      'Xem tab "Hot Deal" để bắt ngay những ưu đãi tốt nhất trong ngày',
      'Lưu sản phẩm yêu thích để theo dõi biến động giá dễ dàng hơn',
    ],
    gradient: 'from-blue-500 to-cyan-500',
  },
  {
    step: 2,
    icon: MousePointer,
    title: 'Xem chi tiết & So sánh giá',
    desc: 'Nhấp vào sản phẩm để xem thông tin đầy đủ: hình ảnh chất lượng cao, mô tả chi tiết, đánh giá thực từ người mua và thông tin uy tín của từng shop trước khi quyết định.',
    tips: [
      'Đọc kỹ đánh giá từ người mua có ảnh và video xác thực',
      'Ưu tiên sản phẩm từ Shopee Mall, Lazada Mall có badge chính hãng',
      'So sánh giá giữa nhiều shop khác nhau ngay trên DealWear',
      'Kiểm tra lịch sử giá để biết thời điểm giảm giá sâu nhất',
    ],
    gradient: 'from-purple-500 to-violet-500',
  },
  {
    step: 3,
    icon: CreditCard,
    title: 'Đặt hàng & Thanh toán',
    desc: 'Nhấn "Mua ngay" để chuyển đến trang đối tác uy tín (Shopee, Lazada, Tiki...). Hoàn tất đặt hàng và thanh toán với hàng chục phương thức khác nhau, an toàn và tiện lợi.',
    tips: [
      'Áp dụng mã giảm giá và voucher freeship trước khi thanh toán',
      'Kiểm tra kỹ địa chỉ và số điện thoại nhận hàng',
      'Ưu tiên COD (thanh toán khi nhận) nếu là lần đầu mua tại shop đó',
      'Chọn phương thức thanh toán phù hợp: MoMo, ZaloPay, thẻ ngân hàng...',
    ],
    gradient: 'from-amber-500 to-orange-500',
  },
  {
    step: 4,
    icon: Truck,
    title: 'Nhận hàng & Đánh giá',
    desc: 'Theo dõi đơn hàng theo thời gian thực trên ứng dụng sàn. Kiểm tra hàng kỹ khi nhận và để lại đánh giá trung thực để giúp cộng đồng mua sắm tốt hơn.',
    tips: [
      'Quay video khi mở hàng (unboxing) để bảo vệ quyền lợi nếu có khiếu nại',
      'Kiểm tra hàng kỹ trước khi ký xác nhận với shipper',
      'Yêu cầu đổi trả trong vòng 7 ngày nếu hàng bị lỗi hoặc sai mô tả',
      'Đánh giá kèm ảnh thực tế để nhận xu thưởng từ sàn thương mại',
    ],
    gradient: 'from-emerald-500 to-teal-500',
  },
];

const TIPS = [
  {
    icon: Zap,
    title: 'Theo dõi Flash Sale',
    desc: 'Flash Sale diễn ra hàng ngày lúc 0h, 12h và 18h với mức giảm lên đến 70%. Bật thông báo trên ứng dụng sàn để không bỏ lỡ.',
    color: 'text-amber-500',
  },
  {
    icon: Shield,
    title: 'Mua hàng chính hãng',
    desc: 'Ưu tiên sản phẩm từ Shopee Mall hoặc shop có badge "Yêu thích" để đảm bảo chất lượng. Hoàn tiền 100% nếu hàng không như mô tả.',
    color: 'text-blue-500',
  },
  {
    icon: Star,
    title: 'Gom đơn để freeship',
    desc: 'Gom đơn tối thiểu 150K–200K để sử dụng voucher miễn phí vận chuyển. Tiết kiệm 15–30K mỗi đơn hàng một cách dễ dàng.',
    color: 'text-emerald-500',
  },
  {
    icon: Clock,
    title: 'Đặt hàng đúng giờ',
    desc: 'Đặt hàng trước 15h để nhận hàng trong ngày tiếp theo tại nội thành TP.HCM và Hà Nội. Hàng tỉnh thành khác từ 2–5 ngày.',
    color: 'text-purple-500',
  },
];

export default function ShoppingGuidePage() {
  return (
    <div className="bg-white dark:bg-surface-900 min-h-screen">

      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 pt-12 pb-20 lg:pt-16 lg:pb-28">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-brand-500/20 rounded-full blur-[100px]" />
          <div className="absolute -bottom-32 -left-32 w-[400px] h-[400px] bg-purple-500/15 rounded-full blur-[100px]" />
        </div>
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-6">
            <span className="h-px w-8 bg-brand-400" />
            <span className="text-brand-300 text-xs font-bold tracking-[0.25em] uppercase">Hướng dẫn mua hàng</span>
            <span className="h-px w-8 bg-brand-400" />
          </div>
          <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6">
            Hướng dẫn{' '}
            <span className="bg-gradient-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent">
              mua hàng
            </span>
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto">
            Chỉ với 4 bước đơn giản, bạn có thể mua sắm thông minh, tiết kiệm tối đa và an toàn trên DealWear mỗi ngày.
          </p>
        </div>
      </section>

      {/* ── Steps ── */}
      <section className="py-16 lg:py-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-20">
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              const isEven = i % 2 === 1;
              return (
                <div
                  key={s.step}
                  className={`flex flex-col ${isEven ? 'lg:flex-row-reverse' : 'lg:flex-row'} items-center gap-10 lg:gap-20`}
                >
                  {/* Visual */}
                  <div className="flex-shrink-0">
                    <div className={`relative w-44 h-44 lg:w-56 lg:h-56 bg-gradient-to-br ${s.gradient} rounded-3xl flex items-center justify-center shadow-2xl`}>
                      <Icon className="w-20 h-20 lg:w-24 lg:h-24 text-white/80" />
                      <div className="absolute -top-4 -left-4 w-11 h-11 bg-white dark:bg-surface-900 rounded-full flex items-center justify-center shadow-lg text-lg font-black text-gray-900 dark:text-white">
                        {s.step}
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="flex-1 text-center lg:text-left">
                    <h3 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-4">
                      {s.title}
                    </h3>
                    <p className="text-gray-500 dark:text-surface-400 text-base lg:text-lg mb-6 leading-relaxed">
                      {s.desc}
                    </p>
                    <div className="space-y-2.5">
                      {s.tips.map((tip) => (
                        <div key={tip} className="flex items-start gap-2.5 text-sm text-gray-600 dark:text-surface-300">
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

      {/* ── Pro Tips ── */}
      <section className="py-16 lg:py-24 bg-gray-50 dark:bg-surface-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-3 mb-4">
              <span className="h-px w-8 bg-brand-500" />
              <span className="text-brand-600 dark:text-brand-400 text-xs font-bold tracking-[0.25em] uppercase">Mẹo hay</span>
              <span className="h-px w-8 bg-brand-500" />
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-3">
              Mẹo mua sắm thông minh
            </h2>
            <p className="text-gray-500 dark:text-surface-400 max-w-xl mx-auto">
              Những bí quyết nhỏ giúp bạn tiết kiệm tối đa và mua được sản phẩm chất lượng nhất
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TIPS.map((tip) => {
              const Icon = tip.icon;
              return (
                <div
                  key={tip.title}
                  className="group p-6 bg-white dark:bg-surface-900 rounded-2xl border border-gray-100 dark:border-surface-800 hover:border-brand-200 hover:shadow-xl hover:shadow-brand-500/5 transition-all duration-500 hover:-translate-y-2"
                >
                  <Icon className={`w-8 h-8 ${tip.color} mb-4`} />
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{tip.title}</h3>
                  <p className="text-sm text-gray-500 dark:text-surface-400 leading-relaxed">{tip.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-16 lg:py-24 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-20 -right-20 w-[400px] h-[400px] bg-brand-500/15 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-[300px] h-[300px] bg-purple-500/10 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-5xl font-bold text-white mb-6">
            Sẵn sàng{' '}
            <span className="bg-gradient-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent">
              mua sắm?
            </span>
          </h2>
          <p className="text-lg text-gray-400 mb-10 max-w-2xl mx-auto">
            Khám phá hàng ngàn sản phẩm chất lượng với giá ưu đãi tốt nhất — cập nhật mỗi 6 giờ ngay hôm nay.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-brand-500 to-brand-600 text-white font-bold rounded-2xl shadow-2xl shadow-brand-500/30 transition-all duration-300 hover:-translate-y-1 group"
          >
            Bắt đầu mua sắm
            <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>
    </div>
  );
}
