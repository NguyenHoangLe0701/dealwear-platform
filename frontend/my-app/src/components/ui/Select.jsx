import { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { ChevronDown, Check } from 'lucide-react';

export default function Select({ 
  label, 
  id, 
  value, 
  onChange, 
  options = [], 
  placeholder = 'Chọn một mục...', 
  className = '' 
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Close dropdown on Escape key
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div ref={containerRef} className={`relative space-y-1.5 ${className}`}>
      {label && (
        <label htmlFor={id} className="font-semibold text-surface-400 block text-xs select-none">
          {label}
        </label>
      )}

      {/* Trigger Button */}
      <button
        id={id}
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className={`
          w-full px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all duration-200
          flex items-center justify-between gap-2 cursor-pointer select-none shadow-xs
          ${isOpen
            ? 'bg-surface-800 border-2 border-brand-500 text-surface-100 shadow-lg shadow-brand-500/10'
            : 'bg-surface-800/80 hover:bg-surface-800 border border-surface-700/80 hover:border-surface-600 text-surface-200'}
        `}
      >
        <span className="truncate">{selectedOption ? selectedOption.label : placeholder}</span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-surface-400 transition-transform duration-300 ${
            isOpen ? 'rotate-180 text-brand-400' : ''
          }`}
        />
      </button>

      {/* Floating Dropdown Menu */}
      {isOpen && (
        <div className="absolute z-50 left-0 right-0 mt-1.5 p-2 bg-surface-900 border border-surface-700/80 rounded-2xl shadow-2xl backdrop-blur-xl max-h-64 overflow-y-auto space-y-1 animate-fade-in">
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <div
                key={opt.value}
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                className={`
                  px-3.5 py-2.5 rounded-xl font-medium text-xs transition-all duration-150
                  flex items-center justify-between gap-2 cursor-pointer select-none
                  ${isSelected
                    ? 'bg-brand-500 text-white font-bold shadow-md shadow-brand-500/20'
                    : 'text-surface-300 hover:bg-surface-800 hover:text-surface-100 hover:translate-x-0.5'}
                `}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <Check className="w-4 h-4 text-white shrink-0" />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

Select.propTypes = {
  label: PropTypes.string,
  id: PropTypes.string,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  onChange: PropTypes.func.isRequired,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      label: PropTypes.string.isRequired,
    })
  ).isRequired,
  placeholder: PropTypes.string,
  className: PropTypes.string,
};
