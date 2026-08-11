import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import gsap from 'gsap';
import './ShopsHero.css';
import ContactOverlay from './ContactOverlay';
import NomiRibbon from './NomiRibbon';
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

// Helper for secure random values to satisfy SonarQube
const getSafeRandom = () => {
  const array = new Uint32Array(1);
  globalThis.crypto.getRandomValues(array);
  return array[0] / (0xffffffff + 1);
};

const cities = [
  { name: "Paris, Pháp", timezone: "Europe/Paris" },
  { name: "Hà Nội, Việt Nam", timezone: "Asia/Ho_Chi_Minh" },
  { name: "Barcelona, Tây Ban Nha", timezone: "Europe/Madrid" },
  { name: "TP. Hồ Chí Minh, Việt Nam", timezone: "Asia/Ho_Chi_Minh" }
];

const heroImages = [
  img1,
  img2,
  img3,
  img4,
  img5,
  img6,
  img7,
  img8,
  img9,
  img10
];

const ShopsHero = () => {
  const heroComponentRef = useRef(null);
  const logoRef = useRef(null);
  const alternateRef = useRef(null);
  const movingVisualRef = useRef(null);
  const cityContainerRef = useRef(null);
  const [currentCityIndex, setCurrentCityIndex] = useState(0);
  const [currentTime, setCurrentTime] = useState("");
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isAlternateMode, setIsAlternateMode] = useState(false);

  const toggleMode = () => {
    const tl = gsap.timeline();
    
    // Fade out current
    tl.to([logoRef.current, alternateRef.current], {
      opacity: 0,
      y: isAlternateMode ? 20 : -20,
      duration: 0.4,
      ease: 'power2.in',
      onComplete: () => setIsAlternateMode(!isAlternateMode)
    });
    
    // Fade in new
    tl.fromTo([logoRef.current, alternateRef.current], 
      { opacity: 0, y: isAlternateMode ? -20 : 20 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }
    );
  };

  useEffect(() => {
    const handleRotationComplete = () => {
      setCurrentCityIndex((prev) => (prev + 1) % cities.length);
      if (!cityContainerRef.current) return;
      gsap.fromTo(cityContainerRef.current, 
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.5 }
      );
    };

    const rotateCity = () => {
      if (!cityContainerRef.current) return;
      gsap.to(cityContainerRef.current, {
        opacity: 0,
        y: -10,
        duration: 0.5,
        onComplete: handleRotationComplete
      });
    };

    const updateTime = () => {
      const city = cities[currentCityIndex];
      const now = new Date();
      const timeString = now.toLocaleTimeString('vi-VN', {
        timeZone: city.timezone,
        hour12: true,
        hour: 'numeric',
        minute: '2-digit'
      });
      setCurrentTime(timeString);
    };

    updateTime();
    const timeInterval = setInterval(updateTime, 1000);
    const cityInterval = setInterval(rotateCity, 4000);

    return () => {
      clearInterval(timeInterval);
      clearInterval(cityInterval);
    };
  }, [currentCityIndex]);

  // eslint-disable-next-line react-doctor/effect-needs-cleanup
  useEffect(() => {
    let logoAnim;
    if (logoRef.current) {
      logoAnim = gsap.fromTo(logoRef.current,
        { y: 60, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.5, ease: 'power4.out', delay: 0.3 }
      );
    }

    const root = heroComponentRef.current;
    
    let isUnmounted = false;
    let autoPlayTimeout;
    let handlePointerMove = () => {};
    let xTo, yTo, rotationYTo, rotationXTo, opacityTo;

    if (root) {
      let incr = 0;
    let oldIncrX = 0;
    let oldIncrY = 0;
    let indexImg = 0;

    const createMedia = (x, y, deltaX, deltaY, isAutoPlay = false) => {
      const isMobile = globalThis.innerWidth <= 768;
      // Fixed width relative to viewport keeps aspect ratio perfect and prevents bloating
      const imgWidth = isMobile ? '65vw' : '20vw';

      const image = document.createElement('img');
      image.setAttribute('src', heroImages[indexImg]);
      root.appendChild(image);
      indexImg = (indexImg + 1) % heroImages.length;

      Object.assign(image.style, {
        position: 'absolute',
        left: '0px',
        top: '0px',
        maxWidth: imgWidth,
        maxHeight: isMobile ? '40vh' : '30vh',
        width: 'auto',
        height: 'auto',
        objectFit: 'contain',
        pointerEvents: 'none',
        zIndex: '15',
        borderRadius: '0.75rem',
        boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
      });

      const tl = gsap.timeline({
        onComplete: () => {
          image.remove();
          tl.kill();
        },
      });

      if (isAutoPlay) {
        // Professional, smooth floating animation for mobile autoplay
        tl.fromTo(image, {
          x,
          y,
          xPercent: -50,
          yPercent: -50,
          scale: 0.8,
          opacity: 0,
          rotation: (getSafeRandom() - 0.5) * 30,
        }, {
          scale: 1,
          opacity: 1,
          ease: 'power3.out',
          duration: 0.8,
        });

        // Slow, graceful floating drift
        tl.to(image, {
          x: `+=${deltaX * 6}`,
          y: `+=${deltaY * 6}`,
          rotation: (getSafeRandom() - 0.5) * 20,
          ease: 'none',
          duration: 2.5,
        }, '<');

        // Smooth fade out
        tl.to(image, {
          scale: 0.85,
          opacity: 0,
          duration: 0.6,
          ease: 'power2.inOut',
        }, '-=0.6');

      } else {
        // Original snappy kinetic animation for desktop cursor trail
        tl.fromTo(image, {
          x,
          y,
          xPercent: -50 + (getSafeRandom() - 0.5) * 80,
          yPercent: -50 + (getSafeRandom() - 0.5) * 10,
          scaleX: 1.3,
          scaleY: 1.3,
          opacity: 0,
          rotation: (getSafeRandom() - 0.5) * 20,
        }, {
          scaleX: 1,
          scaleY: 1,
          opacity: 1,
          ease: 'elastic.out(2, 0.6)',
          duration: 0.6,
        });

        tl.to(image, {
          x: `+=${deltaX * 3}`,
          y: `+=${deltaY * 3}`,
          rotation: (getSafeRandom() - 0.5) * 20,
          ease: 'power4.out',
          duration: 0.5,
        }, '<');

        tl.to(image, {
          scale: 0.5,
          opacity: 0,
          duration: 0.3,
          delay: 0.1,
          ease: 'back.in(1.5)',
        });
      }
    };

    // quickTo for the Moving Visual (ht2 effect)
    const card = movingVisualRef.current;
    xTo = gsap.quickTo(card, "x", { duration: 1, ease: "power4" });
    yTo = gsap.quickTo(card, "y", { duration: 1, ease: "power4" });
    rotationYTo = gsap.quickTo(card, "rotationY", { duration: 1, ease: "power4" });
    rotationXTo = gsap.quickTo(card, "rotationX", { duration: 1, ease: "power4" });
    opacityTo = gsap.quickTo(card, "opacity", { duration: 0.8, ease: "power2" });

    let firstMove = true;
    handlePointerMove = (e) => {
      // Only process mouse events (desktop)
      if (e.type.startsWith('touch')) return;

      const rect = root.getBoundingClientRect();
      const valX = e.clientX - rect.left;
      const valY = e.clientY - rect.top;

      if (isAlternateMode) {
        // Handle Moving Visual (ht2 effect)
        opacityTo(1);
        xTo(valX - (globalThis.innerWidth * 0.1)); // Center offset
        yTo(valY - (globalThis.innerWidth * 0.15));
        
        const centerX = globalThis.innerWidth / 2;
        const centerY = globalThis.innerHeight / 2;
        rotationYTo((e.clientX - centerX) / 20);
        rotationXTo((centerY - e.clientY) / 20);
        return;
      } else {
        opacityTo(0);
      }

      // Handle Image Trail (logo mode)
      if (firstMove) {
        firstMove = false;
        oldIncrX = valX;
        oldIncrY = valY;
        return;
      }

      const deltaX = valX - oldIncrX;
      const deltaY = valY - oldIncrY;
      incr += Math.abs(deltaX) + Math.abs(deltaY);

      const currentIsMobile = globalThis.innerWidth <= 768;
      const dynamicResetDist = currentIsMobile ? globalThis.innerWidth / 5 : globalThis.innerWidth / 8;

      if (incr > dynamicResetDist) {
        incr = 0;
        createMedia(valX, valY, deltaX, deltaY);
      }

      oldIncrX = valX;
      oldIncrY = valY;
    };

    root.addEventListener('mousemove', handlePointerMove);

    // Auto-play for All Devices with "Burst" Rhythm to avoid clutter
    const setupAutoPlay = () => {
      const runBurst = () => {
        if (isUnmounted) return;
        if (isAlternateMode) {
          autoPlayTimeout = setTimeout(runBurst, 2000);
          return;
        }
        
        let count = 0;
        const spawnImage = () => {
          if (isUnmounted) return;
          if (count >= 8) {
            // Wait 4.5 seconds of clean space before the next burst of images
            autoPlayTimeout = setTimeout(runBurst, 4500); 
            return;
          }
          
          const rect = root.getBoundingClientRect();
          const paddingX = rect.width * 0.1;
          const paddingY = rect.height * 0.2;
          const randomX = paddingX + getSafeRandom() * (rect.width - paddingX * 2);
          const randomY = paddingY + getSafeRandom() * (rect.height - paddingY * 2);
          
          const deltaX = (getSafeRandom() - 0.5) * 15;
          const deltaY = -15 - getSafeRandom() * 20; 
          
          createMedia(randomX, randomY, deltaX, deltaY, true);
          count += 1;
          autoPlayTimeout = setTimeout(spawnImage, 400); // 400ms between images in a burst
        };
        
        spawnImage();
      };
      
      // Initial delay before starting the first burst
      autoPlayTimeout = setTimeout(runBurst, 1000);
    };
    
      setupAutoPlay();
    } // end if (root)
    
    return () => {
      isUnmounted = true;
      if (root) {
        root.removeEventListener('mousemove', handlePointerMove);
      }
      clearTimeout(autoPlayTimeout);
      if (logoAnim) {
        logoAnim.kill();
      }
      // Kill all quickTo tweens to prevent memory leaks
      xTo?.tween?.kill();
      yTo?.tween?.kill();
      rotationYTo?.tween?.kill();
      rotationXTo?.tween?.kill();
      opacityTo?.tween?.kill();
    };
  }, [isAlternateMode]);

  return (
    <section className="section_hero_shops" ref={heroComponentRef}>
      {/* ── Top nav bar ── */}
      <ShopsHeroNav onContactClick={() => setIsContactOpen(true)} />

      {/* ── Main Content (Logo or Alternate) ── */}
      <div className="shero_main_content">
        <div 
          className="shero_logo_wrapper" 
          ref={logoRef}
          style={{ display: isAlternateMode ? 'none' : 'flex' }}
        >
          <ShopsHeroLogo />
        </div>

        <div 
          className="shero_alternate_wrapper" 
          ref={alternateRef}
          style={{ display: isAlternateMode ? 'flex' : 'none' }}
        >
          <h1 className="shero_alternate_title">Beyond The Arch</h1>
          <span className="shero_alternate_subtitle">All bout Fashion</span>
        </div>
      </div>

      {/* ── Bottom bar ── */}
      <ShopsHeroBottom
        cityContainerRef={cityContainerRef}
        cityName={cities[currentCityIndex].name}
        currentTime={currentTime}
      />

      {/* ── Contact Overlay ── */}
      <ContactOverlay isOpen={isContactOpen} onClose={() => setIsContactOpen(false)} />

      {/* ── Nomi Ribbon ── */}
      <NomiRibbon 
        onClick={toggleMode} 
        text={isAlternateMode ? "AU AGPT" : "BEYONDEARCH"} 
      />

      {/* ── Moving Visual Card (ht2 effect) ── */}
      <div className="moving-visual_wrapper" ref={movingVisualRef}>
        <div className="moving-visual is-dark">
          <img loading="lazy" 
            src={beyondImg} 
            alt="Fashion Visual" 
            style={{ transform: 'translate(0px, 0px) scale(1)' }}
          />
        </div>
      </div>
    </section>
  );
};

