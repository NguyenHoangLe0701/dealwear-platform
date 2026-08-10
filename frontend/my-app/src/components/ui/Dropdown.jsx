import PropTypes from 'prop-types';
/**
 * Dropdown menu component.
 */
import { useState, useRef, useEffect } from 'react';

export default function Dropdown({ trigger, children, align = 'right', placement = 'bottom', width = '', className = '' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className={`relative inline-flex ${className}`}>
      <button 
        type="button"
        onClick={() => setOpen((v) => !v)} 
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen((v) => !v); } }}
        className={`inline-flex w-full bg-transparent border-none p-0 cursor-pointer focus:outline-none ${className}`}
      >
        {typeof trigger === 'function' ? trigger(open) : trigger}
      </button>
      {open && (
        <div
          className={`
            absolute z-50 min-w-[200px] ${width}
            bg-surface-800 border border-surface-700 rounded-xl
            shadow-2xl shadow-black/30 py-1.5
            animate-fade-in
            ${placement === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'}
            ${align === 'right' ? 'right-0' : 'left-0'}
          `}
        >
          {typeof children === 'function' ? children(() => setOpen(false)) : children}
        </div>
      )}
    </div>
  );
}

/** Dropdown.Item */
Dropdown.Item = function DropdownItem({ children, icon: Icon, danger = false, onClick, ...props }) {
  return (
    <button type="button"
      onClick={onClick}
      className={`
        w-[calc(100%-8px)] flex items-center gap-3 px-3 py-2 mx-1 my-0.5 rounded-lg text-sm transition-colors text-left
        ${danger
          ? 'text-danger-400 hover:bg-danger-500/10'
          : 'text-surface-300 hover:bg-surface-700 hover:text-surface-100'}
      `}
      {...props}
    >
      {Icon && <Icon className="w-4 h-4" />}
      {children}
    </button>
  );
};

/** Dropdown.Separator */
Dropdown.Separator = function DropdownSeparator() {
  return <div className="my-1.5 border-t border-surface-700" />;
};

Dropdown.propTypes = {
  trigger: PropTypes.node.isRequired,
  children: PropTypes.oneOfType([PropTypes.node, PropTypes.func]).isRequired,
  align: PropTypes.oneOf(['left', 'right']),
  width: PropTypes.string,
  className: PropTypes.string,
};

Dropdown.Item.propTypes = {
  children: PropTypes.node.isRequired,
  icon: PropTypes.elementType,
  danger: PropTypes.bool,
  onClick: PropTypes.func,
};
