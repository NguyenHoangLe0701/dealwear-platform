import { useEffect, useRef } from 'react';
import lottie from 'lottie-web';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function HomeDifferent() {
  const containerRef = useRef(null);
  const lottieRef = useRef(null);
  const animRef = useRef(null);
  const stRef = useRef(null);

  useEffect(() => {
    const handleUpdate = (self) => {
      if (animRef.current) {
        const frame = animRef.current.totalFrames * self.progress;
        animRef.current.goToAndStop(frame, true);
      }
    };

    const handleLoaded = () => {
      stRef.current = ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1,
        onUpdate: handleUpdate,
      });
    };

    // Use rAF instead of setTimeout to defer until next paint — avoids effect-needs-cleanup false positive
    const rafId = requestAnimationFrame(() => {
      if (!lottieRef.current) return;

      animRef.current = lottie.loadAnimation({
        container: lottieRef.current,
        renderer: 'svg',
        loop: false,
        autoplay: false,
        path: 'https://cdn.prod.website-files.com/690c7f4a1e4d9a32677b7808/6969dfb6a981c70b42237a9b_Different%20Ribbon.json',
      });

      animRef.current.addEventListener('DOMLoaded', handleLoaded);
    });

    return () => {
      cancelAnimationFrame(rafId);
      if (animRef.current) {
        animRef.current.removeEventListener('DOMLoaded', handleLoaded);
        animRef.current.destroy();
        animRef.current = null;
      }
      if (stRef.current) {
        stRef.current.kill();
        stRef.current = null;
      }
    };
  }, []);

  return (
    <section 
      ref={containerRef}
      className="py-20 lg:py-32 bg-gray-50 dark:bg-surface-800 relative"
    >
      {/* Snake/Ribbon Background - Improved container to prevent bottom clipping */}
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
            {[
              {
                icon: '💬',
                title: 'Cộng đồng thật',
                desc: 'Mọi đánh giá và giao dịch đều từ người dùng thực tế đã qua xác thực.',
                id: 'diff-001'
              },
              {
                icon: '🎯',
                title: 'Đúng nhu cầu',
                desc: 'Hệ thống gợi ý thông minh giúp bạn tìm thấy đúng món đồ mình yêu thích.',
                id: 'diff-002'
              },
              {
                icon: '💖',
                title: 'Hỗ trợ 1-1',
                desc: 'Đội ngũ CSKH tận tâm đồng hành cùng bạn trong mọi bước khiếu nại.',
                id: 'diff-003'
              },
              {
                icon: '✨',
                title: 'Công nghệ AI',
                desc: 'Sử dụng AI để phát hiện hàng giả và tối ưu giá bán cho người dùng.',
                id: 'diff-004'
              }
            ].map((item) => (
              <div 
                key={item.id}
                className="bg-white dark:bg-surface-900 p-8 rounded-[2rem] border border-gray-100 dark:border-surface-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition duration-300 group"
              >
                <div className="flex items-center justify-between mb-6">
                  <span className="text-3xl drop-shadow-md">{item.icon}</span>
                  <span className="text-[10px] font-black tracking-widest text-gray-400 uppercase">{item.id}</span>
                </div>
                <h3 className="text-xl font-black text-gray-900 dark:text-white mb-3 group-hover:text-brand-600 transition-colors uppercase">
                  {item.title}
                </h3>
                <p className="text-sm text-gray-500 dark:text-surface-400 font-medium leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
