/**
 * AllbirdsSplitHero — Full-bleed hero slideshow, ported from Allbirds.com source.
 * - Fade transition between slides (4 s autoplay)
 * - Content: bottom-right on desktop, bottom-left on mobile
 * - Scrollbar progress bar + pause/play circle button
 * - Rounded card with 10px margin (matches Allbirds m-2.5 rounded)
 */
'use no memo';
import { useState, useEffect, useRef, useReducer } from 'react';
import { Link } from 'react-router-dom';

/* ─── Slides config ─────────────────────────────────────────── */
const SLIDES = [
  {
    desktopSrc:
      'https://mir-s3-cdn-cf.behance.net/project_modules/max_3840_webp/529c48198056703.670f7cb1b75bb.jpg',
    mobileSrc:
      'https://mir-s3-cdn-cf.behance.net/project_modules/max_3840_webp/529c48198056703.670f7cb1b75bb.jpg',
    objectFit: 'contain',
    objectPosition: 'center 48px',
    bgColor: '#e8e8e6',
    headline: '',
    ctaLeft:  { label: 'Mua Nam', to: '/products?category=Thời+trang' },
    ctaRight: { label: 'Mua Nữ', to: '/products' },
  },
  {
    desktopSrc:
      'https://mir-s3-cdn-cf.behance.net/project_modules/max_3840_webp/319edf198056703.68bff1ba29c6f.jpg',
    mobileSrc:
      'https://mir-s3-cdn-cf.behance.net/project_modules/max_3840_webp/319edf198056703.68bff1ba29c6f.jpg',
    objectFit: 'contain',
    objectPosition: 'center 48px',
    bgColor: '#e8e8e6',
    headline: '',
    ctaLeft:  { label: 'Mua Nam', to: '/products?category=Thời+trang' },
    ctaRight: { label: 'Mua Nữ', to: '/products' },
  },
  {
    desktopSrc:
      'https://mir-s3-cdn-cf.behance.net/project_modules/max_3840_webp/94c1be246766899.69cbc7393befa.jpg',
    mobileSrc:
      'https://mir-s3-cdn-cf.behance.net/project_modules/max_3840_webp/94c1be246766899.69cbc7393befa.jpg',
    objectFit: 'cover',
    objectPosition: 'center center',
    bgColor: '#000000',
    headline: '',
    ctaLeft:  { label: 'Mua Nam', to: '/products?category=Thời+trang' },
    ctaRight: { label: 'Mua Nữ', to: '/products' },
  },
  {
    desktopSrc:
      'https://res.bigseller.pro/album/59/20260303065518-c87fbbb154665c4616cb3f050a5e5e0c.jpg',
    mobileSrc:
      'https://res.bigseller.pro/album/59/20260303065518-c87fbbb154665c4616cb3f050a5e5e0c.jpg',
    objectFit: 'cover',
    objectPosition: 'center center',
    bgColor: '#9d80e0',
    headline: '',
    ctaLeft:  { label: 'Mua Nam', to: '/products?category=Thời+trang' },
    ctaRight: { label: 'Mua Nữ', to: '/products' },
  },
];

const AUTOPLAY_DELAY = 15000;

/* ─── Pause icon ─────────────────────────────────────────────── */
function PauseIcon() {
  return (
    <svg className="size-full" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path strokeWidth="1.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"
        d="M14.25 9v6m-4.5 0V9M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
    </svg>
  );
}

/* ─── Play icon ──────────────────────────────────────────────── */
function PlayIcon() {
  return (
    <svg className="size-full" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path strokeWidth="1.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"
        d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      <path strokeWidth="1.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"
        d="M15.91 11.672a.375.375 0 0 1 0 .656l-5.603 3.113a.375.375 0 0 1-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112Z" />
    </svg>
  );
}

const initialHeroState = { active: 0, progress: 0 };
function heroReducer(state, action) {
  switch (action.type) {
    case 'GO_TO':
      return { active: action.payload, progress: 0 };
    case 'NEXT':
      return { active: (state.active + 1) % action.payload, progress: 0 };
    case 'TICK':
      return { ...state, progress: action.payload };
    default:
      return state;
  }
}

const getNow = () => globalThis.performance.now();

