import React from 'react';
import PropTypes from 'prop-types';
import './NomiRibbon.css';

const NomiRibbon = ({ onClick, text = "BEYONDEARCH" }) => {
  return (
    <button 
      type="button" 
      className="nomi-ribbon-container" 
      onClick={onClick}
      style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
    >
      <div className="nomi-ribbon-link">
        <svg width="53.08" height="171.358" viewBox="0 0 53.08 171.358">
          <path fill="white" d="M0 0h53.08v171.358H0z" />
          <text 
            x="50%" 
            y="50%" 
            textAnchor="middle" 
            transform="rotate(90, 26.54, 85.679)" 
            fill="black" 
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