function ShopsHeroNav({ onContactClick }) {
  return (
    <div className="shero_nav">
      <div className="shero_nav_group">
        <span className="shero_mono">DEALWEAR</span>
      </div>
      <span className="shero_mono shero_center">MENU</span>
      <button 
        type="button" 
        className="shero_mono shero_clickable" 
        onClick={onContactClick}
      >
        CÙNG TRÒ CHUYỆN!
      </button>
    </div>
  );
}

function ShopsHeroLogo() {
  return (
    <svg
      version="1.0"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 420 420"
      preserveAspectRatio="xMidYMid meet"
      className="shero_logo_svg"
    >
      <g transform="translate(0,420) scale(0.1,-0.1)" fill="currentColor" stroke="none">
        <path d="M1902 3980 l-63 -59 -24 -128 c-13 -70 -74 -393 -135 -717 -61 -324
        -110 -596 -108 -604 2 -11 25 -20 72 -29 39 -7 72 -11 74 -9 2 2 45 254 96
        560 51 306 95 558 97 561 3 2 48 -248 101 -557 53 -308 99 -562 101 -564 6 -6
        121 18 131 27 8 7 -264 1579 -274 1579 -3 -1 -33 -27 -68 -60z"/>
        <path d="M2362 3013 c3 -359 4 -380 24 -423 42 -91 126 -148 234 -157 128 -12
        236 54 279 170 20 55 21 75 21 422 l0 365 -70 0 -70 0 0 -323 c0 -370 -6 -413
        -63 -447 -67 -41 -166 -17 -195 47 -15 33 -17 83 -20 381 l-3 342 -70 0 -70 0
        3 -377z"/>
        <path d="M1213 2801 l-63 -58 -110 -584 c-61 -321 -122 -646 -136 -721 -15
        -76 -24 -144 -21 -151 5 -13 136 -42 145 -32 2 2 45 254 96 559 51 306 95 558
        97 561 3 2 48 -248 101 -556 53 -309 98 -563 101 -565 5 -6 120 17 130 26 9 8
        -263 1580 -273 1580 -3 -1 -33 -27 -67 -59z"/>
        <path d="M1777 2678 c5 -7 38 -50 73 -95 l63 -82 31 42 c18 23 49 66 70 95
        l38 52 -142 0 c-112 0 -140 -3 -133 -12z"/>
        <path d="M3060 2060 l0 -370 -50 0 c-27 0 -50 -1 -50 -3 0 -1 -9 -32 -19 -70
        l-20 -67 70 0 69 0 0 -395 0 -395 65 0 65 0 2 393 3 392 69 5 69 5 23 67 22
        67 -91 3 -92 3 -3 368 -2 367 -65 0 -65 0 0 -370z"/>
        <path d="M2320 1531 l0 -771 70 0 70 0 0 279 c0 153 3 293 6 310 6 31 7 31 68
        31 80 0 169 23 211 56 77 59 110 201 102 444 -8 243 -48 337 -170 391 -45 20
        -72 24 -204 27 l-153 4 0 -771z m277 590 c56 -26 81 -77 95 -193 8 -66 8 -115
        0 -184 -18 -159 -55 -206 -164 -208 l-63 -1 -3 280 c-2 154 0 290 3 303 4 18
        12 22 48 22 23 0 61 -9 84 -19z"/>
        <path d="M1866 2225 c-128 -46 -206 -229 -206 -486 0 -179 32 -313 96 -396 74
        -97 243 -123 314 -48 13 14 28 25 33 25 14 0 2 -238 -14 -284 -18 -51 -56 -78
        -116 -83 -61 -6 -108 23 -140 85 l-21 43 -20 -53 c-49 -134 -49 -129 -11 -160
        66 -56 186 -73 290 -42 73 22 121 73 151 161 22 67 22 78 26 646 l3 578 -73
        -3 c-73 -3 -73 -3 -71 -30 2 -35 -10 -36 -31 -3 -40 61 -124 81 -210 50z m190
        -208 c46 -50 57 -115 52 -316 -3 -149 -6 -170 -26 -209 -38 -72 -135 -93 -201
        -44 -40 29 -71 118 -79 230 -9 121 0 203 30 278 31 78 73 108 142 101 41 -4
        55 -11 82 -40z"/>
        <path d="M1092 1493 c8 -10 40 -53 72 -95 l58 -78 32 43 c18 23 49 66 70 95
        l38 52 -143 0 c-134 0 -141 -1 -127 -17z"/>
      </g>
    </svg>
  );
}

function ShopsHeroBottom({ cityContainerRef, cityName, currentTime }) {
  return (
    <div className="shero_bottom">
      <span className="shero_mono shero_muted">THIẾT KẾ TÁO BẠO &amp; WEBFLOW TINH GỌN.</span>
      <div className="shero_city_container" ref={cityContainerRef}>
        <span className="shero_mono shero_muted">{cityName}</span>
        <span className="shero_mono shero_muted ml-4">{currentTime}</span>
      </div>
    </div>
  );
}

ShopsHeroNav.propTypes = {
  onContactClick: PropTypes.func.isRequired,
};

ShopsHeroBottom.propTypes = {
  cityContainerRef: PropTypes.object,
  cityName: PropTypes.string.isRequired,
  currentTime: PropTypes.string.isRequired,
};

export default ShopsHero;
