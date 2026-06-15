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
  let r = Number.parseInt(hex.slice(1, 3), 16) / 255;
  let g = Number.parseInt(hex.slice(3, 5), 16) / 255;
  let b = Number.parseInt(hex.slice(5, 7), 16) / 255;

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

/**
 * Generates a Tailwind-like palette (50-950) from a base hex color
 */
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

export function ThemeProvider({ children }) {
  // Load initial state from localStorage
  const [themeMode, setThemeMode] = useState(() => {
    return localStorage.getItem('themeMode') || DEFAULTS.mode;
  });
  
  const [brandColor, setBrandColor] = useState(() => {
    return localStorage.getItem('brandColor') || DEFAULTS.brandColor;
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

    // Remove auto-persistence from here
  }, [themeMode, brandColor]);

  const saveSettings = useCallback(() => {
    localStorage.setItem('themeMode', themeMode);
    localStorage.setItem('brandColor', brandColor);
  }, [themeMode, brandColor]);

  const resetSettings = useCallback(() => {
    setThemeMode(localStorage.getItem('themeMode') || DEFAULTS.mode);
    setBrandColor(localStorage.getItem('brandColor') || DEFAULTS.brandColor);
  }, []);

  const value = useMemo(() => ({
    themeMode,
    setThemeMode,
    brandColor,
    setBrandColor,
    saveSettings,
    resetSettings,
    toggleTheme: () => {
      setThemeMode(prev => {
        const next = prev === 'dark' ? 'light' : 'dark';
        localStorage.setItem('themeMode', next);
        return next;
      });
    },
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
