import React, { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { m, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { useTheme } from '../../store/ThemeContext';

import auagptImg from '../../image/auagpt.jpg';
import beyondImg from '../../image/beyond.jpg';

// Named motion aliases — satisfies both ESLint no-unused-vars & SonarLint S6770 PascalCase rule
const MotionDiv = m.div;
const MotionButton = m.button;
const MotionImg = m.img;
const MotionH1 = m.h1;

const FASHION_BRANDS = [
  { id: 1, title: 'AU AGPT', type: 'DESIGN STUDIO', role: 'CREATIVE', date: 'EST 2026', image: auagptImg, desc: 'A BOLD CREATIVE STUDIO REBORN FOR THE DIGITAL AGE.', isPartner: true },
  { id: 2, title: 'BEYOND THE ARCH', type: 'LUXURY', role: 'FASHION', date: 'EST 2026', image: beyondImg, desc: 'ELEVATED STREETWEAR THAT PUSHES THE BOUNDARIES OF FASHION.', isPartner: true },
  { id: 3, title: 'COMING SOON', type: 'NEXT SHOP', role: 'UPCOMING', date: '---', isComingSoon: true },
  { id: 4, title: 'COMING SOON', type: 'NEXT SHOP', role: 'UPCOMING', date: '---', isComingSoon: true },
  { id: 5, title: 'COMING SOON', type: 'NEXT SHOP', role: 'UPCOMING', date: '---', isComingSoon: true },
  { id: 6, title: 'COMING SOON', type: 'NEXT SHOP', role: 'UPCOMING', date: '---', isComingSoon: true }
];

export default function AristideGallery() {
  const { themeMode } = useTheme();
  const isDark = themeMode === 'dark';
  // Only brands with real images can be opened in detail view
  const PARTNER_BRANDS = FASHION_BRANDS.filter((b) => b.isPartner);
  const [activeIndex, setActiveIndex] = useState(null);
  const isDetailView = activeIndex !== null;

  // activeIndex now refers to PARTNER_BRANDS index (0, 1, ...)
  const handleNext = (e) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev === PARTNER_BRANDS.length - 1 ? 0 : prev + 1));
  };

  const handlePrev = (e) => {
    e.stopPropagation();
    setActiveIndex((prev) => (prev === 0 ? PARTNER_BRANDS.length - 1 : prev - 1));
  };

  const currentProject = isDetailView ? PARTNER_BRANDS[activeIndex] : null;

  // Scroll-to-exit: lăn chuột xuống → thoát detail → thoát gallery (Aristide style)
  const containerRef = useRef(null);
  const isThrottled = useRef(false);

  const handleScrollExit = (e) => {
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
  };

  const handleScrollExitRef = useRef(handleScrollExit);
  useEffect(() => {
    handleScrollExitRef.current = handleScrollExit;
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const listener = (e) => handleScrollExitRef.current(e);
    el.addEventListener('wheel', listener, { passive: true });
    return () => el.removeEventListener('wheel', listener);
  }, []);

  return (
    <div 
      ref={containerRef} 
      className="relative w-full flex-1 transition-colors duration-300 overflow-hidden font-sans"
      style={{
        background: isDark ? '#0a0a0c' : '#ededeb',
        color: isDark ? '#ffffff' : '#0d0d0d'
      }}
    >
      {/* Header - hidden on mobile (app navbar is enough), visible on desktop */}
      <header className="hidden md:flex absolute top-0 left-0 right-0 px-8 py-8 justify-center items-center z-50 pointer-events-none">
        {isDetailView && (
          <div className="flex items-center gap-4 text-xs tracking-widest text-gray-400">
            <span className="opacity-50">||||||||||</span>
            <span>{(activeIndex + 1).toString().padStart(2, '0')} / {FASHION_BRANDS.length.toString().padStart(2, '0')}</span>
            <span className="opacity-50">||||||||||</span>
          </div>
        )}
      </header>

      {/* Grid View — Desktop: accordion strips | Mobile: snap carousel */}
      <AnimatePresence>
        {!isDetailView && (
          <GalleryGridView
            brands={FASHION_BRANDS}
            setActiveIndex={(globalIdx) => {
              // Map global brand index to partner brand index
              const partnerIdx = PARTNER_BRANDS.findIndex((b) => b.id === FASHION_BRANDS[globalIdx].id);
              if (partnerIdx !== -1) setActiveIndex(partnerIdx);
            }}
            isDark={isDark}
          />
        )}
      </AnimatePresence>

      {/* Detail View */}
      <AnimatePresence>
        {isDetailView && (
          <GalleryDetailView
            brands={PARTNER_BRANDS}
            activeIndex={activeIndex}
            currentProject={currentProject}
            handlePrev={handlePrev}
            handleNext={handleNext}
            isDark={isDark}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function GalleryGridView({ brands, setActiveIndex, isDark }) {
  return (
    <MotionDiv
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
      className="absolute inset-0 z-10"
    >
      {/* ── DESKTOP: accordion strips ── */}
      <div className="hidden md:flex absolute inset-0 items-center justify-center mt-4">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-2 h-[45vh] max-h-[350px] min-h-[200px]">
          {brands.map((project, index) => (
            <MotionButton
              key={project.id}
              layoutId={`image-container-${project.id}`}
              onClick={() => !project.isComingSoon && setActiveIndex(index)}
              onKeyDown={(e) => { if (!project.isComingSoon && (e.key === 'Enter' || e.key === ' ')) setActiveIndex(index); }}
              className={`relative h-full transition-[flex] duration-500 ease-[cubic-bezier(0.25,0.1,0.25,1)] group overflow-hidden border-none p-0 ${isDark ? 'bg-[#111]' : 'bg-[#d6d4d0]'} ${project.isComingSoon ? 'cursor-default' : 'cursor-pointer'} ${project.isPartner ? 'flex-[1.8] hover:flex-[2.2]' : 'flex-[1] hover:flex-[1.5]'}`}
              style={isDark ? {} : { boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.08)' }}
            >
              {project.isComingSoon ? (
                <div className={`absolute inset-0 flex items-center justify-center border-x transition-colors duration-300 ${isDark ? 'bg-[#0d0d0f] border-[#1a1a1c]' : 'bg-[#cac8c4] border-[#b5b3af]'}`}>
                   <div className="flex flex-col items-center gap-4 opacity-50 group-hover:opacity-90 transition-opacity">
                     <span className={`text-[9px] font-black uppercase tracking-[0.4em] rotate-90 whitespace-nowrap ${isDark ? 'text-white' : 'text-[#1a1a1a]'}`}>COMING SOON</span>
                     <div className={`h-12 w-px ${isDark ? 'bg-white/20' : 'bg-black/30'}`} />
                   </div>
                </div>
              ) : (
                <MotionImg
                  layoutId={`image-${project.id}`}
                  src={project.image}
                  alt={project.title}
                  className={`absolute inset-0 w-full h-full object-cover transition duration-500 ${project.isPartner ? 'opacity-100' : 'opacity-60 group-hover:opacity-100'}`}
                  style={{ 
                    filter: project.isPartner ? 'grayscale(0%)' : 'grayscale(100%)', 
                    transition: 'filter 0.5s ease, opacity 0.5s ease' 
                  }}
                  onMouseEnter={(e) => {
                    if (!project.isPartner) e.currentTarget.style.filter = 'grayscale(0%)';
                  }}
                  onMouseLeave={(e) => {
                    if (!project.isPartner) e.currentTarget.style.filter = 'grayscale(100%)';
                  }}
                />
              )}
            </MotionButton>
          ))}
        </div>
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
            style={{ color: isDark ? '#ffffff' : '#111111' }}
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
          {brands.map((project, index) => (
            <button
              key={project.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              className="snap-center shrink-0 relative border-none p-0 bg-transparent cursor-pointer outline-none"
              style={{ width: '62vw', height: '70vw', maxWidth: '260px', maxHeight: '290px' }}
            >
              {/* Image */}
              <img loading="lazy"
                src={project.image}
                alt={project.title}
                className="absolute inset-0 w-full h-full object-cover"
                style={{ 
                  filter: project.isPartner ? 'grayscale(0%)' : 'grayscale(80%)', 
                  opacity: project.isPartner ? 1 : 0.7,
                  transition: 'filter 0.4s ease, opacity 0.4s ease' 
                }}
              />
              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />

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
                <p className="text-gray-500 dark:text-surface-400 text-[9px] tracking-widest mt-1">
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
          {brands.map((project) => (
            <div
              key={project.id}
              className="rounded-full transition duration-300"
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
  );
}

function GalleryDetailView({ brands, activeIndex, currentProject, handlePrev, handleNext, isDark }) {
  const metaMuted = isDark ? 'rgba(156,163,175,1)' : 'rgba(80,80,80,1)';
  const metaBright = isDark ? '#ffffff' : '#0d0d0d';
  const bottomGradient = isDark
    ? 'linear-gradient(to top, #0a0a0c 0%, transparent 100%)'
    : 'linear-gradient(to top, rgba(237,237,235,0.98) 0%, rgba(237,237,235,0) 100%)';

  return (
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
          className={`text-[12vw] md:text-[15vw] font-black tracking-[0.2em] whitespace-nowrap drop-shadow-2xl ${isDark ? 'text-white opacity-90' : 'text-black opacity-[0.07]'}`}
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
          <img loading="lazy" 
            src={brands[activeIndex === 0 ? brands.length - 1 : activeIndex - 1].image} 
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
          <img loading="lazy" 
            src={brands[activeIndex === brands.length - 1 ? 0 : activeIndex + 1].image} 
            alt="Next" 
            className="w-full h-full object-cover"
          />
        </button>

        {/* Mobile Navigation Controls */}
        <button type="button" aria-label="Ảnh trước" onClick={handlePrev} className={`absolute left-4 md:hidden p-2 rounded-full z-20 border-none ${isDark ? 'bg-black/50 text-white' : 'bg-black/10 text-black'}`}>
          <ChevronLeft size={24} />
        </button>
        <button type="button" aria-label="Ảnh tiếp theo" onClick={handleNext} className={`absolute right-4 md:hidden p-2 rounded-full z-20 border-none ${isDark ? 'bg-black/50 text-white' : 'bg-black/10 text-black'}`}>
          <ChevronRight size={24} />
        </button>
      </div>

      {/* Bottom Info Bar */}
      <MotionDiv
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.6 }}
        className="absolute bottom-0 left-0 right-0 p-4 md:p-8 flex flex-col md:flex-row justify-between items-end md:items-start text-[10px] md:text-xs tracking-widest gap-4 z-20 pt-12"
        style={{ background: bottomGradient, color: metaMuted }}
      >
        <div className="hidden md:block w-1/4 leading-relaxed">
          THƯƠNG HIỆU NỔI BẬT <br />
          ƯU ĐÃI ĐỘC QUYỀN
        </div>

        <div className="w-full md:w-1/4 flex gap-4">
          <div className="flex flex-col gap-1" style={{ color: metaMuted }}>
            <span>A</span>
            <span>B</span>
            <span>C</span>
          </div>
          <div className="flex flex-col gap-1" style={{ color: metaMuted }}>
            <span>NGÀY</span>
            <span>LOẠI</span>
            <span>PHÂN KHÚC</span>
          </div>
          <div className="flex flex-col gap-1" style={{ color: metaBright }}>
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

        <div className="hidden md:flex w-1/4 leading-relaxed pl-10" style={{ color: metaMuted }}>
          {currentProject.desc}
        </div>

        <div className="w-full md:w-auto flex justify-center md:flex-col md:justify-between md:text-right gap-4 md:gap-1" style={{ color: metaBright }}>
          <a href="/explore" className="hover:opacity-60 transition-opacity">KHÁM PHÁ</a>
          <a href="/shop" className="hover:opacity-60 transition-opacity">MUA NGAY</a>
          <a href="/products" className="hover:opacity-60 transition-opacity">SẢN PHẨM</a>
        </div>
      </MotionDiv>
    </MotionDiv>
  );
}

const BrandPropType = PropTypes.shape({
  id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  title: PropTypes.string.isRequired,
  image: PropTypes.string.isRequired,
  isComingSoon: PropTypes.bool,
  isPartner: PropTypes.bool,
  date: PropTypes.string,
  type: PropTypes.string,
  role: PropTypes.string,
  desc: PropTypes.string,
});

GalleryGridView.propTypes = {
  brands: PropTypes.arrayOf(BrandPropType).isRequired,
  setActiveIndex: PropTypes.func.isRequired,
  isDark: PropTypes.bool.isRequired,
};

GalleryDetailView.propTypes = {
  brands: PropTypes.arrayOf(BrandPropType).isRequired,
  activeIndex: PropTypes.number.isRequired,
  currentProject: BrandPropType.isRequired,
  handlePrev: PropTypes.func.isRequired,
  handleNext: PropTypes.func.isRequired,
  isDark: PropTypes.bool.isRequired,
};
