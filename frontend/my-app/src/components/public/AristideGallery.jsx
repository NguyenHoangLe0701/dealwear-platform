import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Grid } from 'lucide-react';

// Named motion aliases — satisfies both ESLint no-unused-vars & SonarLint S6770 PascalCase rule
const MotionDiv = motion.div;
const MotionButton = motion.button;
const MotionImg = motion.img;
const MotionH1 = motion.h1;

const FASHION_BRANDS = [
  { id: 1, title: 'NIKE', type: 'SPORTSWEAR', role: 'FOOTWEAR', date: 'EST 1964', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=2564&auto=format&fit=crop', desc: 'INNOVATION AND INSPIRATION FOR EVERY ATHLETE IN THE WORLD.' },
  { id: 2, title: 'ADIDAS', type: 'STREETWEAR', role: 'APPAREL', date: 'EST 1949', image: 'https://images.unsplash.com/photo-1512374382149-233c42b6a83b?q=80&w=2564&auto=format&fit=crop', desc: 'CREATIVE SPORTSWEAR AND STREET CULTURE PIONEERS.' },
  { id: 3, title: 'KITH', type: 'PREMIUM', role: 'LIFESTYLE', date: 'EST 2011', image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?q=80&w=2564&auto=format&fit=crop', desc: 'MULTIFUNCTIONAL LIFESTYLE BRAND FOR MEN, WOMEN, AND KIDS.' },
  { id: 4, title: 'SUPREME', type: 'SKATEBOARDING', role: 'STREETWEAR', date: 'EST 1994', image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1000&auto=format&fit=crop', desc: 'THE EPITOME OF NEW YORK SKATE CULTURE AND DOWNTOWN VIBE.' },
  { id: 5, title: 'PRADA', type: 'LUXURY', role: 'ACCESSORIES', date: 'EST 1913', image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=2564&auto=format&fit=crop', desc: 'ITALIAN LUXURY FASHION HOUSE SPECIALIZING IN LEATHER HANDBAGS.' },
  { id: 6, title: 'STUSSY', type: 'SURF/SKATE', role: 'STREETWEAR', date: 'EST 1980', image: 'https://images.unsplash.com/photo-1550614000-4b95d4ebfa4cc?q=80&w=1000&auto=format&fit=crop', desc: 'CALIFORNIA SURF CULTURE TURNED GLOBAL STREETWEAR PHENOMENON.' },
  { id: 7, title: 'BALENCIAGA', type: 'HIGH FASHION', role: 'COUTURE', date: 'EST 1919', image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=2564&auto=format&fit=crop', desc: 'AVANT-GARDE SILHOUETTES AND INNOVATIVE FOOTWEAR DESIGNS.' },
  { id: 8, title: 'VANS', type: 'SKATEBOARDING', role: 'FOOTWEAR', date: 'EST 1966', image: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?q=80&w=2564&auto=format&fit=crop', desc: 'THE ORIGINAL ACTION SPORTS FOOTWEAR COMPANY.' },
  { id: 9, title: 'ZARA', type: 'FAST FASHION', role: 'APPAREL', date: 'EST 1975', image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=2564&auto=format&fit=crop', desc: 'LATEST FASHION TRENDS FOR WOMEN, MEN AND KIDS.' },
  { id: 10, title: 'HERMES', type: 'ULTRA LUXURY', role: 'LEATHER', date: 'EST 1837', image: 'https://images.unsplash.com/photo-1584916201218-f4242ceb4809?q=80&w=2564&auto=format&fit=crop', desc: 'FRENCH HIGH FASHION LUXURY MANUFACTURER OF LEATHER GOODS.' }
];

export default function AristideGallery() {
  const [activeIndex, setActiveIndex] = useState(null);
  const isDetailView = activeIndex !== null;

  const handleNext = (e) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev === FASHION_BRANDS.length - 1 ? 0 : prev + 1));
  };

  const handlePrev = (e) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev === 0 ? FASHION_BRANDS.length - 1 : prev - 1));
  };

  const currentProject = isDetailView ? FASHION_BRANDS[activeIndex] : null;

  // Scroll-to-exit: lăn chuột xuống → thoát detail → thoát gallery (Aristide style)
  const containerRef = useRef(null);
  const isThrottled = useRef(false);

  const handleScrollExit = useCallback((e) => {
    if (isThrottled.current) return;
    if (e.deltaY <= 0) return; // chỉ phản ứng khi lăn xuống

    isThrottled.current = true;
    setTimeout(() => { isThrottled.current = false; }, 900);

    if (isDetailView) {
      // Bước 1: thoát khỏi detail view, về lại grid
      setActiveIndex(null);
    } else {
      // Bước 2: thoát gallery, cuộn xuống phần tiếp theo
      window.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
    }
  }, [isDetailView]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.addEventListener('wheel', handleScrollExit, { passive: true });
    return () => el.removeEventListener('wheel', handleScrollExit);
  }, [handleScrollExit]);

  return (
    <div ref={containerRef} className="relative w-full flex-1 bg-[#0a0a0c] text-white overflow-hidden font-sans">
      
      {/* Header - hidden on mobile (app navbar is enough), visible on desktop */}
      <header className="hidden md:flex absolute top-0 left-0 right-0 px-8 py-8 justify-between items-center z-50 pointer-events-none">
        <div
          className="font-bold text-xl tracking-tighter"
          style={{ color: 'var(--color-brand-400)' }}
        >
          DEALWEAR
        </div>

        {isDetailView && (
          <div className="flex items-center gap-4 text-xs tracking-widest text-gray-400">
            <span className="opacity-50">||||||||||</span>
            <span>{(activeIndex + 1).toString().padStart(2, '0')} / {FASHION_BRANDS.length.toString().padStart(2, '0')}</span>
            <span className="opacity-50">||||||||||</span>
          </div>
        )}

        <button
          onClick={(e) => { e.stopPropagation(); setActiveIndex(null); }}
          className="text-xs tracking-widest transition-colors uppercase flex items-center gap-2 pointer-events-auto hover:opacity-70"
          style={{ color: 'var(--color-brand-300)' }}
        >
          {isDetailView ? <><Grid size={14} /> Về lưới</> : 'Giới thiệu'}
        </button>
      </header>

      {/* Grid View — Desktop: accordion strips | Mobile: snap carousel */}
      <AnimatePresence>
        {!isDetailView && (
          <MotionDiv
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
            className="absolute inset-0 z-10"
          >
            {/* ── DESKTOP: accordion strips ── */}
            <div className="hidden md:flex absolute inset-0 items-center justify-center px-24 gap-2 mt-16">
              {FASHION_BRANDS.map((project, index) => (
                <MotionButton
                  key={project.id}
                  layoutId={`image-container-${project.id}`}
                  onClick={() => setActiveIndex(index)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setActiveIndex(index); }}
                  className="relative h-[45vh] max-h-[350px] min-h-[200px] flex-[1] hover:flex-[1.5] transition-[flex] duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] cursor-pointer group overflow-hidden bg-[#111] border-none p-0"
                >
                  <MotionImg
                    layoutId={`image-${project.id}`}
                    src={project.image}
                    alt={project.title}
                    className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-all duration-500"
                    style={{ filter: 'grayscale(100%)', transition: 'filter 0.5s ease, opacity 0.5s ease' }}
                    onMouseEnter={(e) => e.currentTarget.style.filter = 'grayscale(0%)'}
                    onMouseLeave={(e) => e.currentTarget.style.filter = 'grayscale(100%)'}
                  />
                </MotionButton>
              ))}
            </div>

            {/* ── MOBILE: horizontal snap carousel ── */}
            <div className="md:hidden absolute inset-0 flex flex-col justify-start pt-4 pb-6 px-0">

              {/* Mobile hero heading */}
              <div className="px-5 mb-6">
                <p
                  className="text-[9px] font-black uppercase tracking-[0.3em] mb-2 opacity-50"
                  style={{ color: 'var(--color-brand-400)' }}
                >
                  Thương hiệu nổi bật
                </p>
                <h2
                  className="text-3xl font-black uppercase tracking-tighter leading-none"
                  style={{ color: '#ffffff' }}
                >
                  DEALWEAR
                </h2>
                <div
                  className="w-8 h-px mt-3 opacity-60"
                  style={{ background: 'var(--color-brand-500)' }}
                />
              </div>

              {/* Hint text */}
              <p
                className="text-center text-[9px] tracking-[0.25em] uppercase mb-4 opacity-40"
                style={{ color: 'var(--color-brand-300)' }}
              >
                vuốt để xem thêm
              </p>

              {/* Scrollable track */}
              <div
                className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-4"
                style={{
                  paddingLeft: '20px',
                  paddingRight: '20px',
                  scrollbarWidth: 'none',
                  msOverflowStyle: 'none',
                  WebkitOverflowScrolling: 'touch',
                }}
              >
                {FASHION_BRANDS.map((project, index) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    className="snap-center shrink-0 relative border-none p-0 bg-transparent cursor-pointer outline-none"
                    style={{ width: '62vw', height: '70vw', maxWidth: '260px', maxHeight: '290px' }}
                  >
                    {/* Image */}
                    <img
                      src={project.image}
                      alt={project.title}
                      className="absolute inset-0 w-full h-full object-cover"
                      style={{ filter: 'grayscale(80%)', transition: 'filter 0.4s ease' }}
                    />
                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                    {/* Brand info */}
                    <div className="absolute bottom-0 left-0 right-0 p-3 text-left">
                      <p
                        className="text-[10px] tracking-[0.2em] uppercase mb-0.5 opacity-60"
                        style={{ color: 'var(--color-brand-300)' }}
                      >
                        {project.type}
                      </p>
                      <p className="text-white font-black text-base tracking-tight leading-none">
                        {project.title}
                      </p>
                      <p className="text-gray-500 text-[9px] tracking-widest mt-1">
                        {project.date}
                      </p>
                    </div>

                    {/* Index number top-right */}
                    <div
                      className="absolute top-3 right-3 text-[10px] font-bold tracking-widest opacity-50"
                      style={{ color: 'var(--color-brand-400)' }}
                    >
                      {(index + 1).toString().padStart(2, '0')}
                    </div>
                  </button>
                ))}
              </div>

              {/* Dot indicators */}
              <div className="flex justify-center gap-1.5 mt-3">
                {FASHION_BRANDS.map((project) => (
                  <div
                    key={project.id}
                    className="rounded-full transition-all duration-300"
                    style={{
                      width: '4px',
                      height: '4px',
                      backgroundColor: 'var(--color-brand-500)',
                      opacity: 0.4,
                    }}
                  />
                ))}
              </div>
            </div>
          </MotionDiv>
        )}
      </AnimatePresence>

      {/* Detail View */}
      <AnimatePresence>
        {isDetailView && (
          <MotionDiv
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
            className="absolute inset-0 z-20 flex flex-col items-center justify-center"
          >
            {/* Huge Overlay Typography */}
            <div className="absolute inset-0 flex items-center justify-center overflow-hidden pointer-events-none z-20 select-none">
              <MotionH1
                key={currentProject.id}
                initial={{ y: 50, opacity: 0, scale: 0.9 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: -50, opacity: 0, scale: 1.1 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="text-[12vw] md:text-[15vw] font-black tracking-[0.2em] text-white whitespace-nowrap opacity-90 drop-shadow-2xl"
                style={{ fontFamily: "'Impact', 'Arial Black', sans-serif" }}
              >
                {currentProject.title.split('').join(' ')}
              </MotionH1>
            </div>

            {/* Center Main Image */}
            <div className="relative w-[85vw] md:w-[60vw] lg:w-[45vw] h-[50vh] md:h-[60vh] z-10 flex items-center justify-center">
              
              {/* Prev Image Glimpse */}
              <button 
                type="button"
                className="absolute -left-[30vw] md:-left-[25vw] w-[20vw] h-[40vh] opacity-20 grayscale cursor-pointer hover:opacity-40 transition-opacity hidden md:block border-none bg-transparent p-0"
                onClick={handlePrev}
              >
                <img 
                  src={FASHION_BRANDS[activeIndex === 0 ? FASHION_BRANDS.length - 1 : activeIndex - 1].image} 
                  alt="Previous" 
                  className="w-full h-full object-cover"
                />
              </button>

              {/* Current Image */}
              <MotionDiv
                layoutId={`image-container-${currentProject.id}`}
                className="w-full h-full relative overflow-hidden shadow-2xl"
              >
                <MotionImg
                  layoutId={`image-${currentProject.id}`}
                  src={currentProject.image}
                  alt={currentProject.title}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </MotionDiv>

              {/* Next Image Glimpse */}
              <button 
                type="button"
                className="absolute -right-[30vw] md:-right-[25vw] w-[20vw] h-[40vh] opacity-20 grayscale cursor-pointer hover:opacity-40 transition-opacity hidden md:block border-none bg-transparent p-0"
                onClick={handleNext}
              >
                <img 
                  src={FASHION_BRANDS[activeIndex === FASHION_BRANDS.length - 1 ? 0 : activeIndex + 1].image} 
                  alt="Next" 
                  className="w-full h-full object-cover"
                />
              </button>

              {/* Mobile Navigation Controls */}
              <button onClick={handlePrev} className="absolute left-4 md:hidden p-2 bg-black/50 rounded-full text-white z-20">
                <ChevronLeft size={24} />
              </button>
              <button onClick={handleNext} className="absolute right-4 md:hidden p-2 bg-black/50 rounded-full text-white z-20">
                <ChevronRight size={24} />
              </button>
            </div>

            {/* Bottom Info Bar */}
              <MotionDiv
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="absolute bottom-0 left-0 right-0 p-4 md:p-8 flex flex-col md:flex-row justify-between items-end md:items-start text-[10px] md:text-xs tracking-widest text-gray-400 gap-4 z-20 bg-gradient-to-t from-[#0a0a0c] to-transparent pt-12"
              >
              <div className="hidden md:block w-1/4 leading-relaxed">
                THƯƠNG HIỆU NỔI BẬT <br />
                ƯU ĐÃI ĐỘC QUYỀN
              </div>

              <div className="w-full md:w-1/4 flex gap-4">
                <div className="flex flex-col gap-1 text-gray-600">
                  <span>A</span>
                  <span>B</span>
                  <span>C</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span>NGÀY</span>
                  <span>LOẠI</span>
                  <span>PHÂN KHÚC</span>
                </div>
                <div className="flex flex-col gap-1 text-white">
                  <span>{currentProject.date}</span>
                  <span>{currentProject.type}</span>
                  <span>{currentProject.role}</span>
                </div>
              </div>

              <button 
                type="button"
                className="w-full md:w-auto flex flex-col items-center justify-center group cursor-pointer border-none bg-transparent p-0 outline-none"
              >
                <span
                  className="border-b pb-1 mb-4 transition-colors"
                  style={{ color: 'var(--color-brand-300)', borderColor: 'var(--color-brand-500)' }}
                >
                  KHÁM PHÁ
                </span>
                <div className="h-10 border-l relative" style={{ borderColor: 'var(--color-brand-700)' }}>
                   <div className="absolute top-full left-1/2 -translate-x-1/2 text-lg" style={{ color: 'var(--color-brand-400)' }}>+</div>
                </div>
              </button>

              <div className="hidden md:flex w-1/4 leading-relaxed pl-10 text-gray-500">
                {currentProject.desc}
              </div>

              <div className="w-full md:w-auto flex justify-center md:flex-col md:justify-between md:text-right gap-4 md:gap-1 text-white">
                <a href="/explore" className="hover:text-gray-300">KHÁM PHÁ</a>
                <a href="/shop" className="hover:text-gray-300">MUA NGAY</a>
                <a href="/products" className="hover:text-gray-300">SẢN PHẨM</a>
              </div>
              </MotionDiv>
            </MotionDiv>
        )}
      </AnimatePresence>
      {/* Bottom Footer Text in Grid View */}
      <AnimatePresence>
        {!isDetailView && (
          <MotionDiv
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
            className="absolute bottom-0 left-0 right-0 p-8 flex justify-between items-end z-0 pointer-events-none text-[10px] font-bold tracking-widest uppercase"
          >
            <div
              className="hidden md:block leading-relaxed"
              style={{ color: 'var(--color-brand-400)' }}
            >
              TRÌNH CHIẾU ĐỘC LẬP<br/>
              CÓ MẶT TỪ 2026
            </div>
            <div
              className="text-right leading-relaxed hidden md:block"
              style={{ color: 'var(--color-brand-400)' }}
            >
              EMAIL<br/>
              INSTAGRAM<br/>
              TWITTER
            </div>
          </MotionDiv>
        )}
      </AnimatePresence>

    </div>
  );
}
