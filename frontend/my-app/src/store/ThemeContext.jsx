/**
 * ThemeContext — Manages global theme mode (Light/Dark) and Brand Primary Color.
 * Persists settings to localStorage and applies changes via CSS variables.
 */
/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import PropTypes from 'prop-types';

const ThemeContext = createContext();

// Default theme configuration
const DEFAULTS = {
  mode: 'dark',
  brandColor: '#6366f1', // Professional Indigo
};

// Map of predefined professional colors from the UI
export const PRESET_COLORS = [
  { id: 'indigo', hex: '#6366f1', name: 'Indigo' },
  { id: 'blue', hex: '#3b82f6', name: 'Blue' },
  { id: 'emerald', hex: '#10b981', name: 'Emerald' },
  { id: 'rose', hex: '#f43f5e', name: 'Rose' },
  { id: 'orange', hex: '#f97316', name: 'Orange' },
  { id: 'cyan', hex: '#06b6d4', name: 'Cyan' },
];

/**
 * Utility to convert Hex to HSL for easier shade generation
 */
function hexToHsl(hex) {
  // Expand short hex format (e.g. #fff to #ffffff)
  let normalizedHex = hex;
  if (hex.length === 4) {
    normalizedHex = '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
  }

  let r = Number.parseInt(normalizedHex.slice(1, 3), 16) / 255;
  let g = Number.parseInt(normalizedHex.slice(3, 5), 16) / 255;
  let b = Number.parseInt(normalizedHex.slice(5, 7), 16) / 255;

  let max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;

  if (max === min) {
    h = s = 0;
  } else {
    let d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
      default: break;
    }
    h /= 6;
  }
  return [h * 360, s * 100, l * 100];
}

function hslToHex(h, s, l) {
  l /= 100;
  const a = s * Math.min(l, 1 - l) / 100;
  const f = n => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

function generatePalette(baseHex) {
  const [h, s] = hexToHsl(baseHex);
  
  return {
    50:  hslToHex(h, s, 97),
    100: hslToHex(h, s, 92),
    200: hslToHex(h, s, 84),
    300: hslToHex(h, s, 74),
    400: hslToHex(h, s, 60),
    500: baseHex,
    600: hslToHex(h, s, 45),
    700: hslToHex(h, s, 36),
    800: hslToHex(h, s, 28),
    900: hslToHex(h, s, 21),
    950: hslToHex(h, s, 14),
  };
}

/**
 * Generates 5 harmonious category colors from brand color using hue rotation.
 * Each category gets a 72° hue offset (full wheel ÷ 5) so they look distinct
 * but still feel cohesive as a set.
 */
export function generateCategoryColors(brandHex, isDark = false) {
  const [h, s] = hexToHsl(brandHex);
  // Clamp saturation: keep vibrant but not overwhelming
  const sat = Math.max(55, Math.min(s, 80));

  return Array.from({ length: 5 }, (_, i) => {
    const hue = (h + i * 72) % 360;

    const accent       = hslToHex(hue, sat, 44);
    const accentMid    = hslToHex(hue, sat, 52);
    const accentLight  = isDark ? hslToHex(hue, sat * 0.5, 20) : hslToHex(hue, Math.min(sat, 50), 94);
    
    // Light: pastel rõ màu (không trắng), Dark: jewel tone sâu
    const bgStart = isDark
      ? hslToHex(hue, Math.min(sat * 0.55, 50), 11)  // dark: jewel tone đậm
      : hslToHex(hue, Math.min(sat * 0.65, 55), 87); // light: pastel đủ màu, không nhạt nhẽo
    const bgEnd   = isDark
      ? hslToHex(hue, Math.min(sat * 0.4, 38), 7)    // dark: rất sâu, gần đen nhưng có màu
      : hslToHex(hue, Math.min(sat * 0.35, 30), 94); // light: nhạt hơn nhưng vẫn có sắc

    const premiumGradient = `linear-gradient(135deg, ${bgStart} 0%, ${bgEnd} 100%)`;

    return {
      accent,
      accentLight,
      btnGradient:  `linear-gradient(135deg, ${accent}, ${hslToHex(hue, sat, 36)})`,
      pillActive:   `background:${accent};color:#fff;box-shadow:0 4px 14px ${accent}40`,
      gradient:     premiumGradient,
      radial:       `radial-gradient(ellipse 50% 50% at 75% 50%, ${accentMid}20 0%, transparent 80%)`,
      glowColor:    `${accentMid}26`,
    };
  });
}

const storageCache = {
  get(key, defaultValue) {
    if (this[key] === undefined) {
      try {
        this[key] = localStorage.getItem(key) || defaultValue;
      } catch {
        this[key] = defaultValue;
      }
    }
    return this[key];
  },
  set(key, value) {
    this[key] = value;
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      console.warn('localStorage error:', e);
    }
  }
};

export function ThemeProvider({ children }) {
  // Load initial state from localStorage cache
  const [themeMode, setThemeMode] = useState(() => {
    return storageCache.get('themeMode', DEFAULTS.mode);
  });
  
  const [brandColor, setBrandColor] = useState(() => {
    return storageCache.get('brandColor', DEFAULTS.brandColor);
  });

  // Apply changes to Document Root
  useEffect(() => {
    const root = document.documentElement;
    
    // Apply Theme Mode (Dark/Light)
    if (themeMode === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
    
    // Apply Brand Color variables
    const palette = generatePalette(brandColor);
    Object.entries(palette).forEach(([shade, hex]) => {
      root.style.setProperty(`--color-brand-${shade}`, hex);
    });
  }, [themeMode, brandColor]);

  const saveSettings = useCallback(() => {
    storageCache.set('themeMode', themeMode);
    storageCache.set('brandColor', brandColor);
  }, [themeMode, brandColor]);

  const resetSettings = useCallback(() => {
    setThemeMode(storageCache.get('themeMode', DEFAULTS.mode));
    setBrandColor(storageCache.get('brandColor', DEFAULTS.brandColor));
  }, []);

  const value = useMemo(() => ({
    themeMode,
    setThemeMode,
    brandColor,
    setBrandColor,
    saveSettings,
    resetSettings,
    toggleTheme: (e) => {
      const next = themeMode === 'dark' ? 'light' : 'dark';
      
      // If View Transitions API is supported and click event exists, trigger Circle Ripple animation
      if (typeof document !== 'undefined' && document.startViewTransition && e?.clientX !== undefined) {
        const x = e.clientX;
        const y = e.clientY;
        const endRadius = Math.hypot(
          Math.max(x, globalThis.innerWidth - x),
          Math.max(y, globalThis.innerHeight - y)
        );

        const transition = document.startViewTransition(() => {
          setThemeMode(next);
          localStorage.setItem('themeMode', next);
        });

        transition.ready.then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`
              ]
            },
            {
              duration: 500,
              easing: 'ease-in-out',
              pseudoElement: '::view-transition-new(root)'
            }
          );
        });
      } else {
        // Fallback toggle for browsers without View Transitions API
        setThemeMode(next);
        localStorage.setItem('themeMode', next);
      }
    },
    categoryColors: generateCategoryColors(brandColor, themeMode === 'dark'),
  }), [themeMode, brandColor, saveSettings, resetSettings]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

ThemeProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
};
