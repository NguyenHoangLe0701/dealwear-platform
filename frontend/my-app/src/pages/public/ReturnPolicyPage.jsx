/**
 * ReturnPolicyPage — Chính sách đổi trả DealWear.
 */
import { Link } from 'react-router-dom';
import {
  RotateCcw, Clock, CheckCircle, XCircle, AlertTriangle,
  ArrowRight, Package, Shield,
  FileText, Phone, Truck,
} from 'lucide-react';


const ELIGIBLE = [
  'Sản phẩm bị lỗi kỹ thuật do nhà sản xuất',
  'Sản phẩm không đúng mô tả, sai mẫu mã, sai kích thước',
  'Sản phẩm bị hư hỏng trong quá trình vận chuyển',
  'Sản phẩm còn nguyên tem, nhãn, bao bì và chưa qua sử dụng',
  'Sản phẩm nằm trong thời hạn đổi trả (7 ngày kể từ ngày nhận)',
];

const NOT_ELIGIBLE = [
  'Sản phẩm đã qua sử dụng, không còn nguyên trạng',
  'Sản phẩm thuộc danh mục không hỗ trợ đổi trả (nội y, mỹ phẩm đã mở seal)',
  'Sản phẩm giảm giá trên 50% / hàng thanh lý',
  'Không có hóa đơn mua hàng hoặc bằng chứng giao dịch',
  'Quá thời hạn đổi trả 7 ngày',
];

const RETURN_STEPS = [
  { step: 1, title: 'Liên hệ DealWear', desc: 'Gửi yêu cầu đổi trả qua email hoặc liên hệ trực tiếp trong vòng 7 ngày kể từ khi nhận hàng.', icon: Phone },
  { step: 2, title: 'Xác nhận yêu cầu', desc: 'Đội ngũ DealWear sẽ xác nhận và hướng dẫn bạn quy trình đổi trả trong 24h.', icon: FileText },
  { step: 3, title: 'Gửi trả sản phẩm', desc: 'Đóng gói cẩn thận và gửi sản phẩm theo hướng dẫn. DealWear hỗ trợ phí ship đổi trả.', icon: Package },
  { step: 4, title: 'Hoàn tiền / Đổi mới', desc: 'Sau khi kiểm tra, hoàn tiền trong 3-5 ngày làm việc hoặc gửi sản phẩm thay thế.', icon: RotateCcw },
];

const POLICIES = [
  { title: 'Thời hạn đổi trả', value: '7 ngày', desc: 'Kể từ ngày nhận hàng', icon: Clock, gradient: 'from-blue-500 to-cyan-500' },
  { title: 'Hoàn tiền', value: '3-5 ngày', desc: 'Ngày làm việc sau khi xác nhận', icon: RotateCcw, gradient: 'from-emerald-500 to-teal-500' },
  { title: 'Phí đổi trả', value: 'Miễn phí', desc: 'Với sản phẩm lỗi do NSX', icon: Shield, gradient: 'from-purple-500 to-violet-500' },
  { title: 'Vận chuyển', value: 'Hỗ trợ', desc: 'DealWear thu xếp đơn vị vận chuyển', icon: Truck, gradient: 'from-amber-500 to-orange-500' },
];

