/**
 * BuyTransitionOverlay — Fullscreen Lottie animation overlay
 * shown when user clicks "Mua ngay", then opens affiliate link.
 */
import { useEffect } from 'react';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import PropTypes from 'prop-types';

export default function BuyTransitionOverlay({ onDone }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDone?.();
    }, 4000);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        animation: 'overlayFadeIn 0.2s ease-out forwards',
      }}
    >
      <style>{`
        @keyframes overlayFadeIn {
          from { opacity: 0; transform: scale(1.02); }
          to   { opacity: 1; transform: scale(1); }
        }
        @keyframes dotPulse {
          0%, 80%, 100% { opacity: 0.3; transform: scale(0.8); }
          40%            { opacity: 1;   transform: scale(1); }
        }
      `}</style>

      {/* Lottie animation */}
      <DotLottieReact
        src="https://lottie.host/98e829ca-3d40-4b44-a5cf-18d9c901a44d/u87o7uBu5v.lottie"
        loop
        autoplay
        style={{ width: 320, height: 320 }}
      />

      {/* Loading text */}
      <p style={{
        marginTop: '8px',
        fontSize: '12px',
        fontWeight: 700,
        letterSpacing: '0.2em',
        textTransform: 'uppercase',
        color: '#9ca3af',
      }}>
        Đang kết nối đối tác
      </p>

      {/* Animated dots */}
      <div style={{ display: 'flex', gap: '6px', marginTop: '12px' }}>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              backgroundColor: '#6366f1',
              display: 'block',
              animation: `dotPulse 1.2s ease-in-out ${i * 0.2}s infinite`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

BuyTransitionOverlay.propTypes = {
  onDone: PropTypes.func,
};

