import { useState, useRef, useEffect } from 'react';
import { Star, Quote } from 'lucide-react';

const TESTIMONIALS = [
  {
    id: 'testi-01',
    name: 'Nguyễn Hoàng Lê',
    role: 'Founder & CEO DealWear',
    avatar: '/images/founder_avatar.jpg',
    position: 'object-[center_20%]',
    text: 'Tôi tạo ra DealWear với khát vọng xây dựng một cộng đồng thời trang minh bạch. Chúng tôi cam kết bảo vệ tối đa quyền lợi của bạn bằng quy trình kiểm định khắt khe nhất.',
    rating: 5,
  },
  {
    id: 'testi-02',
    name: 'Lê Nguyễn Duy Cường',
    role: 'Local Brand Enthusiast',
    avatar: 'https://images.unsplash.com/photo-1635863138275-d9b33299680b?w=150&h=150&fit=crop',
    text: 'Hàng về cực nhanh, đóng gói cẩn thận. Mình rất thích giao diện trang web, dễ sử dụng và minh bạch hơn hẳn các nhóm giao dịch thông thường.',
    rating: 5,
  },
  {
    id: 'testi-03',
    name: 'Đặng Trương Tuấn Anh',
    role: 'Fashion Reviewer',
    avatar: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=150&h=150&fit=crop',
    text: 'Chính sách bảo đảm chất lượng của DealWear làm mình rất yên tâm. Đặc biệt là đội ngũ CSKH hỗ trợ xử lý khiếu nại rất nhanh và tận tình.',
    rating: 5,
  },
  {
    id: 'testi-04',
    name: 'Trần Ngô Phương Nga',
    role: 'Secondhand Seller',
    avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=PhuongNga&backgroundColor=ffd5dc',
    text: 'Tính năng ký gửi đồ cũ giúp mình thanh lý đồ rất nhanh. Mức phí nền tảng hợp lý, lại còn được bảo vệ người bán an toàn!',
    rating: 5,
  }
];