export default function ReturnPolicyPage() {
  return (
    <div className="bg-white dark:bg-surface-900 min-h-dvh">
      {/* Hero */}
      <section className="relative overflow-hidden bg-linear-to-br from-gray-900 via-gray-800 to-gray-900 pt-12 pb-20 lg:pt-16 lg:pb-28">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -right-32 w-[500px] h-[500px] bg-brand-500/20 rounded-full blur-[100px]" />
          <div className="absolute -bottom-32 -left-32 w-[400px] h-[400px] bg-purple-500/15 rounded-full blur-[100px]" />
        </div>
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-6 hero-slide-up">
            <span className="h-px w-8 bg-brand-400" />
            <span className="text-brand-300 text-xs font-bold tracking-[0.25em] uppercase">Chính sách</span>
            <span className="h-px w-8 bg-brand-400" />
          </div>
          <h1 className="text-4xl lg:text-6xl font-bold text-white mb-6 hero-slide-up" style={{ animationDelay: '0.1s' }}>
            Chính sách <span className="bg-linear-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent">đổi trả</span>
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mx-auto hero-slide-up" style={{ animationDelay: '0.2s' }}>
            DealWear cam kết đổi trả dễ dàng, minh bạch. Quyền lợi của bạn luôn được bảo vệ.
          </p>
        </div>
      </section>

      {/* Policy Highlights */}
      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {POLICIES.map((p) => {
              const Icon = p.icon;
              return (
                <div key={p.title} className="group p-6 bg-white dark:bg-surface-900 rounded-2xl border border-gray-100 dark:border-surface-800 hover:border-brand-200 hover:shadow-xl transition duration-500 hover:-translate-y-2 text-center">
                  <div className={`w-14 h-14 mx-auto mb-4 bg-linear-to-br ${p.gradient} rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="w-7 h-7 text-white" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{p.value}</div>
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-surface-200 mb-1">{p.title}</h3>
                  <p className="text-xs text-gray-400">{p.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Eligible / Not Eligible */}
      <section className="py-16 lg:py-24 bg-gray-50 dark:bg-surface-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-3">Điều kiện đổi trả</h2>
            <p className="text-gray-500 dark:text-surface-400 max-w-2xl mx-auto">Xem chi tiết các trường hợp được và không được hỗ trợ đổi trả</p>
          </div>
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Eligible */}
            <div className="p-8 bg-white dark:bg-surface-900 rounded-3xl border border-emerald-100 dark:border-emerald-900/30 shadow-lg shadow-emerald-500/5">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800/40 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Được đổi trả</h3>
              </div>
              <div className="space-y-3">
                {ELIGIBLE.map((item) => (
                  <div key={item} className="flex items-start gap-3 text-sm text-gray-600 dark:text-surface-300">
                    <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
            {/* Not Eligible */}
            <div className="p-8 bg-white dark:bg-surface-900 rounded-3xl border border-rose-100 dark:border-rose-900/30 shadow-lg shadow-rose-500/5">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-800/40 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
                  <XCircle className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Không được đổi trả</h3>
              </div>
              <div className="space-y-3">
                {NOT_ELIGIBLE.map((item) => (
                  <div key={item} className="flex items-start gap-3 text-sm text-gray-600 dark:text-surface-300">
                    <XCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Return Process */}
      <section className="py-16 lg:py-24 bg-white dark:bg-surface-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <div className="flex items-center justify-center gap-3 mb-3">
              <span className="h-px w-8 bg-brand-500" />
              <span className="text-brand-600 dark:text-brand-400 text-xs font-bold tracking-[0.25em] uppercase">Quy trình</span>
              <span className="h-px w-8 bg-brand-500" />
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-3">Quy trình đổi trả</h2>
            <p className="text-gray-500 dark:text-surface-400">4 bước đơn giản để hoàn tất đổi trả sản phẩm</p>
          </div>
          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-6 lg:left-8 top-0 bottom-0 w-0.5 bg-linear-to-b from-brand-500 via-purple-500 to-pink-500" />
            <div className="space-y-10">
              {RETURN_STEPS.map((s) => {
                const Icon = s.icon;
                return (
                  <div key={s.step} className="relative flex items-start gap-6 lg:gap-8">
                    <div className="relative z-10 w-12 h-12 lg:w-14 lg:h-14 bg-brand-50 dark:bg-brand-950/40 border border-brand-200/80 dark:border-brand-800/40 rounded-2xl flex items-center justify-center text-brand-600 dark:text-brand-400 shrink-0">
                      <Icon className="w-6 h-6 text-brand-600 dark:text-brand-400" />
                    </div>
                    <div className="pt-1 lg:pt-3">
                      <span className="text-xs font-bold text-brand-500 uppercase tracking-wider">Bước {s.step}</span>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white mt-1 mb-2">{s.title}</h3>
                      <p className="text-gray-500 dark:text-surface-400 leading-relaxed">{s.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Note */}
      <section className="py-12 bg-amber-50 dark:bg-amber-900/10 border-y border-amber-100 dark:border-amber-900/20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-start gap-4">
            <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0 mt-1" />
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">Lưu ý quan trọng</h3>
              <ul className="space-y-1.5 text-sm text-gray-600 dark:text-surface-300">
                <li>• DealWear là nền tảng affiliate, giao dịch thực hiện trên trang đối tác (Shopee, Lazada...)</li>
                <li>• Chính sách đổi trả cuối cùng sẽ tuân theo quy định của shop/đối tác nơi bạn mua hàng</li>
                <li>• DealWear hỗ trợ và đồng hành trong quá trình giải quyết khiếu nại</li>
                <li>• Vui lòng giữ lại video unbox và hóa đơn để bảo vệ quyền lợi</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 lg:py-24 bg-linear-to-br from-gray-900 via-gray-800 to-gray-900 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-20 -right-20 w-[400px] h-[400px] bg-brand-500/15 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-5xl font-bold text-white mb-6">Cần hỗ trợ đổi trả?</h2>
          <p className="text-lg text-gray-400 mb-10 max-w-2xl mx-auto">Đội ngũ DealWear luôn sẵn sàng hỗ trợ bạn 24/7.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/contact" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-linear-to-r from-brand-500 to-brand-600 text-white font-bold rounded-2xl shadow-2xl shadow-brand-500/30 transition duration-300 hover:-translate-y-1 group">
              Liên hệ hỗ trợ
              <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </Link>
            <a href="tel:0969581049" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/10 backdrop-blur-sm hover:bg-white/20 text-white font-semibold rounded-2xl border border-white/20 transition duration-300">
              <Phone className="w-5 h-5" />
              0969581049
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
