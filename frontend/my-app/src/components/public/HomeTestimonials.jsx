import { Star, Quote } from 'lucide-react';

const TESTIMONIALS = [
  {
    id: 'testi-01',
    name: 'Nguyễn Hoàng Lê',
    role: 'Founder & CEO DealWear',
    avatar: '/images/founder_avatar.jpg',
    position: 'object-[center_20%]', // Kéo focus hình ảnh lên trên một chút để rõ mặt
    text: 'Tôi tạo ra DealWear với khát vọng xây dựng một cộng đồng thời trang minh bạch. Chúng tôi cam kết bảo vệ tối đa quyền lợi của bạn bằng quy trình kiểm định khắt khe nhất.',
    rating: 5,
  },
  {
    id: 'testi-02',
    name: 'Trần Minh Tuấn',
    role: 'Local Brand Enthusiast',
    avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=150&h=150&fit=crop',
    text: 'Hàng về cực nhanh, đóng gói cẩn thận. Mình rất thích giao diện trang web, dễ sử dụng hơn hẳn các group chợ trời.',
    rating: 5,
  },
  {
    id: 'testi-03',
    name: 'Phạm Thu Trang',
    role: 'Fashion Blogger',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop',
    text: 'Chính sách đổi trả trong 7 ngày làm mình rất yên tâm. Đặc biệt là những brand quốc tế thường rất khó đổi size.',
    rating: 5,
  },
  {
    id: 'testi-04',
    name: 'Lê Văn Cường',
    role: 'Reseller',
    avatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=150&h=150&fit=crop',
    text: 'Tính năng ký gửi đồ cũ giúp mình thanh lý đồ rất nhanh. Mức phí nền tảng hợp lý, lại còn được bảo vệ người bán!',
    rating: 5,
  }
];

export default function HomeTestimonials() {
  return (
    <section className="py-12 lg:py-20 bg-gray-50 dark:bg-surface-800 relative overflow-hidden flex flex-col items-center">
      {/* Decorative Blur Backgrounds */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-brand-100/50 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-blue-100/40 rounded-full blur-[80px] translate-x-1/3 translate-y-1/3 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="text-center mb-10">
          <h2 className="text-3xl lg:text-5xl font-black text-gray-900 dark:text-white mb-6 tracking-tight">
            Khách hàng nói gì về <br className="hidden lg:block" />
            <span className="text-brand-600">DealWear</span>
          </h2>
          <p className="text-gray-500 dark:text-surface-400 font-medium max-w-2xl mx-auto text-lg">
            Hàng ngàn người đã trải nghiệm và hài lòng với quy trình mua sắm an toàn, minh bạch của chúng tôi. Kéo ngang để khám phá thư nhé!
          </p>
        </div>

        {/* Envelope Container */}
        <div className="relative w-full max-w-[800px] h-[550px] mx-auto flex items-end justify-center perspective-1000 mt-10">

          {/* Back piece of the Envelope */}
          <img loading="lazy"
            src="https://cdn.prod.website-files.com/690c7f4a1e4d9a32677b7808/69ccd7862679cd92c48cb67e_Envelop%20Back%20(1).png"
            alt="Envelope Back"
            className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[90%] sm:w-[600px] z-0 pointer-events-none object-contain"
          />

          {/* Scrolling Cards */}
          <div className="absolute inset-x-0 bottom-24 sm:bottom-32 z-10 flex overflow-x-auto snap-x snap-mandatory hide-scrollbar items-end pb-8 h-[450px] px-[calc(50%-140px)] sm:px-[calc(50%-170px)]">
            <div className="flex gap-8">
              {TESTIMONIALS.map((t) => (
                <div
                  key={t.id}
                  className="snap-center shrink-0 w-[280px] sm:w-[340px] bg-gray-100 p-6 sm:p-8 rounded-[1.5rem] shadow-[0_-10px_40px_rgba(0,0,0,0.08)] border border-gray-200 flex flex-col justify-between h-[320px] sm:h-[350px] rotate-[-3deg] hover:rotate-0 hover:-translate-y-16 sm:hover:-translate-y-24 transition duration-500 origin-bottom"
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star key={`${t.id}-star-${i}`} className="w-4 h-4 sm:w-5 sm:h-5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-gray-800 font-medium leading-relaxed italic relative text-sm sm:text-base">
                      <Quote className="w-8 h-8 sm:w-10 sm:h-10 text-gray-300 absolute -top-3 -left-3 -z-10 rotate-180" />
                      &quot;{t.text}&quot;
                    </p>
                  </div>

                  <div className="flex items-center gap-4 pt-4 border-t border-gray-300">
                    <img loading="lazy"
                      src={t.avatar}
                      alt={t.name}
                      className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover ${t.position || ''} shadow-sm ring-2 ring-brand-500/20`}
                    />
                    <div>
                      <h4 className="font-bold text-gray-900 text-sm">{t.name}</h4>
                      <p className="text-[10px] sm:text-xs text-gray-600 font-medium mt-0.5">{t.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {/* Spacer block to allow last card to reach center */}
            <div className="shrink-0 w-[calc(50vw-140px)] sm:w-[calc(50vw-170px)]"></div>
          </div>

          {/* Front piece of the Envelope */}
          <img loading="lazy"
            src="https://cdn.prod.website-files.com/690c7f4a1e4d9a32677b7808/69cce73879900bbbfe9920e2_Envelop%20Front%20(2).png"
            alt="Envelope Front"
            className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[95%] sm:w-[650px] z-20 pointer-events-none drop-shadow-2xl object-contain"
          />
        </div>
      </div>

      {/* CSS to hide scrollbar but keep functionality */}
      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </section>
  );
}