export default function HomeTestimonials() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isPeekedHint, setIsPeekedHint] = useState(false);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const containerRef = useRef(null);
  const hasTriggeredRef = useRef(false);

  // Hiệu ứng "Chào mừng / Teaser": Khi cuộn trang đến khu vực này, lá thư #1 tự động nảy lên 2s rồi chui lại vào bao thư
  useEffect(() => {
    if (!containerRef.current || hasTriggeredRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting && !hasTriggeredRef.current) {
          hasTriggeredRef.current = true;
          setIsPeekedHint(true);
          const timer = setTimeout(() => {
            setIsPeekedHint(false);
          }, 2000); // Nảy lên trong 2 giây rồi hạ xuống
          return () => clearTimeout(timer);
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Hiệu ứng Parallax 3D khi di chuyển con trỏ chuột trên vùng bì thư
  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const offsetX = (e.clientX - centerX) / (rect.width / 2); // Từ -1 đến 1
    const offsetY = (e.clientY - centerY) / (rect.height / 2); // Từ -1 đến 1
    setMouseOffset({ x: offsetX * 10, y: offsetY * 6 });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setMouseOffset({ x: 0, y: 0 });
  };

  const nextTestimonial = () => {
    setActiveIndex((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  return (
    <section className="py-10 lg:py-16 bg-gray-50 dark:bg-surface-800 relative overflow-hidden flex flex-col items-center select-none">
      {/* Background Glows */}
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-brand-100/50 dark:bg-brand-900/20 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-blue-100/40 dark:bg-blue-900/20 rounded-full blur-[80px] translate-x-1/3 translate-y-1/3 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        {/* Header */}
        <div className="text-center mb-2">
          <h2 className="text-3xl lg:text-5xl font-black text-gray-900 dark:text-white mb-2.5 tracking-tight">
            Khách hàng nói gì về <br className="hidden lg:block" />
            <span className="text-brand-600">DealWear</span>
          </h2>
          <p className="text-gray-500 dark:text-surface-400 font-medium max-w-2xl mx-auto text-base sm:text-lg">
            Hàng ngàn người đã trải nghiệm và hài lòng với dịch vụ. Nhấn vào xấp thư hoặc dùng mũi tên để đọc!
          </p>
        </div>

        {/* Envelope & Card Stack Outer Box */}
        <section
          ref={containerRef}
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={handleMouseLeave}
          aria-label="Khách hàng nói gì về DealWear"
          className="relative w-full max-w-[340px] sm:max-w-[480px] md:max-w-[540px] h-[430px] sm:h-[480px] mx-auto flex items-end justify-center perspective-1000 mt-2 group/envelope"
        >
          {/* Inner 3D Assembly (Tilts together smoothly) */}
          <div
            className="relative w-full h-full flex items-end justify-center transition-transform duration-300 ease-out"
            style={{
              transform: `rotateY(${mouseOffset.x * 0.35}deg) rotateX(${-mouseOffset.y * 0.35}deg)`,
              transformStyle: 'preserve-3d',
            }}
          >
            {/* 1. Envelope Back Piece */}
            <img
              loading="lazy"
              src="https://cdn.prod.website-files.com/690c7f4a1e4d9a32677b7808/69ccd7862679cd92c48cb67e_Envelop%20Back%20(1).png"
              alt="Envelope Back"
              className="absolute bottom-0 inset-x-0 w-full z-0 pointer-events-none object-contain drop-shadow-md"
            />

            {/* 2. Testimonial Cards Stack */}
            <div className="absolute inset-x-0 bottom-4 sm:bottom-6 z-10 flex items-center justify-center pointer-events-auto h-[440px]">
              {TESTIMONIALS.map((t, index) => {
                const count = TESTIMONIALS.length;
                const position = (index - activeIndex + count) % count;

                const isActive = position === 0;

                // Công thức xếp lớp chính xác theo hình ảnh mẫu:
                // Mỗi lá thư phía sau nhô CAO HƠN 14px, lệch SANG PHẢI 7px, và XOAY NGHIÊNG nhẹ -1.8deg
                const layerY = position * -14;
                const layerX = position * 7;
                const layerRot = position * -1.8;
                const layerScale = 1 - position * 0.015;
                const zIndex = 20 - position;
                const opacity = position > 3 ? 0 : 1;

                // Vị trí chiều cao: Mặc định lá chính ở -55px, khi RÊ CHUỘT vào sẽ trút cao hẳn ra (-185px)
                let baseTranslateY = -55 + layerY;
                if (isActive) {
                  baseTranslateY = isHovered || isPeekedHint ? -185 : -55;
                }

                return (
                  <button
                    type="button"
                    key={t.id}
                    onClick={nextTestimonial}
                    className={`absolute bottom-12 sm:bottom-16 left-1/2 cursor-pointer w-[280px] sm:w-[380px] md:w-[420px] bg-white dark:bg-surface-750 p-6 sm:p-7 rounded-[1.5rem] shadow-[0_15px_35px_rgba(0,0,0,0.12)] border border-gray-200/90 dark:border-surface-600 flex flex-col justify-between h-[270px] sm:h-[300px] transition-all duration-500 ease-out origin-bottom group/card hover:shadow-2xl text-left ${
                      isActive ? 'ring-2 ring-brand-500/20' : ''
                    }`}
                    style={{
                      transform: `translateX(calc(-50% + ${layerX}px)) translateY(${
                        baseTranslateY + mouseOffset.y * 1.2
                      }px) scale(${layerScale}) rotate(${layerRot + (isActive ? mouseOffset.x * 0.3 : 0)}deg)`,
                      zIndex,
                      opacity,
                    }}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          {Array.from({ length: t.rating }).map((_, i) => (
                            <Star key={`${t.id}-star-${i}`} className="w-4 h-4 sm:w-4.5 sm:h-4.5 fill-amber-400 text-amber-400" />
                          ))}
                        </div>
                        <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-950/60 px-2.5 py-1 rounded-full border border-brand-200 dark:border-brand-800/50">
                          Lá thư #{index + 1}
                        </span>
                      </div>

                      <p className="text-gray-900 dark:text-white font-medium leading-relaxed italic relative text-xs sm:text-sm pt-1">
                        <Quote className="w-8 h-8 sm:w-9 sm:h-9 text-brand-500/15 dark:text-brand-400/20 absolute -top-3 -left-3 -z-10 rotate-180" />
                        &quot;{t.text}&quot;
                      </p>
                    </div>

                    <div className="flex items-center gap-3.5 pt-3.5 border-t border-gray-150 dark:border-surface-650">
                      <img
                        loading="lazy"
                        src={t.avatar}
                        alt={t.name}
                        className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover ${t.position || ''} shadow-md ring-2 ring-brand-500/30`}
                      />
                      <div>
                        <h4 className="font-bold text-gray-900 dark:text-white text-xs sm:text-sm group-hover/card:text-brand-600 dark:group-hover/card:text-brand-400 transition-colors">
                          {t.name}
                        </h4>
                        <p className="text-[10px] sm:text-xs text-gray-500 dark:text-surface-400 font-medium mt-0.5">{t.role}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 3. Envelope Front Piece */}
            <img
              loading="lazy"
              src="https://cdn.prod.website-files.com/690c7f4a1e4d9a32677b7808/69cce73879900bbbfe9920e2_Envelop%20Front%20(2).png"
              alt="Envelope Front"
              className="absolute bottom-0 inset-x-0 w-full z-20 pointer-events-none drop-shadow-2xl object-contain"
            />
          </div>
        </section>
      </div>
    </section>
  );
}

