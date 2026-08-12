/**
 * PageIntro — Outfit.hellohello.is inspired Cinematic Preloader
 * Stacked fashion photos flip dynamically in the center while counter counts 000 -> 100.
 */
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PropTypes from 'prop-types';
import { useTheme } from '../../store/ThemeContext';

import auagptImg from '../../image/auagpt.jpg';
import beyondImg from '../../image/beyond.jpg';
import img1 from '../../image/banner_augpt/651022589_18062918792666552_2196240954066106572_n (1).jpg';
import img2 from '../../image/banner_augpt/651022589_18062918792666552_2196240954066106572_n.jpg';
import img3 from '../../image/banner_augpt/651509833_18062918828666552_7589439647035797506_n.jpg';
import img4 from '../../image/banner_augpt/651643185_18062918816666552_8553930096181827038_n (1).jpg';
import img5 from '../../image/banner_augpt/651643185_18062918816666552_8553930096181827038_n.jpg';
import img6 from '../../image/banner_augpt/651882899_18062918837666552_5562731584776688198_n (1).jpg';
import img7 from '../../image/banner_augpt/651882899_18062918837666552_5562731584776688198_n.jpg';
import img8 from '../../image/banner_augpt/651958827_18062918780666552_6518334605241236139_n.jpg';
import img9 from '../../image/banner_augpt/652194528_18062918819666552_3942230211510794844_n.jpg';
import img10 from '../../image/banner_augpt/675427320_18068369870666552_3948416487094071123_n.jpg';

const MotionDiv = motion.div;
const MotionSpan = motion.span;

const STACK_IMAGES = [
  auagptImg,
  beyondImg,
  img1,
  img2,
  img3,
  img4,
  img5,
  img6,
  img7,
  img8,
  img9,
  img10,
];

const CARD_ROTATIONS = [-5, 4, -3, 6, -2, 5];

const CARD_BORDERS_DARK = [
  'border-brand-500/60',
  'border-white/60',
  'border-emerald-500/60',
  'border-amber-400/60',
  'border-rose-500/60'
];

const CARD_BORDERS_LIGHT = [
  'border-black/20',
  'border-brand-500/80',
  'border-neutral-300',
  'border-amber-500/80',
  'border-emerald-500/80'
];

