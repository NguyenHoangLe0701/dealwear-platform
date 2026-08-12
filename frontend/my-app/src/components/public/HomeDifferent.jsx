import { useEffect, useRef } from 'react';
import lottie from 'lottie-web';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Users, Target, HeartHandshake, ShieldCheck } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

export default function HomeDifferent() {
  const containerRef = useRef(null);
  const lottieRef = useRef(null);
  const animRef = useRef(null);
  const stRef = useRef(null);

  useEffect(() => {
    let isMounted = true;

    const setupScrollTrigger = () => {
      if (!isMounted || !animRef.current || !containerRef.current) return;

      // Xóa ScrollTrigger cũ nếu có
      if (stRef.current) {
        stRef.current.kill();
      }

      stRef.current = ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1,
        onUpdate: (self) => {
          if (animRef.current?.totalFrames) {
            const frame = animRef.current.totalFrames * self.progress;
            animRef.current.goToAndStop(frame, true);
          }
        },
      });

      // Buộc ScrollTrigger tính toán lại tọa độ và nạp frame đầu tiên ngay lập tức
      ScrollTrigger.refresh();
      if (stRef.current && animRef.current?.totalFrames) {
        const initialProgress = stRef.current.progress;
        const initialFrame = animRef.current.totalFrames * initialProgress;
        animRef.current.goToAndStop(initialFrame, true);
      }
    };

    if (lottieRef.current) {
      // Hủy animation cũ trước khi load mới (tránh trùng lặp khi re-render)
      if (animRef.current) {
        animRef.current.destroy();
      }

      animRef.current = lottie.loadAnimation({
        container: lottieRef.current,
        renderer: 'svg',
        loop: false,
        autoplay: false,
        path: '/assets/lottie/Different_Ribbon.json',
      });

      animRef.current.addEventListener('DOMLoaded', setupScrollTrigger);
      animRef.current.addEventListener('data_ready', () => {
        if (animRef.current?.totalFrames) {
          animRef.current.goToAndStop(0, true);
          setupScrollTrigger();
        }
      });
    }

    // Refresh ScrollTrigger sau khi toàn bộ ảnh & layout trang nạp xong
    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
      if (stRef.current && animRef.current?.totalFrames) {
        const frame = animRef.current.totalFrames * stRef.current.progress;
        animRef.current.goToAndStop(frame, true);
      }
    }, 400);

    return () => {
      isMounted = false;
      clearTimeout(timer);
      if (animRef.current) {
        animRef.current.destroy();
        animRef.current = null;
      }
      if (stRef.current) {
        stRef.current.kill();
        stRef.current = null;
      }
    };
  }, []);

  const features = [
    {
      icon: Users,
      title: 'Cộng đồng thật',
      desc: 'Mọi đánh giá và giao dịch đều từ người dùng thực tế đã qua xác thực.',
      tag: '01',
      iconBg: 'bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400 border-blue-100 dark:border-blue-900/30'
    },
    {
      icon: Target,
      title: 'Đúng nhu cầu',
      desc: 'Hệ thống gợi ý thông minh giúp bạn tìm thấy đúng món đồ mình yêu thích.',
      tag: '02',
      iconBg: 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400 border-amber-100 dark:border-amber-900/30'
    },
    {
      icon: HeartHandshake,
      title: 'Hỗ trợ 1-1',
      desc: 'Đội ngũ CSKH tận tâm đồng hành cùng bạn trong mọi bước khiếu nại.',
      tag: '03',
      iconBg: 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400 border-rose-100 dark:border-rose-900/30'
    },
    {
      icon: ShieldCheck,
      title: 'Xác thực thông minh',
      desc: 'Thuật toán tự động kiểm định phát hiện hàng giả và tối ưu giá bán minh bạch.',
      tag: '04',
      iconBg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30'
    }
  ];

  return (
    <section 
      ref={containerRef}
      className="py-20 lg:py-32 bg-gray-50 dark:bg-surface-800 relative"
    >
      {/* Snake/Ribbon Background */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-x-hidden overflow-y-visible flex items-center justify-center">
        <div 
          ref={lottieRef} 
          className="w-[160%] lg:w-[130%] h-full opacity-80 lg:opacity-100 scale-125 translate-y-4 lg:translate-y-8"
          style={{ filter: 'brightness(0.9) contrast(1.1)' }}
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 className="text-4xl lg:text-7xl font-black text-gray-900 dark:text-white tracking-tighter uppercase leading-[1.1] mb-8">
              ĐIỂM KHÁC BIỆT <br />
              <span className="text-brand-600 italic">CỦA CHÚNG TÔI</span>
            </h2>
            <p className="text-xl text-gray-500 dark:text-surface-400 font-medium max-w-md">
              Chúng tôi không chỉ là nơi mua sắm, mà là một cộng đồng tin cậy cho những tín đồ thời trang thông minh.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {features.map((item) => {
              const IconComponent = item.icon;
              return (
                <div 
                  key={item.tag}
                  className="bg-white dark:bg-surface-900 p-8 rounded-[2rem] border border-gray-100 dark:border-surface-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition duration-300 group"
                >
                  <div className="flex items-center justify-between mb-6">
                    <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center transition-transform group-hover:scale-110 duration-300 ${item.iconBg}`}>
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <span className="text-xs font-bold tracking-widest text-gray-300 dark:text-surface-600 font-mono">
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="text-xl font-black text-gray-900 dark:text-white mb-3 group-hover:text-brand-600 transition-colors uppercase">
                    {item.title}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-surface-400 font-medium leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

