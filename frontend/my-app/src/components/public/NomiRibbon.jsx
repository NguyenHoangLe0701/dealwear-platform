import React from 'react';
import PropTypes from 'prop-types';
import { useTheme } from '../../store/ThemeContext';
import './NomiRibbon.css';

const NomiRibbon = ({ onClick, text = "BEYONDEARCH" }) => {
  const { themeMode } = useTheme();
  const isDark = themeMode === 'dark';

  const ribbonBg = isDark ? 'white' : '#0f0f11';
  const ribbonText = isDark ? 'black' : 'white';

  return (
    <button 
      type="button" 
      className="nomi-ribbon-container" 
      onClick={onClick}
      style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
    >
      <div className="nomi-ribbon-link">
        <svg width="53.08" height="171.358" viewBox="0 0 53.08 171.358">
          <path fill={ribbonBg} d="M0 0h53.08v171.358H0z" />
          <text 
            x="50%" 
            y="50%" 
            textAnchor="middle" 
            transform="rotate(90, 26.54, 85.679)" 
            fill={ribbonText} 
            fontFamily="'GT Pressura Mono', monospace"
            fontSize="14"
            fontWeight="bold"
            letterSpacing="0.15em"
          >
            {text}
          </text>
        </svg>
      </div>
    </button>
  );
};

NomiRibbon.propTypes = {
  onClick: PropTypes.func,
  text: PropTypes.string,
};

export default NomiRibbon;
