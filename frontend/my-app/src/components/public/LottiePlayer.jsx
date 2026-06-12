/**
 * LottiePlayer — Wrapper around DotLottieReact with:
 *  - Auto-retry on load error (fixes occasional blank/blurry renders)
 *  - renderConfig.autoResize to handle canvas pixel-ratio issues
 *  - IntersectionObserver to re-trigger play when scrolled into view
 */
import { useState, useRef, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';

export default function LottiePlayer({ src, style, loop = true, autoplay = true, defer = false, ...props }) {
  const [retryKey, setRetryKey] = useState(0);
  const [shouldLoad, setShouldLoad] = useState(!defer);
  const dotLottieRef = useRef(null);
  const containerRef = useRef(null);

  // Auto-retry once on load error (handles network blips)
  const handleLoadError = useCallback(() => {
    setRetryKey((k) => (k < 3 ? k + 1 : k)); // max 3 retries
  }, []);

  useEffect(() => {
    if (defer) {
      const timer = setTimeout(() => setShouldLoad(true), 300);
      return () => clearTimeout(timer);
    }
  }, [defer]);

  // Store dotLottie instance
  const dotLottieRefCallback = useCallback((instance) => {
    dotLottieRef.current = instance;
  }, []);

  // Re-play when element scrolls back into view (fixes freeze after off-screen)
  useEffect(() => {
    if (!shouldLoad) return;
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const lottie = dotLottieRef.current;
        if (!lottie) return;
        if (entry.isIntersecting) {
          if (!lottie.isPlaying) lottie.play();
        } else if (lottie.isPlaying) {
          lottie.pause();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [retryKey, shouldLoad]);

  return (
    <div ref={containerRef} style={style}>
      {shouldLoad && (
        <DotLottieReact
          key={retryKey}
          src={src}
          loop={loop}
          autoplay={autoplay}
          dotLottieRefCallback={dotLottieRefCallback}
          onLoadError={handleLoadError}
          renderConfig={{ autoResize: true }}
          style={{ width: '100%', height: '100%' }}
          {...props}
        />
      )}
    </div>
  );
}

LottiePlayer.propTypes = {
  src: PropTypes.string.isRequired,
  style: PropTypes.object,
  loop: PropTypes.bool,
  autoplay: PropTypes.bool,
  defer: PropTypes.bool,
};