export default function PageIntro({ onComplete = () => {} }) {
  const { themeMode } = useTheme();
  const isDark = themeMode === 'dark';

  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  // Lock body scroll while intro is visible
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  // Preload images for instant smooth rendering
  useEffect(() => {
    STACK_IMAGES.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // Counter animation 000 -> 100
  useEffect(() => {
    const startTime = performance.now();
    const duration = 1800; // 1.8s intro duration

    let frameId;
    const updateProgress = (now) => {
      const elapsed = now - startTime;
      const pct = Math.min(100, Math.floor((elapsed / duration) * 100));
      setProgress(pct);

      if (pct < 100) {
        frameId = requestAnimationFrame(updateProgress);
      } else {
        setTimeout(() => {
          setVisible(false);
        }, 300);
      }
    };

    frameId = requestAnimationFrame(updateProgress);
    return () => cancelAnimationFrame(frameId);
  }, []);

  const activeImgIndex = Math.floor((progress / 100) * STACK_IMAGES.length) % STACK_IMAGES.length;
  const formattedCount = String(progress).padStart(3, '0');

  const cardBorders = isDark ? CARD_BORDERS_DARK : CARD_BORDERS_LIGHT;

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {visible && (
        <MotionDiv
          key="outfit-page-intro"
          className={`fixed inset-0 z-[9999] flex flex-col justify-between p-6 sm:p-12 overflow-hidden select-none transition-colors duration-300 ${
            isDark ? 'bg-[#080B10] text-[#ede4dd]' : 'bg-[#F4F3EF] text-[#0D0D0D]'
          }`}
          initial={{ opacity: 1, scale: 1 }}
          exit={{ 
            opacity: 0, 
            scale: 1.05,
            filter: 'blur(10px)',
            transition: { duration: 0.6, ease: [0.76, 0, 0.24, 1] } 
          }}
        >
          {/* Top Bar */}
          <div className={`flex items-center justify-between text-xs font-mono tracking-widest uppercase z-10 ${
            isDark ? 'text-neutral-400' : 'text-neutral-600'
          }`}>
            <span className={`font-bold ${isDark ? 'text-neutral-300' : 'text-neutral-800'}`}>DEALWEAR PLATFORM</span>
            <span className={`font-extrabold text-sm sm:text-base tracking-widest ${
              isDark ? 'text-brand-400' : 'text-brand-600'
            }`}>{formattedCount}</span>
          </div>

          {/* Center Brand + Card Stack */}
          <div className="relative flex flex-col items-center justify-center my-auto z-10">
            <div className="flex items-center justify-center gap-2 sm:gap-4 lg:gap-8 whitespace-nowrap">
              {/* Left word: DEAL */}
              <MotionSpan 
                className={`font-black text-3xl sm:text-6xl lg:text-8xl xl:text-[9rem] tracking-tighter uppercase leading-none ${
                  isDark ? 'text-white drop-shadow-2xl' : 'text-[#0D0D0D] drop-shadow-sm'
                }`}
                initial={{ opacity: 0, x: -40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              >
                DEAL
              </MotionSpan>

              {/* Center Card Stack Flip */}
              <div className="relative w-20 h-28 sm:w-32 sm:h-44 lg:w-40 lg:h-56 flex items-center justify-center mx-1 sm:mx-3 shrink-0">
                {STACK_IMAGES.slice(0, 5).map((imgUrl, i) => {
                  const isTop = i === (activeImgIndex % 5);
                  const rot = CARD_ROTATIONS[i % CARD_ROTATIONS.length];
                  const border = cardBorders[i % cardBorders.length];
                  
                  return (
                    <MotionDiv
                      key={imgUrl}
                      className={`absolute inset-0 rounded-xl sm:rounded-2xl overflow-hidden border-2 ${border} shadow-xl ${
                        isDark ? 'bg-neutral-900' : 'bg-white'
                      }`}
                      style={{
                        rotate: `${rot}deg`,
                        zIndex: isTop ? 30 : 10 - i,
                      }}
                      animate={{
                        scale: isTop ? 1.06 : 0.94 - i * 0.02,
                        y: isTop ? -4 : i * 2,
                      }}
                      transition={{ duration: 0.12 }}
                    >
                      <img 
                        src={imgUrl} 
                        alt="Dealwear fashion stack" 
                        className="w-full h-full object-cover"
                      />
                    </MotionDiv>
                  );
                })}
              </div>

              {/* Right word: WEAR */}
              <MotionSpan 
                className={`font-black text-3xl sm:text-6xl lg:text-8xl xl:text-[9rem] tracking-tighter uppercase leading-none ${
                  isDark ? 'text-white drop-shadow-2xl' : 'text-[#0D0D0D] drop-shadow-sm'
                }`}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              >
                WEAR
              </MotionSpan>
            </div>

            {/* Bottom Tagline */}
            <MotionDiv 
              className={`mt-6 sm:mt-10 flex items-center gap-3 sm:gap-6 text-[10px] sm:text-xs font-bold tracking-[0.4em] uppercase ${
                isDark ? 'text-brand-400' : 'text-brand-600'
              }`}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
            >
              <span className={`h-px w-6 sm:w-12 ${isDark ? 'bg-brand-500/40' : 'bg-brand-600/40'}`}></span>
              <span>DEALS TỐT NHẤT</span>
              <span className={`h-px w-6 sm:w-12 ${isDark ? 'bg-brand-500/40' : 'bg-brand-600/40'}`}></span>
            </MotionDiv>
          </div>

          {/* Bottom Bar */}
          <div className="flex items-center justify-between text-[10px] sm:text-xs font-mono text-neutral-500 uppercase tracking-widest z-10">
            <span>BEYONDEARCH®</span>
            <span>EST. 2026</span>
          </div>
        </MotionDiv>
      )}
    </AnimatePresence>
  );
}

PageIntro.propTypes = {
  onComplete: PropTypes.func,
};




PageIntro.propTypes = {
  onComplete: PropTypes.func,
};


