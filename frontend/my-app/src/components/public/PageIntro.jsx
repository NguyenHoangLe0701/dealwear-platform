/**
 * PageIntro — Cinematic reveal animation (Aristide Benoist style)
 * Hai tấm panel đen tách đôi từ giữa màn hình, hiện chữ DEALWEAR rồi biến mất mượt mà.
 */
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PropTypes from 'prop-types';

const MotionDiv = motion.div;
const MotionSpan = motion.span;

const PANEL_EASE = [0.76, 0, 0.24, 1];

export default function PageIntro({ onComplete = () => {} }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    // Hiển thị logo → sau 1.2s tự động tách 2 panel mở ra
    const t = setTimeout(() => setVisible(false), 1200);
    return () => clearTimeout(t);
  }, []);

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {visible && (
        <MotionDiv
          key="page-intro"
          className="fixed inset-0 z-[9999] pointer-events-none overflow-hidden"
          initial="visible"
          animate="visible"
          exit="exit"
        >
          {/* ── Top panel ── */}
          <MotionDiv
            className="absolute top-0 left-0 right-0 bg-[#080B10]"
            style={{ height: '50%' }}
            variants={{
              visible: { y: 0 },
              exit: {
                y: '-101%',
                transition: { duration: 0.9, ease: PANEL_EASE, delay: 0.1 },
              },
            }}
          />

          {/* ── Bottom panel ── */}
          <MotionDiv
            className="absolute bottom-0 left-0 right-0 bg-[#080B10]"
            style={{ height: '50%' }}
            variants={{
              visible: { y: 0 },
              exit: {
                y: '101%',
                transition: { duration: 0.9, ease: PANEL_EASE, delay: 0.1 },
              },
            }}
          />

          {/* ── Horizontal seam line ── */}
          <MotionDiv
            className="absolute left-0 right-0 bg-brand-500/30"
            style={{ top: '50%', height: '1px' }}
            variants={{
              visible: { scaleX: 1, opacity: 1 },
              exit: { scaleX: 0, opacity: 0, transition: { duration: 0.25 } },
            }}
          />

          {/* ── Logo + progress dots ── */}
          <MotionDiv
            className="absolute inset-0 flex flex-col items-center justify-center gap-4 select-none z-10"
            variants={{
              visible: { opacity: 1 },
              exit: { opacity: 0, transition: { duration: 0.2 } },
            }}
          >
            {/* Brand name */}
            <MotionSpan
              className="font-black tracking-[0.35em] sm:tracking-[0.5em] text-3xl sm:text-5xl lg:text-6xl uppercase text-[#5865F2] drop-shadow-[0_0_30px_rgba(88,101,242,0.4)]"
              initial={{ opacity: 0, scale: 0.92, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            >
              DEALWEAR
            </MotionSpan>

            {/* Tagline */}
            <MotionSpan
              className="text-[11px] sm:text-xs font-bold tracking-[0.35em] uppercase text-[#5865F2]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.3 }}
            >
              DEALS TỐT NHẤT
            </MotionSpan>

            {/* Animated dots */}
            <MotionDiv
              className="flex items-center gap-2 mt-1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.3 }}
            >
              {[0, 1, 2].map((i) => (
                <MotionSpan
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-[#5865F2]"
                  animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
                  transition={{
                    duration: 0.9,
                    repeat: Infinity,
                    delay: i * 0.2,
                    ease: 'easeInOut',
                  }}
                />
              ))}
            </MotionDiv>
          </MotionDiv>
        </MotionDiv>
      )}
    </AnimatePresence>
  );
}

PageIntro.propTypes = {
  onComplete: PropTypes.func,
};