export default function AllbirdsSplitHero() {
  const [state, dispatch] = useReducer(heroReducer, initialHeroState);
  const { active, progress } = state;
  const [paused, setPaused] = useState(false);
  const intervalRef  = useRef(null);
  const progressRef  = useRef(null);
  const startTimeRef = useRef(null);

  /* ── Autoplay timer ── */
  useEffect(() => {
    if (paused) {
      clearInterval(intervalRef.current);
      cancelAnimationFrame(progressRef.current);
      return;
    }
    startTimeRef.current = getNow();

    const next = () => {
      startTimeRef.current = getNow();
      dispatch({ type: 'NEXT', payload: SLIDES.length });
    };

    intervalRef.current = setInterval(next, AUTOPLAY_DELAY);

    const tick = (now) => {
      const elapsed = now - (startTimeRef.current ?? now);
      dispatch({ type: 'TICK', payload: Math.min((elapsed / AUTOPLAY_DELAY) * 100, 100) });
      progressRef.current = requestAnimationFrame(tick);
    };
    progressRef.current = requestAnimationFrame(tick);

    return () => {
      clearInterval(intervalRef.current);
      cancelAnimationFrame(progressRef.current);
    };
  }, [paused]);

  const getProgressBarWidth = (i) => {
    if (i < active) return '100%';
    if (i === active) return `${progress}%`;
    return '0%';
  };

  return (
    <section
      className="relative mx-2.5 overflow-hidden rounded text-white h-[55vh] min-h-[380px] md:h-[calc(100vh-128px)] md:min-h-[420px]"
      style={{ maxHeight: '900px' }}
    >
      {/* ── Slides ── */}
      <ul className="relative size-full list-none m-0 p-0">
        {SLIDES.map((slide, i) => (
          <li
            key={slide.desktopSrc}
            className="absolute inset-0 transition-opacity duration-700 flex items-center justify-center"
            style={{
              opacity: i === active ? 1 : 0,
              zIndex: i === active ? 1 : 0,
              backgroundColor: slide.bgColor || 'transparent',
            }}
            aria-hidden={i !== active}
          >
            {/* Desktop image */}
            <img
              fetchPriority={i === 0 ? 'high' : 'auto'}
              alt=""
              className="hidden md:block w-full h-full"
              style={{
                objectFit: slide.objectFit || 'cover',
                objectPosition: slide.objectPosition || 'center center',
              }}
              loading={i === 0 ? 'eager' : 'lazy'}
              src={slide.desktopSrc}
            />
            {/* Mobile image */}
            <img
              fetchPriority={i === 0 ? 'high' : 'auto'}
              alt=""
              className="block md:hidden w-full h-full"
              style={{
                objectFit: slide.objectFit || 'cover',
                objectPosition: slide.objectPosition || 'center center',
              }}
              loading={i === 0 ? 'eager' : 'lazy'}
              src={slide.mobileSrc}
            />

            {/* ── Slide content overlay ── */}
            <div
              className="pointer-events-none absolute inset-0 flex size-full flex-col p-8 pb-16 md:p-20
                         justify-end items-start text-left
                         md:items-end md:text-right"
              style={{ paddingTop: '5rem' }}
            >
              {/* Headline */}
              {slide.headline && (
                <h2
                  className="relative z-10 mb-6 font-black uppercase leading-tight tracking-wide drop-shadow-lg"
                  style={{ fontSize: 'clamp(1.5rem, 3vw, 2.5rem)', whiteSpace: 'pre-line' }}
                >
                  {slide.headline}
                </h2>
              )}

              {/* CTA buttons */}
              <div className="pointer-events-auto relative z-10 grid grid-cols-2 gap-2">
                <Link
                  to={slide.ctaLeft.to}
                  className="flex items-center justify-center px-5 py-2.5 rounded-full border border-white bg-white/10 backdrop-blur-sm
                             text-white text-[11px] font-black uppercase tracking-[0.15em]
                             hover:bg-white hover:text-gray-900 dark:hover:text-white transition duration-200 whitespace-nowrap"
                >
                  {slide.ctaLeft.label}
                </Link>
                <Link
                  to={slide.ctaRight.to}
                  className="flex items-center justify-center px-5 py-2.5 rounded-full border border-white bg-white/10 backdrop-blur-sm
                             text-white text-[11px] font-black uppercase tracking-[0.15em]
                             hover:bg-white hover:text-gray-900 dark:hover:text-white transition duration-200 whitespace-nowrap"
                >
                  {slide.ctaRight.label}
                </Link>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {/* ── Controls bar (bottom) ── */}
      <div
        className="absolute bottom-4 md:bottom-5 left-0 right-0 z-10 flex items-center justify-between gap-5 px-5"
      >
        {/* Scrollbar / progress track */}
        <div className="flex flex-1 h-[3px] gap-2 items-center">
          {SLIDES.map((slide, i) => (
            <button type="button"
              key={`nav-${slide.desktopSrc}`}
              onClick={() => {
                dispatch({ type: 'GO_TO', payload: i });
                startTimeRef.current = getNow();
              }}
              aria-label={`Chuyển slide ${i + 1}`}
              className="relative flex-1 h-[3px] rounded-full bg-white/30 overflow-hidden cursor-pointer"
            >
              {/* Fill bar */}
              <span
                className="absolute left-0 top-0 h-full rounded-full bg-white dark:bg-surface-900 transition-none"
                style={{
                  width: getProgressBarWidth(i),
                  transition: i === active ? 'none' : 'width 0.3s ease',
                }}
              />
            </button>
          ))}
        </div>

        {/* Pause / Play button */}
        <button type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? 'Phát' : 'Tạm dừng'}
          className="w-8 h-8 shrink-0 text-white hover:text-white/70 transition-colors"
        >
          {paused ? <PlayIcon /> : <PauseIcon />}
        </button>
      </div>
    </section>
  );
}
