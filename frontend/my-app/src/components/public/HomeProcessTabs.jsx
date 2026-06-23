import { useState } from 'react';
import { Search, ShieldCheck, Truck, Camera, Tag, CreditCard } from 'lucide-react';

const TABS = [
  { id: 'buy', label: 'Quy trình Mua hàng' },
  { id: 'sell', label: 'Quy trình Ký gửi' },
];

const CONTENT = {
  buy: [
    {
      id: 'step-buy-01',
      icon: Search,
      title: 'Tìm kiếm Deal hời',
      desc: 'Duyệt qua hàng ngàn sản phẩm chính hãng, từ hàng mới đến đồ Secondhand đã qua kiểm định.',
      color: 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
    },
    {
      id: 'step-buy-02',
      icon: ShieldCheck,
      title: 'Xác nhận & Thanh toán',
      desc: 'Mọi giao dịch đều được bảo vệ bởi DealWear. Tiền của bạn được giữ an toàn cho đến khi nhận hàng ưng ý.',
      color: 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400',
    },
    {
      id: 'step-buy-03',
      icon: Truck,
      title: 'Nhận hàng tận tay',
      desc: 'Giao hàng siêu tốc toàn quốc. Bạn được quyền quay video kiểm tra hàng trước khi xác nhận hoàn tất.',
      color: 'bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400',
    },
  ],
  sell: [
    {
      id: 'step-sell-01',
      icon: Camera,
      title: 'Chụp ảnh & Đăng bài',
      desc: 'Chụp hình sản phẩm thật chi tiết, mô tả tình trạng và đặt mức giá bạn mong muốn. Chỉ mất 2 phút!',
      color: 'bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400',
    },
    {
      id: 'step-sell-02',
      icon: Tag,
      title: 'Đợi duyệt & Tìm người mua',
      desc: 'Đội ngũ DealWear sẽ duyệt bài của bạn để đảm bảo tiêu chuẩn. Sau đó, bài sẽ hiển thị cho 50.000+ người mua.',
      color: 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400',
    },
    {
      id: 'step-sell-03',
      icon: CreditCard,
      title: 'Giao hàng & Nhận tiền',
      desc: 'Khi có người chốt đơn, bưu tá sẽ đến tận nhà lấy hàng. Tiền tự động cộng vào ví của bạn khi giao thành công.',
      color: 'bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400',
    },
  ],
};

export default function HomeProcessTabs() {
  const [activeTab, setActiveTab] = useState('buy');

  return (
    <section className="py-12 lg:py-20 bg-white dark:bg-surface-900 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24 items-start">
          {/* Sticky Left Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-32 space-y-8">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-100 dark:bg-surface-700 text-gray-600 dark:text-surface-300 text-xs font-bold uppercase tracking-widest mb-6">
                Cách hoạt động
              </div>
              <h2 className="text-3xl lg:text-5xl font-black text-gray-900 dark:text-white leading-[1.1] tracking-tight">
                Giao dịch an toàn, <br />
                <span className="text-brand-600">nhanh chóng hơn.</span>
              </h2>
              <p className="mt-6 text-lg text-gray-500 dark:text-surface-400 font-medium">
                Dù bạn muốn săn một đôi giày hiếm hay dọn dẹp tủ đồ cũ, DealWear làm cho mọi thứ trở nên dễ dàng và rủi ro bằng 0.
              </p>
            </div>

            {/* Custom Tab Switcher */}
            <div className="inline-flex p-1.5 bg-gray-100/80 dark:bg-surface-800/80 backdrop-blur-sm rounded-2xl w-full sm:w-auto relative">
              {TABS.map((tab) => (
                <button type="button"
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative z-10 w-1/2 sm:w-[160px] py-3.5 text-sm font-bold rounded-xl transition-all duration-300 ${
                    activeTab === tab.id ? 'text-gray-900 dark:text-white shadow-sm' : 'text-gray-500 dark:text-surface-400 hover:text-gray-700'
                  }`}
                >
                  {activeTab === tab.id && (
                    <div className="absolute inset-0 bg-white dark:bg-surface-900 rounded-xl shadow-sm border border-gray-100/50 dark:border-surface-700 -z-10" />
                  )}
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Scrolling Right Column */}
          <div className="lg:col-span-7">
            <div className="relative">
              {/* Vertical connecting line */}
              <div className="absolute left-8 lg:left-12 top-10 bottom-10 w-0.5 bg-gray-100 dark:bg-surface-700 hidden sm:block" />

              <div className="space-y-6 sm:space-y-12">
                {CONTENT[activeTab].map((step, idx) => {
                  const Icon = step.icon;
                  return (
                    <div 
                      key={step.id} 
                      className="relative flex flex-col sm:flex-row gap-6 sm:gap-8 group bg-white dark:bg-surface-900 p-6 sm:p-0 rounded-3xl border border-gray-100 dark:border-surface-800 sm:border-transparent sm:bg-transparent shadow-sm sm:shadow-none"
                    >
                      {/* Step Number/Icon container */}
                      <div className="relative z-10 shrink-0">
                        <div className={`w-16 h-16 sm:w-24 sm:h-24 rounded-[2rem] flex items-center justify-center ${step.color} border-4 border-white dark:border-surface-800 shadow-xl shadow-gray-200/50 dark:shadow-none group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-500`}>
                          <Icon className="w-8 h-8 sm:w-10 sm:h-10" />
                        </div>
                        <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-gray-900 dark:bg-brand-600 text-white flex items-center justify-center text-xs font-black shadow-sm">
                          {idx + 1}
                        </div>
                      </div>

                      {/* Content */}
                      <div className="flex flex-col justify-center pt-2">
                        <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-3 group-hover:text-brand-600 transition-colors">
                          {step.title}
                        </h3>
                        <p className="text-gray-500 dark:text-surface-400 text-base leading-relaxed font-medium">
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        
      </div>
    </section>
  );
}
