/**
 * PageIntro — Cinematic reveal animation (Aristide Benoist style)
 * Hai tấm panel đen tách đôi từ giữa màn hình, hiện chữ DEALWEAR rồi biến mất.
 */
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import PropTypes from 'prop-types';

// Named aliases — satisfies ESLint no-unused-vars & SonarLint S6770 PascalCase rule
const MotionDiv = motion.div;
const MotionSpan = motion.span;

const PANEL_EASE = [0.76, 0, 0.24, 1];

export default function PageIntro({ onComplete }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    // Hiển thị logo → sau 1.8s bắt đầu mở ra
    const t = setTimeout(() => setVisible(false), 1800);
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
            className="absolute top-0 left-0 right-0"
            style={{ height: '50%', background: '#0a0a0c' }}
            variants={{
              visible: { y: 0 },
              exit: {
                y: '-101%',
                transition: { duration: 1.2, ease: PANEL_EASE, delay: 0 },
              },
            }}
          />

          {/* ── Bottom panel ── */}
          <MotionDiv
            className="absolute bottom-0 left-0 right-0"
            style={{ height: '50%', background: '#0a0a0c' }}
            variants={{
              visible: { y: 0 },
              exit: {
                y: '101%',
                transition: { duration: 1.2, ease: PANEL_EASE, delay: 0 },
              },
            }}
          />

          {/* ── Horizontal seam line ── */}
          <MotionDiv
            className="absolute left-0 right-0"
            style={{ top: '50%', height: '1px', background: 'rgba(255,255,255,0.08)' }}
            variants={{
              visible: { scaleX: 1 },
              exit: { scaleX: 0, transition: { duration: 0.3 } },
            }}
          />

          {/* ── Logo + progress dots ── */}
          <MotionDiv
            className="absolute inset-0 flex flex-col items-center justify-center gap-6 select-none"
            variants={{
              visible: { opacity: 1 },
              exit: { opacity: 0, transition: { duration: 0.25 } },
            }}
          >
            {/* Brand name */}
            <MotionSpan
              className="font-black tracking-[0.5em] text-[clamp(2rem,6vw,4.5rem)] leading-none"
              style={{
                fontFamily: "'Impact','Arial Black',sans-serif",
                color: 'var(--color-brand-400)',
              }}
              variants={{
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] },
                },
              }}
              initial={{ opacity: 0, y: 32 }}
            >
              DEALWEAR
            </MotionSpan>

            {/* Tagline */}
            <MotionSpan
              className="text-[10px] font-bold tracking-[0.4em] uppercase"
              style={{ color: 'var(--color-brand-600)' }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.9 }}
            >
              Deals tốt nhất
            </MotionSpan>

            {/* Animated dots */}
            <MotionDiv
              className="flex items-center gap-2 mt-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.1, duration: 0.4 }}
            >
              {[0, 1, 2].map((i) => (
                <MotionSpan
                  key={i}
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: 'var(--color-brand-500)' }}
                  animate={{ opacity: [0.2, 1, 0.2] }}
                  transition={{
                    duration: 1,
                    repeat: Infinity,
                    delay: i * 0.22,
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

PageIntro.defaultProps = {
  onComplete: () => {},
};
